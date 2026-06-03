import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import classifyRoute from './routes/classify.js'
import chipsRoute from './routes/chips.js'
import answerRoute from './routes/answer.js'
import instructionsRoute from './routes/instructions.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

app.use('/api/classify', classifyRoute)
app.use('/api/chips', chipsRoute)
app.use('/api/answer', answerRoute)
app.use('/api/instructions', instructionsRoute)

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.listen(PORT, () => {
  console.log(`PRISM backend running on port ${PORT}`)
})
