import { useState, useEffect } from 'react'
import { useStore } from '../store'
import { getInstructions } from '../api'

export default function AssumptionSidebar() {
  const { phase, query, interpretation, chips, instructions, setInstructions, corrections, addCorrection, removeCorrection, setPhase, toggleSidebar, prediction, gapNote, finalContext, setFinalContext, classifyResult, startStream } = useStore()
  const [selected, setSelected] = useState(new Set())
  const [isEditingContext, setIsEditingContext] = useState(false)
  const [localContext, setLocalContext] = useState('')

  useEffect(() => {
    if (phase === 'context_review' && !finalContext) {
      setFinalContext(getContextList().join('\n'))
    }
  }, [phase, corrections])

  function getCorrectionText(chipText) {
    const cleanName = chipText.toLowerCase().replace('you are', '').replace('you want', '').replace('you have', '').replace('no ', '').trim()
    return `DO NOT assume the user is ${cleanName}.`;
  }

  function toggleChip(assumption) {
    if (!assumption) return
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

  async function handleGenerate() {
    for (const assumption of selected) {
      if (assumption) {
        const correction = getCorrectionText(assumption).replace('wrong, ', '')
        addCorrection(assumption, correction)
      }
    }
    
    setPhase('instructions_loading')
    try {
      const flagged = Array.from(selected)
      const res = await getInstructions(query, interpretation, flagged)
      setInstructions(res.instructions || [])
      setPhase('context_review')
    } catch (err) {
      console.error(err)
      setInstructions(["Proceed with the assumed profile.", "Answer specifically for this calibrated context."])
      setPhase('context_review')
    }
  }

  function getContextList() {
    const list = []
    
    // We add the assumptions directly to the context
    activeChips.forEach(chip => {
      if (selected.has(chip)) {
        list.push(`User flagged as INCORRECT: ${chip}`)
      } else {
        list.push(`Assumed TRUE: ${chip}`)
      }
    })

    if (list.length === 0) {
      list.push("No specific context assumptions gathered.")
    }

    return list
  }

  const activeChips = Array.isArray(chips) ? chips.slice(0, 5) : []
  const isContextReview = phase === 'context_review'
  const isPostGenerate = phase === 'prediction_loading' || phase === 'prediction' || phase === 'streaming' || phase === 'done'
  const showContextPanel = isContextReview || isPostGenerate

  if (showContextPanel) {
    let contextList = getContextList()
    if (finalContext) {
      contextList = finalContext.includes('\n') ? finalContext.split('\n') : finalContext.split('\n')
    }
    return (
      <div className="relative h-full w-96 bg-[#171717] border-l border-[#2f2f2f] shadow-2xl z-20 flex flex-col text-[#ececec] select-none shrink-0 cursor-default">
        <div className="flex-1 overflow-y-auto p-4 flex flex-col">
          <div className="flex items-center justify-between mb-2 border-b border-[#2f2f2f] pb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-white tracking-tight">Profile</h2>
            </div>
            <button
              onClick={toggleSidebar}
              className="p-1 hover:bg-[#212121] rounded-lg transition-all text-slate-400 hover:text-white text-xs font-bold w-6 h-6 flex items-center justify-center border border-[#2f2f2f]"
              title="Close sidebar"
            >
              ▶
            </button>
          </div>
          

          {/* Real-time Dim Data Captured Console */}
          <div className="mb-3 p-3 bg-[#121212] border border-[#222222] rounded-xl font-mono text-[9px] text-slate-600 space-y-1 select-none relative overflow-hidden">
            <div className="flex items-center justify-between mb-2 border-b border-[#222] pb-1.5">
              <span className="text-[9px] uppercase tracking-wider text-slate-600 font-semibold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500/40 animate-pulse"></span>
                States Capture
              </span>
            </div>

            {activeChips.map((chip, idx) => {
              const isWrong = selected.has(chip)
              const cleanName = chip.toLowerCase().replace('you are', '').replace('you want', '').replace('you have', '').replace('no ', '').trim()
              return (
                <p key={idx} className={isWrong ? "text-emerald-500/50 font-medium leading-tight" : "text-slate-700 leading-tight"}>
                  {cleanName}: {isWrong ? "FALSE" : "TRUE"}
                </p>
              )
            })}
          </div>

          <div className="p-3 bg-[#121212] border border-[#222222] rounded-xl font-mono text-[9px] text-slate-400 space-y-1.5">
            <p className="font-bold text-slate-500 tracking-wider text-[9px] uppercase border-b border-[#222] pb-1.5 flex items-center justify-between">
              <span>Context:</span>
            </p>
            {isEditingContext ? (
              <textarea
                className="w-full h-32 bg-[#1a1a1a] border border-[#333] text-slate-300 p-2 rounded outline-none resize-none leading-relaxed"
                value={localContext}
                onChange={(e) => setLocalContext(e.target.value)}
              />
            ) : (
              <ul className="space-y-1 list-disc pl-4 text-slate-400/80">
                {contextList.map((item, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-3 p-3 bg-[#121212] border border-[#222222] rounded-xl font-mono text-[9px] text-slate-500 space-y-1.5">
            <p className="font-bold text-slate-400">Instruction:</p>
            <div className="leading-relaxed text-slate-500 space-y-1">
              {instructions && instructions.length > 0 ? (
                instructions.map((inst, idx) => (
                  <p key={idx}>- {inst}</p>
                ))
              ) : (
                <>
                  <p>- Proceed with the assumed profile.</p>
                  <p>- Answer specifically for this calibrated context.</p>
                  <p>- Do not provide generic advice.</p>
                </>
              )}
            </div>
          </div>
        </div>

        {isContextReview ? (
          <div className="p-4 border-t border-[#2f2f2f] flex gap-2 shrink-0 bg-[#171717]">
            {isEditingContext ? (
              <button
                onClick={() => {
                  setFinalContext(localContext)
                  setIsEditingContext(false)
                }}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98]"
              >
                Save
              </button>
            ) : (
              <button
                onClick={() => {
                  setLocalContext((finalContext || getContextList().join('\n')).split('\\n').join('\n'))
                  setIsEditingContext(true)
                }}
                className="flex-1 py-2.5 bg-[#3f3f3f] hover:bg-[#4f4f4f] text-[#ececec] rounded-xl text-sm font-semibold transition-all active:scale-[0.98]"
              >
                Edit
              </button>
            )}
            {!isEditingContext && (
              <button
                onClick={() => {
                  if (classifyResult?.prediction) {
                    setPhase('prediction_loading')
                  } else {
                    startStream()
                  }
                }}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98]"
              >
                Next
              </button>
            )}
          </div>
        ) : phase === 'prediction_loading' ? (
          <div className="p-4 border-t border-[#2f2f2f] shrink-0 bg-[#171717]">
            <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500">
              <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
              <span>Working...</span>
            </div>
          </div>
        ) : null}
      </div>
    )
  }

  return (
    <div className="relative h-full w-96 bg-[#171717] border-l border-[#2f2f2f] shadow-2xl z-20 flex flex-col text-[#ececec] shrink-0 cursor-default">
      <div className="flex-1 overflow-y-auto p-6 flex flex-col">
        <div className="flex items-center justify-between mb-2 border-b border-[#2f2f2f] pb-4">
          <div className="flex items-center gap-2">
            <span className="text-indigo-400 text-lg">⚙️</span>
            <h2 className="text-base font-bold text-white tracking-tight">Assumptions</h2>
          </div>
          <button
            onClick={toggleSidebar}
            className="p-1 hover:bg-[#212121] rounded-lg transition-all text-slate-400 hover:text-white text-xs font-bold w-6 h-6 flex items-center justify-center border border-[#2f2f2f]"
            title="Close sidebar"
          >
            ▶
          </button>
        </div>

        <div className="space-y-3">
          {activeChips.map((assumption, i) => {
            const isWrong = selected.has(assumption)
            const corrText = getCorrectionText(assumption)
            return (
              <div key={i} className="transition-all">
                <button
                  onClick={() => toggleChip(assumption)}
                  className={`w-full text-left px-4 py-3 rounded-xl text-xs font-semibold border transition-all flex flex-col gap-1.5
                    ${isWrong
                      ? 'bg-red-950/30 border-red-900/60 text-red-200'
                      : 'bg-[#212121] border-[#2f2f2f] text-slate-300 hover:border-[#3e3e3e]'
                    }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="leading-snug">{assumption}</span>
                    {isWrong && (
                      <span className="text-[9px] font-bold text-red-400 bg-red-950/60 border border-red-900/60 px-1.5 py-0.5 rounded-md shrink-0">
                        WRONG
                      </span>
                    )}
                  </div>
                  {isWrong && (
                    <div className="text-[10px] text-red-300/60 font-medium select-none border-t border-red-950 pt-1.5 w-full">
                      — {corrText}
                    </div>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <div className="p-4 border-t border-[#2f2f2f] shrink-0 bg-[#171717]">
        {phase === 'instructions_loading' ? (
          <div className="flex items-center justify-center gap-2 text-[10px] text-slate-500 py-3">
            <span className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></span>
            <span>Synthesizing constraints...</span>
          </div>
        ) : (
          <button
            onClick={handleGenerate}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-[0.98]"
          >
            Next
          </button>
        )}
      </div>
    </div>
  )
}
