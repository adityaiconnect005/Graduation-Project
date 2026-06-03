import React, { useState, useEffect } from 'react'
import { useStore } from '../store'
import { getChips, classify } from '../api'

export default function IntentPopup() {
  const {
    query, interpretation, setInterpretation,
    setChips, setPhase, setError, classifyResult, startStream
  } = useStore()

  async function handleYes() {
    if (classifyResult.sidebar) {
      setPhase('chips_loading')
      try {
        const result = await getChips(query, interpretation)
        setChips(result.chips || [])
        setPhase('chips_ready')
      } catch (err) {
        setError(err.message)
        setPhase('input')
      }
    } else if (classifyResult.prediction) {
      setPhase('prediction_loading')
    } else {
      startStream()
    }
  }

  async function handleNo() {
    setPhase('classifying')
    try {
      const result = await classify(`The user rejected this interpretation: "${interpretation}". Give a completely DIFFERENT and alternative interpretation for this query: "${query}"`)
      setInterpretation(result.interpretation)
      setPhase('intent_popup')
    } catch (err) {
      setError(err.message)
      setPhase('input')
    }
  }

  return (
    <div className="flex gap-4 items-start justify-start">
      {/* ChatGPT Assistant Avatar */}
      <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center text-xs font-bold text-indigo-400 shrink-0">
        P
      </div>
      
      {/* Intent Calibrator Inline Card */}
      <div className="max-w-[80%] bg-[#2f2f2f] border border-indigo-900/40 p-5 rounded-2xl shadow-md text-sm">
        <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mb-1.5">INTENT</p>
        <p className="text-slate-400 text-xs mb-1">It seems you want to accomplish the following:</p>
        <p className="text-[#ececec] text-base font-bold mb-4">"{interpretation}"</p>
        
        <div className="flex gap-2">
          <button
            onClick={handleYes}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
          >
            Confirm Intent
          </button>
          <button
            onClick={handleNo}
            className="px-4 py-2 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
          >
            Not Quite, Reinterpret
          </button>
        </div>
      </div>
    </div>
  )
}
