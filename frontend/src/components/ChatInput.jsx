import { useState } from 'react'
import { useStore } from '../store'
import { classify, getChips } from '../api'

export default function ChatInput() {
  const [value, setValue] = useState('')
  const { setQuery, setPhase, setClassifyResult, setError, setChips, startStream } = useStore()

  async function handleSubmit(e) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return

    setQuery(trimmed)
    setPhase('classifying')

    try {
      const result = await classify(trimmed)
      const checks = result.checks || {}
      const popupFire = checks.interpretation?.toUpperCase() !== 'HIGH'
      const sidebarFire = checks.assumptions?.toUpperCase() !== 'LOW' || checks.context?.toUpperCase() !== 'HIGH'
      const predictionFire = checks.uncertainty?.toUpperCase() !== 'LOW'

      result.popup = popupFire
      result.sidebar = sidebarFire
      result.prediction = predictionFire

      setClassifyResult(result)

      if (popupFire) {
        setPhase('intent_popup')
      } else if (sidebarFire) {
        setPhase('chips_loading')
        try {
          const chipRes = await getChips(trimmed, result.interpretation)
          setChips(chipRes.chips || [])
          setPhase('chips_ready')
        } catch (err) {
          setError(err.message)
          setPhase('input')
        }
      } else if (predictionFire) {
        setPhase('prediction_loading')
      } else {
        startStream()
      }
    } catch (err) {
      setError(err.message)
      setPhase('input')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl">
      <div className="flex items-center gap-3 p-3 bg-[#2f2f2f] border border-[#3f3f3f] rounded-2xl shadow-lg relative group">
        {/* Attachment Icon */}
        <button 
          type="button"
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#3f3f3f] text-slate-400 hover:text-white transition-all shrink-0"
        >
          📎
        </button>

        {/* Input Text Field */}
        <input
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          placeholder="Message ChatGPT with PRISM..."
          className="flex-1 outline-none bg-transparent text-[#ececec] placeholder-slate-400 text-sm py-1.5"
        />

        {/* Voice Microphone Icon */}
        <button 
          type="button"
          className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#3f3f3f] text-slate-400 hover:text-white transition-all shrink-0"
        >
          🎙️
        </button>

        {/* Send Button */}
        <button
          type="submit"
          disabled={!value.trim()}
          className="w-8 h-8 rounded-full bg-white text-black flex items-center justify-center font-bold text-sm
                     disabled:opacity-30 disabled:hover:bg-white hover:bg-[#ececec] transition-all shrink-0 active:scale-95"
        >
          ➔
        </button>
      </div>
    </form>
  )
}
