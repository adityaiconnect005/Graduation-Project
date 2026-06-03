import fetch from 'node-fetch'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

export async function callLLM({ systemPrompt, userMessage, jsonMode = false }) {
  const geminiKeys = [process.env.GEMINI_API_KEY].filter(
    key => key && key !== 'YOUR_GEMINI_API_KEY_HERE'
  )

  let lastError = null

  // 1. Try Gemini
  for (const apiKey of geminiKeys) {
    try {
      const body = {
        systemInstruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: userMessage }]
          }
        ],
        generationConfig: {
          temperature: jsonMode ? 0.1 : 0.7,
          maxOutputTokens: jsonMode ? 800 : 2000,
          responseMimeType: jsonMode ? 'application/json' : undefined
        }
      }

      const response = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Gemini API error ${response.status}: ${errorText}`)
      }

      const data = await response.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text

      if (!text) {
        throw new Error('Empty response from Gemini')
      }

      if (jsonMode) {
        const cleaned = text.replace(/^```json\n?/im, '').replace(/```\n?$/m, '').trim()
        return JSON.parse(cleaned)
      }

      return text
    } catch (err) {
      console.warn(`Gemini API key failed. Error: ${err.message}`)
      lastError = err
    }
  }

  // 2. Try Groq fallback if configured
  const groqApiKey = process.env.GROQ_API_KEY
  if (groqApiKey && groqApiKey !== 'YOUR_GROQ_API_KEY_HERE') {
    try {
      console.log('Falling back to Groq API...')
      const groqResponse = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${groqApiKey}`
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage }
          ],
          response_format: jsonMode ? { type: 'json_object' } : undefined,
          temperature: jsonMode ? 0.1 : 0.7,
          max_tokens: jsonMode ? 800 : 2000
        })
      })

      if (!groqResponse.ok) {
        const errorText = await groqResponse.text()
        throw new Error(`Groq API error ${groqResponse.status}: ${errorText}`)
      }

      const data = await groqResponse.json()
      const text = data.choices?.[0]?.message?.content

      if (!text) {
        throw new Error('Empty response from Groq')
      }

      if (jsonMode) {
        const cleaned = text.replace(/^```json\n?/im, '').replace(/```\n?$/m, '').trim()
        return JSON.parse(cleaned)
      }

      return text
    } catch (err) {
      console.warn(`Groq API failed. Error: ${err.message}`)
      lastError = err
    }
  }

  throw new Error(`All LLM providers failed. Last error: ${lastError ? lastError.message : 'No keys configured'}`)
}
