import { useEffect, useState } from 'react'
import { useStore } from '../store'
import { streamAnswer } from '../api'

export default function PredictionBar() {
  const { query, interpretation, corrections, setPrediction, appendToken, setGapNote, setGapExplanation, setPhase, predictionQuestion, predictionOptions } = useStore()

  function startStream(prediction) {
    setPrediction(prediction)
    setPhase('streaming')
    streamAnswer({
      query,
      interpretation,
      corrections,
      prediction,
      onToken: appendToken,
      onDone: (gapNote, gapExplanation) => {
        setGapNote(gapNote)
        setGapExplanation(gapExplanation)
        setPhase('done')
      },
      onError: (err) => {
        console.error('Stream error:', err)
        setPhase('done')
      }
    })
  }

  const activeQuestion = predictionQuestion || (interpretation
    ? `Will the answer confirm your first assumption?`
    : `What do you expect the answer to say?`)

  const hasOptions = predictionOptions && predictionOptions.length > 0

  return (
    <div className="flex gap-4 items-start justify-start">
      <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center text-xs font-bold text-indigo-400 shrink-0">
        P
      </div>
      
      <div className="max-w-[80%] bg-[#2f2f2f] border border-amber-900/40 p-5 rounded-2xl shadow-md text-sm">
        <div className="flex items-center justify-between gap-4 mb-2">
          <p className="text-[10px] text-amber-500 font-bold uppercase tracking-wider">What do you think ?</p>
        </div>
        <p className="text-[#ececec] text-sm font-semibold mb-4 leading-relaxed">{activeQuestion}</p>
        
        <div className="flex gap-2">
          {hasOptions ? (
            <>
              {predictionOptions.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => startStream(option)}
                  className="px-4 py-2 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
                >
                  {option}
                </button>
              ))}
              <button
                onClick={() => startStream('Not sure')}
                className="px-4 py-2 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
              >
                Not sure
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => startStream('yes')}
                className="px-4 py-2 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
              >
                Yes, I think so
              </button>
              <button
                onClick={() => startStream('no')}
                className="px-4 py-2 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-xs font-semibold transition-all active:scale-[0.98]"
              >
                No / Unsure
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
