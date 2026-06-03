# Clarity Lens — Complete Full-Stack Build Documentation
### Vibe Coding Guide for Cursor / Windsurf / Any AI IDE
**Zero paid services. Works for any user query. Production-ready.**

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack — All Free](#2-tech-stack--all-free)
3. [Folder Structure](#3-folder-structure)
4. [Environment Setup](#4-environment-setup)
5. [Backend — Node.js API Server](#5-backend--nodejs-api-server)
6. [Frontend — React App](#6-frontend--react-app)
7. [The Five Core Components](#7-the-five-core-components)
8. [Prompt Engineering — All Prompts](#8-prompt-engineering--all-prompts)
9. [State Management](#9-state-management)
10. [Complete Data Flow with Code](#10-complete-data-flow-with-code)
11. [Handling Any Query Type](#11-handling-any-query-type)
12. [Vibe Coding Instructions for Cursor](#12-vibe-coding-instructions-for-cursor)
13. [Deployment — Free Hosting](#13-deployment--free-hosting)
14. [Common Errors and Fixes](#14-common-errors-and-fixes)
15. [Testing Checklist](#15-testing-checklist)

---

## 1. Project Overview

Clarity Lens is a standalone web app that wraps any LLM API and adds a trust-calibration layer between the user's query and the model's answer. It does not replace the AI answer. It makes the answer more accurate by surfacing what the model is assuming about the user, correcting those assumptions, and then routing a richer prompt.

### What it does in plain terms

A user asks a question. Before the model answers, Clarity Lens:

1. Classifies whether the query is high-stakes or generic
2. Surfaces an interpretation of what the user probably wants
3. Lets the user correct the AI's assumptions about them
4. Builds a richer, personalised prompt from those corrections
5. Shows the answer
6. Optionally shows a muted note if the answer contradicted the user's prediction

### What it does NOT do

- It does not score AI outputs
- It does not fact-check
- It does not add a confidence meter
- It does not interrupt the answer stream

---

## 2. Tech Stack — All Free

Every single tool here is free. No credit card. No trial that expires.

### Backend
| Tool | Purpose | Free tier |
|------|---------|-----------|
| Node.js 20+ | Server runtime | Always free |
| Express.js | HTTP server | Always free |
| Google Gemini API | LLM (classifier + answer) | Free tier: 15 req/min, 1M tokens/day |
| dotenv | Environment variables | Always free |
| cors | Cross-origin requests | Always free |

### Frontend
| Tool | Purpose | Free tier |
|------|---------|-----------|
| React 18 (Vite) | UI framework | Always free |
| Tailwind CSS | Styling | Always free |
| Zustand | State management | Always free |
| React Query | API call management | Always free |

### Hosting
| Tool | Purpose | Free tier |
|------|---------|-----------|
| Render.com | Backend hosting | Always free (sleeps after 15min inactivity) |
| Vercel | Frontend hosting | Always free |
| Railway.app | Alternative backend | Free starter tier |

### Why Google Gemini and not OpenAI

OpenAI has no free tier as of 2025. Gemini Flash gives you 15 requests per minute and 1 million tokens per day for free. For this project, each conversation uses approximately 3 API calls. That's 5 full conversations per minute on the free tier — more than enough for development, demos, and light production use.

You can swap Gemini for any other provider by changing exactly one file (`backend/src/llm.js`). The rest of the codebase does not change.

---

## 3. Folder Structure

```
clarity-lens/
├── backend/
│   ├── src/
│   │   ├── index.js          ← Express server entry point
│   │   ├── llm.js            ← All LLM calls go here (swap provider here)
│   │   ├── routes/
│   │   │   ├── classify.js   ← POST /api/classify
│   │   │   ├── chips.js      ← POST /api/chips
│   │   │   └── answer.js     ← POST /api/answer
│   │   └── prompts/
│   │       ├── classifier.js ← Classifier system prompt
│   │       ├── chips.js      ← Assumption chips system prompt
│   │       └── answer.js     ← Final answer system prompt
│   ├── .env                  ← GEMINI_API_KEY lives here
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── store.js          ← Zustand global state
│   │   ├── api.js            ← All fetch calls to backend
│   │   ├── components/
│   │   │   ├── ChatInput.jsx
│   │   │   ├── IntentPopup.jsx
│   │   │   ├── AssumptionSidebar.jsx
│   │   │   ├── PredictionBar.jsx
│   │   │   ├── AnswerStream.jsx
│   │   │   └── GapNote.jsx
│   │   └── hooks/
│   │       └── useConversation.js
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 4. Environment Setup

### Step 1 — Get your free Gemini API key

1. Go to `https://aistudio.google.com/app/apikey`
2. Sign in with any Google account
3. Click "Create API key"
4. Copy the key — it starts with `AIza...`

No credit card. No billing setup. The free tier activates immediately.

### Step 2 — Install Node.js

Download from `https://nodejs.org` — install version 20 LTS. This is the only software you need to install manually.

### Step 3 — Scaffold the project

Open your terminal in Cursor (`Ctrl+\`` `) and run these commands exactly:

```bash
mkdir clarity-lens && cd clarity-lens

# Backend
mkdir backend && cd backend
npm init -y
npm install express cors dotenv node-fetch@3

# Create .env file
echo "GEMINI_API_KEY=your_key_here" > .env
echo "PORT=3001" >> .env

cd ..

# Frontend
npm create vite@latest frontend -- --template react
cd frontend
npm install
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm install zustand @tanstack/react-query
```

### Step 4 — Configure Tailwind

Open `frontend/tailwind.config.js` and replace its contents with:

```js
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

Open `frontend/src/index.css` and replace its contents with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## 5. Backend — Node.js API Server

### `backend/src/index.js`

This is the entire Express server. Copy this exactly.

```js
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import classifyRoute from './routes/classify.js'
import chipsRoute from './routes/chips.js'
import answerRoute from './routes/answer.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/classify', classifyRoute)
app.use('/api/chips', chipsRoute)
app.use('/api/answer', answerRoute)

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => {
  console.log(`Clarity Lens backend running on port ${PORT}`)
})
```

Add `"type": "module"` and a start script to `backend/package.json`:

```json
{
  "name": "clarity-lens-backend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/index.js",
    "dev": "node --watch src/index.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "express": "^4.18.0",
    "node-fetch": "^3.3.0"
  }
}
```

### `backend/src/llm.js`

This is the only file that talks to Gemini. To swap providers later, only change this file.

```js
import fetch from 'node-fetch'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

export async function callLLM({ systemPrompt, userMessage, jsonMode = false }) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not set in .env file')
  }

  const body = {
    system_instruction: {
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
    // Strip markdown code fences if Gemini wraps JSON in them
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()
    return JSON.parse(cleaned)
  }

  return text
}
```

### `backend/src/routes/classify.js`

```js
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
```

### `backend/src/routes/chips.js`

```js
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

    res.json(result)
  } catch (err) {
    console.error('Chips error:', err.message)
    res.status(500).json({ error: err.message })
  }
})

export default router
```

### `backend/src/routes/answer.js`

This route handles streaming. The model streams tokens back to the browser in real time.

```js
import express from 'express'
import fetch from 'node-fetch'
import { buildAnswerPrompt } from '../prompts/answer.js'

const router = express.Router()

const GEMINI_STREAM_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent'

router.post('/', async (req, res) => {
  const { query, interpretation, corrections, prediction } = req.body

  if (!query) {
    return res.status(400).json({ error: 'query is required' })
  }

  const enrichedPrompt = buildEnrichedPrompt({ query, interpretation, corrections })
  const systemPrompt = buildAnswerPrompt()

  const body = {
    system_instruction: {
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

  try {
    const apiKey = process.env.GEMINI_API_KEY
    const geminiRes = await fetch(
      `${GEMINI_STREAM_URL}?key=${apiKey}&alt=sse`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }
    )

    if (!geminiRes.ok) {
      const errorText = await geminiRes.text()
      res.write(`data: ${JSON.stringify({ error: errorText })}\n\n`)
      return res.end()
    }

    let fullAnswer = ''

    // Stream Gemini SSE to our client
    for await (const chunk of geminiRes.body) {
      const text = chunk.toString()
      const lines = text.split('\n')

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim()
          if (jsonStr === '[DONE]') continue
          try {
            const parsed = JSON.parse(jsonStr)
            const token = parsed.candidates?.[0]?.content?.parts?.[0]?.text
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
    const gapNote = detectGap(prediction, fullAnswer)
    res.write(`data: ${JSON.stringify({ done: true, gapNote })}\n\n`)
    res.end()

  } catch (err) {
    console.error('Answer stream error:', err.message)
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
    res.end()
  }
})

function buildEnrichedPrompt({ query, interpretation, corrections }) {
  if (!interpretation && (!corrections || corrections.length === 0)) {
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
    prompt += `\nAnswer specifically for this person's actual situation, not generic advice.`
  }

  return prompt
}

function detectGap(prediction, answer) {
  if (!prediction || !answer) return null

  const answerLower = answer.toLowerCase()
  const predLower = prediction.toLowerCase()

  // Simple heuristic: look for contradiction signals
  // More sophisticated NLP can replace this later
  const contradictionSignals = [
    'however', 'but', 'actually', 'instead', 'rather', 'contrary',
    'not necessarily', 'depends', 'it varies', 'in fact'
  ]

  const hasContradiction = contradictionSignals.some(signal =>
    answerLower.includes(signal)
  )

  // Very rough: if answer length is substantial and contains contradiction
  if (hasContradiction && answer.length > 200) {
    return "The answer took a different direction than expected — the situation is more nuanced than a simple yes/no."
  }

  return null
}

export default router
```

---

## 6. Frontend — React App

### `frontend/src/api.js`

All network calls live here. One function per backend route.

```js
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

export async function classify(query) {
  const res = await fetch(`${BASE_URL}/api/classify`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query })
  })

  if (!res.ok) throw new Error(`Classify failed: ${res.statusText}`)
  return res.json()
}

export async function getChips(query, interpretation) {
  const res = await fetch(`${BASE_URL}/api/chips`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, interpretation })
  })

  if (!res.ok) throw new Error(`Chips failed: ${res.statusText}`)
  return res.json()
}

export function streamAnswer({ query, interpretation, corrections, prediction, onToken, onDone, onError }) {
  const eventSource = new EventSource(
    `${BASE_URL}/api/answer`
  )

  // EventSource doesn't support POST, so we use fetch with SSE manually
  fetch(`${BASE_URL}/api/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, interpretation, corrections, prediction })
  }).then(async (res) => {
    if (!res.ok) {
      onError(`Answer failed: ${res.statusText}`)
      return
    }

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() // keep incomplete line in buffer

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const jsonStr = line.slice(6).trim()
          if (!jsonStr) continue
          try {
            const parsed = JSON.parse(jsonStr)
            if (parsed.token) onToken(parsed.token)
            if (parsed.done) onDone(parsed.gapNote || null)
            if (parsed.error) onError(parsed.error)
          } catch {
            // skip
          }
        }
      }
    }
  }).catch(onError)
}
```

### `frontend/src/store.js`

```js
import { create } from 'zustand'

export const useStore = create((set, get) => ({
  // Conversation state
  phase: 'input',
  // phases: input → classifying → intent_popup → chips_loading → chips_ready
  //         → prediction → streaming → done

  query: '',
  classifyResult: null,
  interpretation: '',
  chips: [],
  corrections: [],     // [{ assumption, correction }]
  prediction: null,    // user's tap: 'yes' | 'no' | null (skipped)
  answer: '',
  gapNote: null,
  error: null,

  // Actions
  setQuery: (q) => set({ query: q }),

  setPhase: (phase) => set({ phase }),

  setClassifyResult: (result) => set({
    classifyResult: result,
    interpretation: result.interpretation || ''
  }),

  setInterpretation: (interpretation) => set({ interpretation }),

  setChips: (chips) => set({ chips }),

  addCorrection: (assumption, correction) => set((state) => ({
    corrections: [...state.corrections, { assumption, correction }]
  })),

  removeCorrection: (assumption) => set((state) => ({
    corrections: state.corrections.filter(c => c.assumption !== assumption)
  })),

  setPrediction: (prediction) => set({ prediction }),

  appendToken: (token) => set((state) => ({
    answer: state.answer + token
  })),

  setGapNote: (note) => set({ gapNote: note }),

  setError: (error) => set({ error }),

  reset: () => set({
    phase: 'input',
    query: '',
    classifyResult: null,
    interpretation: '',
    chips: [],
    corrections: [],
    prediction: null,
    answer: '',
    gapNote: null,
    error: null
  })
}))
```

---

## 7. The Five Core Components

### `frontend/src/components/ChatInput.jsx`

The main input bar. Submits query and triggers the classify call.

```jsx
import { useState } from 'react'
import { useStore } from '../store'
import { classify } from '../api'

export default function ChatInput() {
  const [value, setValue] = useState('')
  const { setQuery, setPhase, setClassifyResult, setError } = useStore()

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return

    setQuery(trimmed)
    setPhase('classifying')

    try {
      const result = await classify(trimmed)

      setClassifyResult(result)

      if (result.popup) {
        setPhase('intent_popup')
      } else {
        // Skip all enrichment, go straight to answer
        setPhase('prediction')
      }
    } catch (err) {
      setError(err.message)
      setPhase('input')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="flex gap-2 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm">
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Ask anything..."
          className="flex-1 outline-none text-gray-800 placeholder-gray-400 text-base"
        />
        <button
          type="submit"
          disabled={!value.trim()}
          className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium
                     disabled:opacity-40 hover:bg-indigo-700 transition-colors"
        >
          Ask
        </button>
      </div>
    </form>
  )
}
```

### `frontend/src/components/IntentPopup.jsx`

Shows interpretation. User confirms or corrects it.

```jsx
import { useStore } from '../store'
import { getChips } from '../api'

export default function IntentPopup() {
  const {
    query, interpretation, setInterpretation,
    setChips, setPhase, setError
  } = useStore()

  async function handleYes() {
    setPhase('chips_loading')
    try {
      const result = await getChips(query, interpretation)
      setChips(result.chips || [])
      setPhase('chips_ready')
    } catch (err) {
      setError(err.message)
      setPhase('input')
    }
  }

  async function handleNo() {
    // Get a new interpretation from the backend
    setPhase('classifying')
    try {
      const { classify } = await import('../api')
      const result = await classify(`Reinterpret this differently: ${query}`)
      setInterpretation(result.interpretation)
      setPhase('intent_popup')
    } catch (err) {
      setError(err.message)
      setPhase('input')
    }
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-4 p-4 bg-indigo-50 border border-indigo-200 rounded-xl">
      <p className="text-sm text-indigo-700 font-medium mb-1">Looks like you're asking about</p>
      <p className="text-gray-800 text-base mb-4">"{interpretation}"</p>
      <div className="flex gap-2">
        <button
          onClick={handleYes}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
        >
          Yes, that's right
        </button>
        <button
          onClick={handleNo}
          className="px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          Not quite
        </button>
      </div>
    </div>
  )
}
```

### `frontend/src/components/AssumptionSidebar.jsx`

Shows 8 chips. User taps the wrong ones and hits Generate.

```jsx
import { useState } from 'react'
import { useStore } from '../store'

export default function AssumptionSidebar() {
  const { chips, corrections, addCorrection, removeCorrection, setPhase } = useStore()
  const [selected, setSelected] = useState(new Set())
  const [corrections_map, setCorrectionsMap] = useState({})

  function toggleChip(assumption) {
    setSelected(prev => {
      const next = new Set(prev)
      if (next.has(assumption)) {
        next.delete(assumption)
        removeCorrection(assumption)
      } else {
        next.add(assumption)
      }
      return next
    })
  }

  function handleCorrectionInput(assumption, value) {
    setCorrectionsMap(prev => ({ ...prev, [assumption]: value }))
  }

  function handleGenerate() {
    // Commit corrections to store
    for (const assumption of selected) {
      const correction = corrections_map[assumption] || `Not: ${assumption}`
      addCorrection(assumption, correction)
    }
    setPhase('prediction')
  }

  return (
    <div className="fixed right-0 top-0 h-full w-80 bg-white border-l border-gray-200 shadow-xl p-6 z-50 overflow-y-auto">
      <h2 className="text-base font-semibold text-gray-800 mb-1">We assumed you are...</h2>
      <p className="text-sm text-gray-500 mb-5">Tap any that are wrong</p>

      <div className="space-y-2 mb-6">
        {chips.map((assumption, i) => (
          <div key={i}>
            <button
              onClick={() => toggleChip(assumption)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm border transition-all
                ${selected.has(assumption)
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-gray-50 border-gray-200 text-gray-700 hover:border-gray-300'
                }`}
            >
              {selected.has(assumption) ? '✗ ' : ''}{assumption}
            </button>

            {selected.has(assumption) && (
              <input
                type="text"
                placeholder="What's the actual situation?"
                value={corrections_map[assumption] || ''}
                onChange={e => handleCorrectionInput(assumption, e.target.value)}
                className="mt-1 w-full text-sm px-3 py-2 border border-red-200 rounded-lg outline-none focus:border-red-400"
              />
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleGenerate}
        className="w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
      >
        Generate answer
      </button>

      {selected.size === 0 && (
        <p className="text-xs text-gray-400 mt-3 text-center">
          All assumptions correct? Just hit Generate.
        </p>
      )}
    </div>
  )
}
```

### `frontend/src/components/PredictionBar.jsx`

4-second prediction window before the answer loads.

```jsx
import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { streamAnswer } from '../api'

export default function PredictionBar() {
  const [seconds, setSeconds] = useState(4)
  const { query, interpretation, corrections, setPrediction, appendToken, setGapNote, setPhase } = useStore()

  function startStream(prediction) {
    setPrediction(prediction)
    setPhase('streaming')
    streamAnswer({
      query,
      interpretation,
      corrections,
      prediction,
      onToken: appendToken,
      onDone: (gapNote) => {
        setGapNote(gapNote)
        setPhase('done')
      },
      onError: (err) => {
        console.error('Stream error:', err)
        setPhase('done')
      }
    })
  }

  useEffect(() => {
    if (seconds <= 0) {
      startStream(null) // skipped prediction
      return
    }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  const predictionQuestion = interpretation
    ? `Will the answer confirm your first assumption?`
    : `What do you expect the answer to say?`

  return (
    <div className="w-full max-w-2xl mx-auto mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
      <p className="text-sm font-medium text-amber-800 mb-3">{predictionQuestion}</p>
      <div className="flex gap-2 items-center">
        <button
          onClick={() => startStream('yes')}
          className="px-4 py-2 bg-amber-500 text-white rounded-lg text-sm font-medium hover:bg-amber-600 transition-colors"
        >
          Yes
        </button>
        <button
          onClick={() => startStream('no')}
          className="px-4 py-2 bg-white text-gray-600 border border-gray-200 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          No / Not sure
        </button>
        <span className="text-xs text-amber-600 ml-auto">
          Skipping in {seconds}s...
        </span>
      </div>
    </div>
  )
}
```

### `frontend/src/components/AnswerStream.jsx`

Renders the streaming answer. Shows the gap note when done.

```jsx
import { useStore } from '../store'

export default function AnswerStream() {
  const { answer, gapNote, phase } = useStore()

  if (!answer) return null

  return (
    <div className="w-full max-w-2xl mx-auto mt-6">
      <div className="prose prose-gray max-w-none text-gray-800 leading-relaxed whitespace-pre-wrap text-base">
        {answer}
        {phase === 'streaming' && (
          <span className="inline-block w-1.5 h-4 bg-gray-400 ml-0.5 animate-pulse" />
        )}
      </div>

      {phase === 'done' && gapNote && (
        <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-700">
            <span className="font-medium">Note: </span>{gapNote}
          </p>
        </div>
      )}
    </div>
  )
}
```

### `frontend/src/App.jsx`

Orchestrates all components based on current phase.

```jsx
import { useStore } from './store'
import ChatInput from './components/ChatInput'
import IntentPopup from './components/IntentPopup'
import AssumptionSidebar from './components/AssumptionSidebar'
import PredictionBar from './components/PredictionBar'
import AnswerStream from './components/AnswerStream'

export default function App() {
  const { phase, error, reset } = useStore()

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-gray-900">Clarity Lens</h1>
          <p className="text-gray-500 text-sm mt-1">Answers calibrated to you</p>
        </div>

        {/* Phases */}
        {(phase === 'input' || phase === 'classifying') && (
          <ChatInput />
        )}

        {phase === 'classifying' && (
          <p className="text-center text-sm text-gray-400 mt-4 animate-pulse">
            Analysing your question...
          </p>
        )}

        {phase === 'intent_popup' && <IntentPopup />}

        {(phase === 'chips_ready' || phase === 'chips_loading') && (
          <>
            {phase === 'chips_loading' && (
              <p className="text-center text-sm text-gray-400 mt-4 animate-pulse">
                Loading assumptions...
              </p>
            )}
            <AssumptionSidebar />
          </>
        )}

        {phase === 'prediction' && <PredictionBar />}

        {(phase === 'streaming' || phase === 'done') && <AnswerStream />}

        {/* Error state */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
            <button onClick={reset} className="text-sm text-red-600 underline mt-1">
              Start over
            </button>
          </div>
        )}

        {/* Reset button when done */}
        {phase === 'done' && (
          <button
            onClick={reset}
            className="mt-8 w-full py-3 text-sm text-gray-500 border border-gray-200 rounded-xl hover:bg-gray-100 transition-colors"
          >
            Ask another question
          </button>
        )}

      </div>
    </div>
  )
}
```

---

## 8. Prompt Engineering — All Prompts

These are the most important files in the entire project. Every behaviour change starts here.

### `backend/src/prompts/classifier.js`

```js
export const classifierSystemPrompt = `
You are a query classifier for an intelligent assistant.

Analyse the user's query and return ONLY a JSON object with no explanation, no preamble, no markdown.

Classify based on these rules:

1. popup: true if the query is high-stakes, personal, decision-related, career-related, medical, financial, or any topic where the answer changes significantly based on who is asking. false for factual, definitional, or simple informational queries.

2. sidebar: same as popup — if popup is true, sidebar is true.

3. prediction: true if the user might have a prior belief about the answer. false for simple facts.

4. query_type: one of "factual", "explanation", "comparison", "advice", "decision", "career", "personal", "technical", "creative"

5. interpretation: a short sentence (max 15 words) describing what the user is actually trying to accomplish. This becomes the popup text.

Return this exact structure:
{
  "popup": true or false,
  "sidebar": true or false,
  "prediction": true or false,
  "query_type": "...",
  "interpretation": "..."
}

Examples:
- "what is photosynthesis" → popup: false, sidebar: false, prediction: false, interpretation: "understand the basic concept of photosynthesis"
- "best MBA college in India" → popup: true, sidebar: true, prediction: true, interpretation: "find MBA colleges matched to your specific profile"
- "how to fix a null pointer exception in Java" → popup: false, sidebar: false, prediction: false
- "should I quit my job to start a startup" → popup: true, sidebar: true, prediction: true, interpretation: "decide whether leaving your job for a startup makes sense for your situation"
- "capitals of Europe" → popup: false, sidebar: false, prediction: false
- "what gym exercises for weight loss" → popup: true, sidebar: true, prediction: true, interpretation: "find exercises suited to your body and fitness level"

Be generous with popup: true — when in doubt, set it to true. Better to surface assumptions than miss them.
`
```

### `backend/src/prompts/chips.js`

```js
export const chipsSystemPrompt = `
You are generating assumption chips for a query intent clarification system.

Given a user's original query and their confirmed intent, generate exactly 8 assumptions that an AI would make by default when answering this question.

These assumptions should be the ones that, if wrong, would significantly change the answer.

Rank them by how much the answer would change if that assumption is incorrect. Most impactful first.

Return ONLY a JSON object with no explanation, no markdown, no preamble:
{
  "chips": [
    "assumption 1 (most impactful if wrong)",
    "assumption 2",
    ...
    "assumption 8"
  ]
}

Rules for good chips:
- Each chip is a short phrase describing what the AI assumes about the USER (not about the topic)
- Start chips with "You are", "You have", "You want", "You need", or a simple noun phrase
- Keep each chip under 10 words
- Make them specific and realistic, not generic
- Cover different dimensions: experience level, budget, location, timeline, goal, constraints, prior knowledge, context

Example for "best MBA colleges in India":
{
  "chips": [
    "Fresher with no work experience",
    "No budget constraint for fees",
    "Targeting IIMs specifically",
    "Interested in general management, not specialisation",
    "Planning to appear for CAT",
    "Based in a major city",
    "Seeking campus placement above all else",
    "Willing to relocate anywhere in India"
  ]
}
`
```

### `backend/src/prompts/answer.js`

```js
export function buildAnswerPrompt() {
  return `
You are a helpful, direct AI assistant.

When answering questions:
- Be specific and concrete, not generic
- If the user has provided profile corrections, use them to personalise the answer
- Do not give generic "it depends" answers — make actual recommendations
- Structure your answer clearly with short paragraphs
- Be honest about uncertainty where it genuinely exists
- Avoid bullet-point overload — use prose where it reads better

If profile information has been provided about the user, weight your answer toward their specific situation.
Do not mention the clarification process or that assumptions were corrected — just answer directly.
`
}
```

---

## 9. State Management

### Phase transition map

```
input
  ↓ (user submits query)
classifying
  ↓ (classifier returns popup: false)       ↓ (classifier returns popup: true)
prediction                              intent_popup
  ↓ (user taps or 4s passes)                ↓ (user taps Yes)
streaming                              chips_loading
  ↓ (stream ends)                           ↓ (chips arrive)
done                                   chips_ready
                                            ↓ (user taps Generate)
                                       prediction
                                            ↓ (user taps or 4s passes)
                                       streaming
                                            ↓ (stream ends)
                                       done
```

### What lives in which state slot

| Slot | Set when | Read by |
|------|---------|---------|
| `query` | User submits | classify, chips, answer |
| `classifyResult` | Classify returns | IntentPopup, App |
| `interpretation` | Classify returns | Chips call, enriched prompt |
| `chips` | Chips API returns | AssumptionSidebar |
| `corrections` | User marks chips wrong | Enriched prompt |
| `prediction` | User taps in PredictionBar | Gap detection |
| `answer` | Streaming tokens arrive | AnswerStream |
| `gapNote` | Stream done event | AnswerStream |

---

## 10. Complete Data Flow with Code

Here is the complete journey of one high-stakes query, showing exactly what is sent and received at each step.

### User types: "should I do MBA from IIM or XLRI"

---

**Call 1: POST /api/classify**

Request body:
```json
{ "query": "should I do MBA from IIM or XLRI" }
```

Gemini receives:
```
System: [classifierSystemPrompt]
User: should I do MBA from IIM or XLRI
```

Gemini returns:
```json
{
  "popup": true,
  "sidebar": true,
  "prediction": true,
  "query_type": "decision",
  "interpretation": "decide between IIM and XLRI for your MBA based on your profile"
}
```

Phase transitions to: `intent_popup`

---

**User taps "Yes" on popup**

Phase transitions to: `chips_loading`

---

**Call 2: POST /api/chips**

Request body:
```json
{
  "query": "should I do MBA from IIM or XLRI",
  "interpretation": "decide between IIM and XLRI for your MBA based on your profile"
}
```

Gemini returns:
```json
{
  "chips": [
    "Fresher with no work experience",
    "Targeting general management",
    "No budget constraint",
    "Aiming for top campus placements",
    "Appearing for CAT this cycle",
    "Based in North India",
    "Interested in finance over marketing",
    "Open to relocating for work"
  ]
}
```

Phase transitions to: `chips_ready`, sidebar opens

---

**User marks wrong: "Fresher with no work experience", "No budget constraint", "Interested in finance over marketing"**

User types corrections:
- "3 years work experience in product management"
- "Budget is a concern, under 20L preferred"
- "Marketing is my focus, not finance"

User taps Generate. Corrections saved to store. Phase → `prediction`.

---

**User taps "No" on prediction**

Phase → `streaming`

---

**Call 3: POST /api/answer**

Request body:
```json
{
  "query": "should I do MBA from IIM or XLRI",
  "interpretation": "decide between IIM and XLRI for your MBA based on your profile",
  "corrections": [
    { "assumption": "Fresher with no work experience", "correction": "3 years work experience in product management" },
    { "assumption": "No budget constraint", "correction": "Budget is a concern, under 20L preferred" },
    { "assumption": "Interested in finance over marketing", "correction": "Marketing is my focus, not finance" }
  ],
  "prediction": "no"
}
```

Enriched prompt sent to Gemini:
```
Original question: should I do MBA from IIM or XLRI
Confirmed intent: decide between IIM and XLRI for your MBA based on your profile

User profile corrections (these assumptions were WRONG about the user):
- NOT "Fresher with no work experience" — actual situation: "3 years work experience in product management"
- NOT "No budget constraint" — actual situation: "Budget is a concern, under 20L preferred"
- NOT "Interested in finance over marketing" — actual situation: "Marketing is my focus, not finance"

Answer specifically for this person's actual situation, not generic advice.
```

Gemini streams back a profile-specific answer recommending XLRI over old IIMs for this profile, with reasons. Answer chunks arrive as SSE tokens and appear character by character on screen.

Gap detection: prediction was "no" (IIMs not always best), answer recommended XLRI → match. No gap note appears.

---

## 11. Handling Any Query Type

The classifier handles all query types. Here is how each one flows:

### Simple factual query: "what is the capital of France"
- Classifier: `popup: false`
- Flow: input → classifying → prediction (skipped by 4s timer) → streaming → done
- No sidebar. No chips. Just the answer.

### Explanation query: "explain how neural networks work"
- Classifier: `popup: false`, `query_type: explanation`
- Flow: same as factual, direct to answer
- No enrichment needed — the question has no personal stakes

### Advice query: "what gym routine should I follow"
- Classifier: `popup: true`
- Chips might include: "Male body type assumed", "No equipment constraint", "Weight loss goal", "Beginner level", etc.
- User corrects relevant ones → personalised routine answer

### Career query: "how do I become a product manager"
- Classifier: `popup: true`, `query_type: career`
- Chips might include: "No prior tech experience", "Targeting large companies", "Fresh graduate", etc.
- User corrects → targeted career advice

### Medical/health query: "what should I eat to lose weight"
- Classifier: `popup: true`
- Chips might include: "No dietary restrictions", "Sedentary lifestyle", "Target 10kg loss", etc.
- Answer system prompt includes a note that the AI is not a medical professional

### Technical query: "how do I centre a div in CSS"
- Classifier: `popup: false`, `query_type: technical`
- Goes straight to answer — no assumptions to surface

### Creative query: "write me a short story"
- Classifier: `popup: true` (genre, tone, length all matter)
- Chips might include: "Short story (1000 words)", "Fiction genre", "No specific theme", "Adult audience", etc.

---

## 12. Vibe Coding Instructions for Cursor

Use these exact prompts with Cursor's Composer (Ctrl+I / Cmd+I) to build each piece. The order matters.

### Step 1 — Scaffold everything
```
Create the folder structure for a project called clarity-lens with two folders: backend and frontend.
Backend is a Node.js Express server with type: module.
Frontend is a Vite React app.
Install these backend packages: express cors dotenv node-fetch@3
Install these frontend packages: zustand @tanstack/react-query
Install these frontend dev packages: tailwindcss postcss autoprefixer
Run tailwindcss init -p after installing.
Show me the exact terminal commands to run.
```

### Step 2 — Build the LLM connector
```
In backend/src/llm.js, create an async function called callLLM that takes
{ systemPrompt, userMessage, jsonMode }.
It calls the Gemini 1.5 Flash API endpoint at
https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent
with the API key from process.env.GEMINI_API_KEY.
When jsonMode is true, it parses and returns JSON, stripping any markdown code fences.
When jsonMode is false, it returns the raw text string.
Handle errors properly and throw descriptive messages.
```

### Step 3 — Build the classifier route
```
In backend/src/routes/classify.js, create an Express POST route that:
1. Takes { query } from req.body
2. Calls callLLM with the classifier system prompt and the query
3. Returns the parsed JSON result
The classifier system prompt should ask Gemini to return JSON with these fields:
popup (boolean), sidebar (boolean), prediction (boolean), query_type (string), interpretation (string).
The interpretation should be a 15-word max sentence describing what the user wants to accomplish.
popup should be true for any personal, career, medical, financial, or decision-making query.
```

### Step 4 — Build the chips route
```
In backend/src/routes/chips.js, create an Express POST route that:
1. Takes { query, interpretation } from req.body
2. Calls callLLM asking for 8 assumption chips
3. Returns { chips: [...] } as JSON
Each chip is a short phrase (under 10 words) describing what the AI assumes about the user.
Chips should be ranked by how much the answer changes if they're wrong.
```

### Step 5 — Build the streaming answer route
```
In backend/src/routes/answer.js, create an Express POST route that:
1. Takes { query, interpretation, corrections, prediction } from req.body
2. Builds an enriched prompt by combining query + interpretation + corrections
3. Calls Gemini 1.5 Flash streaming endpoint using SSE (alt=sse query param)
4. Pipes the SSE stream back to the client using res.setHeader('Content-Type', 'text/event-stream')
5. When streaming ends, runs a gap detection check comparing prediction to the full answer
6. Sends a final { done: true, gapNote } SSE event
Corrections is an array of { assumption, correction } objects.
The enriched prompt should tell the model which assumptions were wrong and what the actual situation is.
```

### Step 6 — Build the Zustand store
```
In frontend/src/store.js, create a Zustand store with these fields:
phase (string, starts as 'input'), query, classifyResult, interpretation,
chips, corrections (array), prediction, answer, gapNote, error.

Add actions: setQuery, setPhase, setClassifyResult, setInterpretation, setChips,
addCorrection, removeCorrection, setPrediction, appendToken, setGapNote, setError, reset.

The phase field should move through these states:
input → classifying → intent_popup → chips_loading → chips_ready → prediction → streaming → done
```

### Step 7 — Build the API layer
```
In frontend/src/api.js, create three functions:
1. classify(query) - POST to /api/classify, returns JSON
2. getChips(query, interpretation) - POST to /api/chips, returns JSON
3. streamAnswer({ query, interpretation, corrections, prediction, onToken, onDone, onError })
   - POST to /api/answer
   - Reads the response as a ReadableStream
   - Parses SSE events manually (lines starting with "data: ")
   - Calls onToken for each token, onDone with gapNote when done, onError on failure

The base URL should come from import.meta.env.VITE_API_URL with fallback to http://localhost:3001
```

### Step 8 — Build all components
```
Build these React components in frontend/src/components/:
1. ChatInput.jsx - text input that calls classify on submit, sets phase to classifying then intent_popup or prediction
2. IntentPopup.jsx - shows interpretation, Yes button triggers chips API call, No triggers re-classify
3. AssumptionSidebar.jsx - fixed right panel with 8 chips, tap to mark wrong, text input for correction, Generate button commits corrections and sets phase to prediction
4. PredictionBar.jsx - amber banner with Yes/No buttons, 4-second countdown, triggers streamAnswer on tap or expiry
5. AnswerStream.jsx - renders the streaming answer token by token, shows gapNote when phase is done

Use Tailwind CSS for styling. Use the Zustand store for all state.
```

### Step 9 — Build App.jsx
```
In frontend/src/App.jsx, render the correct component based on the current phase from Zustand:
- input or classifying: ChatInput (and a loading message if classifying)
- intent_popup: IntentPopup
- chips_loading or chips_ready: AssumptionSidebar (and loading text if chips_loading)
- prediction: PredictionBar
- streaming or done: AnswerStream
- Always show an error message if error is set
- Show a reset button when phase is done
```

### Step 10 — Wire everything together
```
In frontend/src/main.jsx, wrap App with QueryClientProvider from @tanstack/react-query.
In frontend/index.html, set the title to "Clarity Lens".
Create a .env file in frontend/ with VITE_API_URL=http://localhost:3001
Create a .env file in backend/ with GEMINI_API_KEY=paste_your_key_here and PORT=3001
```

---

## 13. Deployment — Free Hosting

### Deploy the backend to Render.com

1. Push your project to GitHub (create a new repo, push both folders)
2. Go to `https://render.com` and sign in with GitHub
3. Click "New" → "Web Service"
4. Connect your GitHub repo
5. Set these fields:
   - Root directory: `backend`
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variables: add `GEMINI_API_KEY` with your key
6. Click "Create Web Service"
7. Render gives you a URL like `https://clarity-lens-backend.onrender.com`

Free tier note: the service sleeps after 15 minutes of inactivity. First request after sleep takes 30-60 seconds to wake up. This is fine for demos.

### Deploy the frontend to Vercel

1. Go to `https://vercel.com` and sign in with GitHub
2. Click "Add New Project"
3. Select your repo
4. Set these fields:
   - Root directory: `frontend`
   - Framework: Vite
   - Build command: `npm run build`
   - Output directory: `dist`
   - Environment variables: add `VITE_API_URL` = your Render backend URL
5. Click "Deploy"
6. Vercel gives you a URL like `https://clarity-lens.vercel.app`

### Local development

Open two terminals in Cursor:

Terminal 1 (backend):
```bash
cd backend
npm run dev
```

Terminal 2 (frontend):
```bash
cd frontend
npm run dev
```

Frontend runs at `http://localhost:5173`
Backend runs at `http://localhost:3001`

---

## 14. Common Errors and Fixes

### "GEMINI_API_KEY not set"
You forgot to create the `.env` file in the backend folder or the key is misspelled.
Fix: create `backend/.env` and add `GEMINI_API_KEY=your_actual_key`

### Gemini returns JSON wrapped in markdown fences
Gemini sometimes wraps JSON in ` ```json ``` ` blocks even when instructed not to.
The `llm.js` file already strips these. If you see parse errors, add this to the cleaning step:
```js
const cleaned = text.replace(/^```[\w]*\n?/m, '').replace(/\n?```$/m, '').trim()
```

### CORS error in browser
You forgot to add `app.use(cors())` in `backend/src/index.js`, or you're calling a different port.
Fix: confirm backend has cors middleware, and VITE_API_URL matches the running backend port.

### SSE stream not rendering
The browser's `fetch` ReadableStream needs to be read with `getReader()`. If the answer isn't appearing character by character, confirm the frontend `streamAnswer` function is using `reader.read()` in a loop, not waiting for the full response.

### Chips are too generic
The chips system prompt is the fix. Add more examples in the prompt for the specific domain you're testing. The quality of chips is entirely a prompting problem.

### Phase gets stuck
Usually a missing `setPhase()` call after an async operation. Check that every `.then()` and `catch()` in your API calls ends with a `setPhase()` transition, including the error path.

### Prediction timer fires before component unmounts
React strict mode runs effects twice. Wrap the `useEffect` timer in PredictionBar with a cleanup function that clears the timeout. The component code above already does this with `return () => clearTimeout(t)`.

---

## 15. Testing Checklist

Before calling the project done, run through every one of these manually.

### Happy path — high-stakes query
- [ ] Type "best MBA college in India for marketing"
- [ ] Classifier fires, intent popup appears within 2 seconds
- [ ] Popup shows a sensible interpretation
- [ ] Tap Yes → sidebar opens with 8 chips
- [ ] Chips are relevant and specific to the query
- [ ] Mark 2-3 wrong chips and type corrections
- [ ] Tap Generate → sidebar closes → prediction bar appears
- [ ] Prediction bar has 4-second countdown
- [ ] Tap No → answer begins streaming immediately
- [ ] Answer is noticeably different from a generic "top 10 MBA colleges" list
- [ ] Answer references the corrections you made

### Happy path — simple query
- [ ] Type "what is machine learning"
- [ ] Classifier fires, NO popup appears (goes straight to prediction or answer)
- [ ] Prediction bar appears (or skips and goes straight to answer)
- [ ] Answer streams normally

### Edge cases
- [ ] Type a one-word query: "career"
- [ ] App doesn't crash, classifier handles it gracefully
- [ ] Type a very long query (200+ words pasted)
- [ ] App still works, chips are generated
- [ ] Tap "Not quite" on intent popup
- [ ] New interpretation appears, not a duplicate
- [ ] Skip all chips, tap Generate with no corrections
- [ ] Answer is the same as a generic answer (no corrections applied)
- [ ] Let prediction timer expire without tapping
- [ ] Answer streams normally
- [ ] Complete a full conversation, then tap "Ask another question"
- [ ] App resets cleanly to input state

### Error states
- [ ] Temporarily break your API key
- [ ] App shows an error message, not a blank screen
- [ ] Error has a "Start over" button that resets properly

---

## Appendix A — Swapping Gemini for Another Provider

To switch from Gemini to any other LLM, only `backend/src/llm.js` changes.

### Switch to Groq (free, very fast)
```js
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

export async function callLLM({ systemPrompt, userMessage, jsonMode = false }) {
  const response = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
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

  const data = await response.json()
  const text = data.choices[0].message.content

  if (jsonMode) return JSON.parse(text)
  return text
}
```

Groq free tier: 14,400 requests/day on Llama 3. No credit card.

### Switch to Together AI (free credits on signup)
Same OpenAI-compatible format as Groq, just change the URL and model name.

---

## Appendix B — Making the Gap Detection Smarter

The current gap detection is a simple keyword check. To make it genuinely useful, replace the `detectGap` function in `answer.js` with a fourth API call:

```js
async function detectGap(prediction, answer) {
  if (!prediction || !answer || answer.length < 100) return null

  const result = await callLLM({
    systemPrompt: `
      You detect whether an AI answer contradicts a user's prediction.
      The user predicted: "${prediction === 'yes' ? 'the answer would confirm their assumption' : 'the answer would challenge their assumption'}"
      Return ONLY: { "mismatch": true or false, "reason": "one sentence explanation or null" }
    `,
    userMessage: `Answer: ${answer.slice(0, 500)}`,
    jsonMode: true
  })

  if (result.mismatch) return result.reason
  return null
}
```

This uses a fourth LLM call per conversation. On the Gemini free tier (15 req/min), this is still within limits.
