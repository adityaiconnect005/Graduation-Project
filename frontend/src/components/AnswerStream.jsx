import React from 'react'
import { useStore } from '../store'

export default function AnswerStream() {
  const { answer, gapNote, gapExplanation, isGapExpanded, toggleGapExpanded, phase, prediction, classifyResult, chips } = useStore()

  const noPrediction = !prediction || prediction.toLowerCase() === 'not sure' || prediction === 'no';

  if (!answer) return null

  return (
    <div className="flex gap-4 items-start justify-start">
      {/* ChatGPT Green Assistant Icon */}
      <div className="w-8 h-8 rounded-full bg-[#10a37f] flex items-center justify-center text-xs font-bold text-white shadow-md shrink-0">
        AI
      </div>

      {/* Answer Message Bubble */}
      <div className="max-w-[85%] flex flex-col">
        <div className="text-slate-200 leading-relaxed text-sm whitespace-pre-wrap select-text">
            {/* Citations (if any) */}
            {Array.isArray(prediction?.citations) && prediction.citations.length > 0 && (
              <div className="mt-2 text-xs text-slate-500">
                <p className="font-bold text-slate-300">Citations:</p>
                <ul className="list-disc list-inside">
                  {prediction.citations.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}

          {answer}
          {phase === 'streaming' && (
            <span className="inline-block w-1.5 h-4 bg-slate-400 ml-1 animate-pulse" />
          )}
        </div>

        {/* Silent Gap Line Decision Console Log */}
        {phase === 'done' && (
          <div className="mt-6 p-4 bg-[#1a1a1a] border border-[#2d2d2d] rounded-xl font-mono text-[10px] text-slate-500 space-y-1.5 opacity-60 hover:opacity-100 transition-all duration-300 select-none max-w-lg">
            <p className="font-bold text-slate-300 border-b border-[#2d2d2d] pb-1">Gap Line</p>
            <p>Prediction: <span className="text-slate-400">{prediction || "None"}</span></p>
            <p className="leading-snug">Answer said: <span className="text-slate-400">
              {noPrediction 
                ? "Answer generated without prior expectation" 
                : (gapNote ? (gapExplanation || "Answer contradicted prediction") : "Answer aligned with prediction")
              }
            </span></p>
            <p className={noPrediction ? "text-slate-500 font-bold" : (gapNote ? "text-rose-400/80 font-bold" : "text-emerald-400/80 font-bold")}>
              Match: {noPrediction ? "N/A — no prediction made" : (gapNote ? "NO — mismatch detected" : "YES — prediction matched")}
            </p>
          </div>
        )}

        {/* Nuance Gap Note Footnote Card */}
        {phase === 'done' && gapNote && (
          <div 
            onClick={toggleGapExpanded}
            className="mt-4 p-4 bg-indigo-950/30 border border-indigo-900/50 hover:bg-indigo-950/40 rounded-2xl flex items-start gap-3 cursor-pointer select-none transition-all active:scale-[0.99] max-w-lg"
          >
            <span className="text-sm">💡</span>
            <div className="flex-1">
              <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider mb-0.5">Gap Note</p>
              <p className="text-xs text-indigo-200 leading-relaxed font-semibold">
                {gapNote}
              </p>
              {isGapExpanded && (
                <p className="text-xs text-[#ececec] leading-relaxed mt-2 pt-2 border-t border-indigo-900/40 animate-fadeIn">
                  {gapExplanation || "The final response fundamentally diverged from your initial assumption based on the provided context."}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
