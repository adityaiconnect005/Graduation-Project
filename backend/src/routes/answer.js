import express from 'express'
import fetch from 'node-fetch'
import { buildAnswerPrompt } from '../prompts/answer.js'

const router = express.Router()

const GEMINI_STREAM_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent'

router.post('/', async (req, res) => {
  const { query, interpretation, corrections, prediction, instructions } = req.body

  if (!query) {
    return res.status(400).json({ error: 'query is required' })
  }

  const enrichedPrompt = buildEnrichedPrompt({ query, interpretation, corrections, instructions })
  const systemPrompt = buildAnswerPrompt()

  const body = {
    systemInstruction: {
      parts: [{ text: systemPrompt }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: enrichedPrompt }]
      }
    ],
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 2000,
    }
  }

  // Set headers for Server-Sent Events
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  const geminiKeys = [process.env.GEMINI_API_KEY].filter(
    key => key && key !== 'YOUR_GEMINI_API_KEY_HERE'
  )

  let streamRes = null
  let activeProvider = null

  // 1. Try Gemini streaming first
  for (const apiKey of geminiKeys) {
    try {
      streamRes = await fetch(
        `${GEMINI_STREAM_URL}?key=${apiKey}&alt=sse`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        }
      )

      if (streamRes.ok) {
        activeProvider = 'gemini'
        break
      } else {
        const errorText = await streamRes.text()
        console.warn(`Gemini streaming key failed: ${errorText}`)
      }
    } catch (err) {
      console.warn(`Gemini streaming request failed: ${err.message}`)
    }
  }

  // 2. Try Groq fallback if Gemini failed
  const groqApiKey = process.env.GROQ_API_KEY
  if ((!streamRes || !streamRes.ok) && groqApiKey && groqApiKey !== 'YOUR_GROQ_API_KEY_HERE') {
    try {
      console.log('Gemini failed. Establishing Groq stream...')
      streamRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: enrichedPrompt }
          ],
          stream: true,
          temperature: 0.7,
          max_tokens: 2000
        })
      })

      if (streamRes.ok) {
        activeProvider = 'groq'
      } else {
        const errorText = await streamRes.text()
        console.warn(`Groq streaming failed: ${errorText}`)
      }
    } catch (err) {
      console.warn(`Groq streaming request failed: ${err.message}`)
    }
  }

  if (!streamRes || !streamRes.ok) {
    res.write(`data: ${JSON.stringify({ error: 'All configured LLM providers failed to establish stream.' })}\n\n`)
    return res.end()
  }

  try {
    let fullAnswer = ''

    // Stream SSE to our client
    for await (const chunk of streamRes.body) {
      const text = chunk.toString()
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim()
          if (jsonStr === '[DONE]') continue
          try {
            const parsed = JSON.parse(jsonStr)
            let token = ''
            if (activeProvider === 'gemini') {
              token = parsed.candidates?.[0]?.content?.parts?.[0]?.text || ''
            } else if (activeProvider === 'groq') {
              token = parsed.choices?.[0]?.delta?.content || ''
            }

            if (token) {
              fullAnswer += token
              res.write(`data: ${JSON.stringify({ token })}\n\n`)
            }
          } catch {
            // Skip malformed chunks
          }
        }
      }
    }

    // After stream ends, send the gap line analysis
    const gapResult = detectGap(prediction, fullAnswer)
    const gapNote = gapResult ? gapResult.gapNote : null
    const gapExplanation = gapResult ? gapResult.gapExplanation : null
    res.write(`data: ${JSON.stringify({ done: true, gapNote, gapExplanation })}\n\n`)
    res.end()

  } catch (err) {
    console.error('Answer stream error:', err.message)
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
    res.end()
  }
})

function buildEnrichedPrompt({ query, interpretation, corrections, instructions }) {
  if (!interpretation && (!corrections || corrections.length === 0) && (!instructions || instructions.length === 0)) {
    return query
  }

  let prompt = `Original question: ${query}\n`

  if (interpretation) {
    prompt += `Confirmed intent: ${interpretation}\n`
  }

  if (corrections && corrections.length > 0) {
    prompt += `\nUser profile corrections (these assumptions were WRONG about the user):\n`
    corrections.forEach(c => {
      prompt += `- NOT "${c.assumption}" — actual situation: "${c.correction}"\n`
    })
  }

  if (instructions && instructions.length > 0) {
    prompt += `\nStrict Contextual Constraints to follow:\n`
    instructions.forEach(inst => {
      prompt += `- ${inst}\n`
    })
  }

  return prompt
}

function detectGap(prediction, answer) {
  if (!prediction || !answer) return null

  const answerLower = answer.toLowerCase()
  const predLower = prediction.toLowerCase()

  // General heuristic fallback
  const contradictionSignals = [
    'however', 'but', 'actually', 'instead', 'rather', 'contrary',
    'not necessarily', 'depends', 'it varies', 'in fact'
  ]

  const hasContradiction = contradictionSignals.some(signal =>
    answerLower.includes(signal)
  )

  if (hasContradiction && answer.length > 200) {
    return {
      gapNote: "Answer went a different direction than your prediction — tap to see why",
      gapExplanation: "The output adjusted recommendations specifically to the calibrated background profile rather than standard assumptions."
    }
  }

  return null
}

export default router
