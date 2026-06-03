import express from 'express'
import { callLLM } from '../llm.js'
import { chipsSystemPrompt } from '../prompts/chips.js'

const router = express.Router()

router.post('/', async (req, res) => {
  const { query, interpretation } = req.body

  if (!query || !interpretation) {
    return res.status(400).json({ error: 'query and interpretation are required' })
  }

  try {
    const result = await callLLM({
      systemPrompt: chipsSystemPrompt,
      userMessage: `Query: "${query}"\nConfirmed interpretation: "${interpretation}"`,
      jsonMode: true
    })

    let chips = result && result.chips
    if (!chips || !Array.isArray(chips)) {
      console.warn("LLM did not return an array of chips, using fallback.")
      chips = [
        "Fresher with no work experience",
        "No budget constraint for fees",
        "Targeting IIMs specifically",
        "Interested in general management, not specialisation",
        "Planning to appear for CAT"
      ]
    }

    res.json({ chips })
  } catch (err) {
    console.error('Chips error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

export default router
