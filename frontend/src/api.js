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
export async function getInstructions(query, interpretation, flaggedAssumptions) {
  const res = await fetch(`${BASE_URL}/api/instructions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, interpretation, flaggedAssumptions })
  })

  if (!res.ok) throw new Error(`Instructions failed: ${res.statusText}`)
  return res.json()
}

export function streamAnswer({ query, interpretation, corrections, prediction, instructions, onToken, onDone, onError }) {
  fetch(`${BASE_URL}/api/answer`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, interpretation, corrections, prediction, instructions })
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
            if (parsed.done) onDone(parsed.gapNote || null, parsed.gapExplanation || null)
            if (parsed.error) onError(parsed.error)
          } catch {
            // skip malformed chunks
          }
        }
      }
    }
  }).catch(onError)
}
