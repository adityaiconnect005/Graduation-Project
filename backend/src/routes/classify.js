import express from 'express'
import { callLLM } from '../llm.js'
import { classifierSystemPrompt } from '../prompts/classifier.js'

const router = express.Router()

router.post('/', async (req, res) => {
  const { query } = req.body

  if (!query || typeof query !== 'string') {
    return res.status(400).json({ error: 'query is required' })
  }

  try {
    const result = await callLLM({
      systemPrompt: classifierSystemPrompt,
      userMessage: query,
      jsonMode: true
    })

    res.json(result)
  } catch (err) {
    console.error('Classify error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

export default router
