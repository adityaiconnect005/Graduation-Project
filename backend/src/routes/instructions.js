import express from 'express'
import { callLLM } from '../llm.js'
import { instructionsSystemPrompt } from '../prompts/instructions.js'

const router = express.Router()

router.post('/', async (req, res) => {
  const { query, interpretation, flaggedAssumptions } = req.body

  if (!query || !interpretation || !flaggedAssumptions || !Array.isArray(flaggedAssumptions)) {
    return res.status(400).json({ error: 'query, interpretation, and flaggedAssumptions array are required' })
  }

  if (flaggedAssumptions.length === 0) {
    return res.json({ instructions: ["Proceed with the assumed profile."] })
  }

  const prompt = `Query: "${query}"\nInterpretation: "${interpretation}"\nFlagged Assumptions (User explicitly rejected these): ${JSON.stringify(flaggedAssumptions)}\n\nGenerate the negative instructions.`

  try {
    const result = await callLLM({
      systemPrompt: instructionsSystemPrompt,
      userMessage: prompt,
      jsonMode: true
    })

    res.json(result)
  } catch (err) {
    console.error('Instructions error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

export default router
