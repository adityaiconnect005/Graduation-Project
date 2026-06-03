import React, { useEffect } from 'react'
import { useStore } from './store'
import ChatInput from './components/ChatInput'
import IntentPopup from './components/IntentPopup'
import AssumptionSidebar from './components/AssumptionSidebar'
import PredictionBar from './components/PredictionBar'
import AnswerStream from './components/AnswerStream'

export default function App() {
  const { phase, error, reset, query, classifyResult, isSidebarOpen, toggleSidebar, setPhase } = useStore()
  
  useEffect(() => {
    if (phase === 'prediction_loading') {
      const timer = setTimeout(() => {
        setPhase('prediction')
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [phase, setPhase])
  


  return (
    <div className="flex h-screen bg-[#212121] text-[#ececec] font-sans overflow-hidden">
      
      {/* 1. ChatGPT Left Sidebar */}
      <aside className="w-64 bg-[#171717] flex flex-col justify-between p-3 border-r border-[#2f2f2f] select-none shrink-0">
        <div className="flex flex-col gap-2 overflow-y-auto">
          {/* Top Sidebar Buttons */}
          <button 
            onClick={reset}
            className="flex items-center justify-between p-3 rounded-lg hover:bg-[#212121] transition-all text-sm font-semibold text-[#ececec]"
          >
            <div className="flex items-center gap-2">
              <span className="text-lg">💬</span>
              <span>New chat</span>
            </div>
            <span className="text-xs text-slate-400">📝</span>
          </button>

          <div className="flex items-center gap-2 p-2.5 rounded-lg hover:bg-[#212121]/60 text-xs text-slate-400 cursor-pointer">
            <span>🔍</span>
            <span>Search chats</span>
          </div>

          {/* Navigation Links */}
          <div className="space-y-0.5 mt-4">
            <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#212121] text-sm text-[#ececec] cursor-pointer">
              <span>📚</span>
              <span>Library</span>
            </div>
            <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#212121] text-sm text-[#ececec] cursor-pointer">
              <span>📂</span>
              <span>Projects</span>
            </div>
            <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[#212121] text-sm text-[#ececec] cursor-pointer">
              <span>🧩</span>
              <span>Apps</span>
            </div>
          </div>

          {/* Recent History Section */}
          <div className="mt-6">
            <p className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">Recents</p>
            <div className="space-y-0.5">
              <div className="px-3 py-2 rounded-lg bg-[#212121] text-xs text-[#ececec] truncate font-medium border-l-2 border-indigo-500 cursor-pointer">
                AI Trust Calibration Project
              </div>
              <div className="px-3 py-2 rounded-lg hover:bg-[#212121] text-xs text-slate-400 truncate cursor-pointer">
                Context vs Memory
              </div>
              <div className="px-3 py-2 rounded-lg hover:bg-[#212121] text-xs text-slate-400 truncate cursor-pointer">
                Evaluating Right and Wrong
              </div>
              <div className="px-3 py-2 rounded-lg hover:bg-[#212121] text-xs text-slate-400 truncate cursor-pointer">
                Best Claude Option
              </div>
            </div>
          </div>
        </div>

        {/* User Profile Footer */}
        <div className="border-t border-[#2f2f2f] pt-3 flex items-center justify-between p-1.5 cursor-pointer">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-md">
              AK
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold">Adi K</span>
              <span className="text-[10px] text-slate-500">Go plan</span>
            </div>
          </div>
          <span className="text-slate-400 text-xs">•••</span>
        </div>
      </aside>

      {/* 2. Main ChatGPT Work Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">

        {/* Top Header Navbar */}
        <header className="h-14 border-b border-[#2f2f2f] px-6 flex items-center justify-between shrink-0 select-none">
          <div className="flex items-center gap-1.5 cursor-pointer hover:bg-[#2f2f2f] px-2.5 py-1.5 rounded-lg transition-all">
            <span className="text-sm font-semibold">ChatGPT 4o</span>
            <span className="text-[10px] text-slate-400">▼</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="px-3 py-1.5 rounded-lg border border-[#2f2f2f] hover:bg-[#2f2f2f] text-xs font-semibold flex items-center gap-1.5 transition-all text-slate-300">
              <span>📤</span> Share
            </button>
            <div className="w-8 h-8 rounded-full border border-[#2f2f2f] flex items-center justify-center hover:bg-[#2f2f2f] cursor-pointer transition-all">
              ⚡
            </div>
          </div>
        </header>

        {/* Conversation Message Feed */}
        <section className="flex-1 overflow-y-auto px-4 py-8 flex flex-col items-center">
          <div className="w-full max-w-2xl flex flex-col gap-6">
            
            {phase === 'input' ? (
              /* ChatGPT Welcome Hero Screen */
              <div className="flex flex-col items-center justify-center py-20 text-center select-none">
                <h2 className="text-3xl font-bold tracking-tight text-white mb-2">How can I help you today?</h2>
              </div>
            ) : (
              /* Active Chat Feed */
              <div className="space-y-6">
                {/* User Prompt Message Bubble */}
                <div className="flex gap-4 items-start justify-end">
                  <div className="max-w-[80%] bg-[#2f2f2f] border border-[#3f3f3f] px-5 py-3 rounded-2xl text-[#ececec] text-sm shadow-sm leading-relaxed whitespace-pre-wrap">
                    {query}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-bold text-white shadow-md shrink-0">
                    AK
                  </div>
                </div>

                {/* PRISM Intent Calibration Phase */}
                {phase === 'classifying' && (
                  <div className="flex gap-4 items-start justify-start opacity-75">
                    <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center text-xs font-bold text-indigo-400 shrink-0">
                      P
                    </div>
                    <div className="max-w-[80%] bg-[#212121] border border-[#2f2f2f] p-5 rounded-2xl text-xs text-slate-400 space-y-2">
                      <div className="flex items-center gap-2 mb-2 font-bold text-slate-300 uppercase tracking-wider text-[10px]">
                        <div className="w-2 h-2 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                        <span>CHECKS RUNNING</span>
                      </div>
                      <div className="flex items-center gap-2 animate-pulse">
                        <span className="text-slate-600">◌</span>
                        <span>Evaluating Interpretation Confidence...</span>
                      </div>
                      <div className="flex items-center gap-2 animate-pulse [animation-delay:0.2s]">
                        <span className="text-slate-600">◌</span>
                        <span>Auditing Context Level...</span>
                      </div>
                      <div className="flex items-center gap-2 animate-pulse [animation-delay:0.4s]">
                        <span className="text-slate-600">◌</span>
                        <span>Analysing Underlying Assumptions...</span>
                      </div>
                      <div className="flex items-center gap-2 animate-pulse [animation-delay:0.6s]">
                        <span className="text-slate-600">◌</span>
                        <span>Calculating Uncertainty...</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Completed Dim Classifier Checks Board */}
                {phase !== 'classifying' && phase !== 'input' && classifyResult?.checks && (
                  <div className="flex gap-4 items-start justify-start select-none duration-300 font-mono text-[10px] text-slate-400">
                    <div className="w-8 h-8 rounded-full bg-[#2f2f2f] border border-[#3f3f3f] flex items-center justify-center text-xs font-bold text-slate-500 shrink-0 font-sans">
                      P
                    </div>
                    <div className="max-w-[80%] bg-[#1a1a1a] border border-[#2d2d2d] p-4 rounded-xl space-y-1.5 leading-relaxed shadow-md">
                      <p className="font-bold text-slate-300 animate-fade-in">Observable Checks Run</p>
                      <p>Interpretation: <strong className="text-indigo-400">{classifyResult.checks.interpretation}</strong></p>
                      <p>Context: <strong className="text-indigo-400">{classifyResult.checks.context}</strong></p>
                      <p>Assumptions: <strong className="text-indigo-400">{classifyResult.checks.assumptions}</strong></p>
                      <p>Uncertainty: <strong className="text-indigo-400">{classifyResult.checks.uncertainty}</strong></p>
                      <p className="border-t border-[#2d2d2d] pt-1.5 mt-1.5 font-bold text-slate-300">
                        {classifyResult.popup ? `High Uncertainty → Full flow` : "Low Uncertainty → Direct flow"}
                      </p>
                      <p>Intent popup: <strong className={classifyResult.popup ? "text-emerald-400" : "text-slate-500"}>{classifyResult.popup ? "FIRE" : "SKIP"}</strong></p>
                      <p>Sidebar: <strong className={classifyResult.sidebar ? "text-emerald-400" : "text-slate-500"}>{classifyResult.sidebar ? "FIRE" : "SKIP"}</strong></p>
                      <p>Prediction: <strong className={classifyResult.prediction ? "text-emerald-400" : "text-slate-500"}>{classifyResult.prediction ? "FIRE" : "SKIP"}</strong></p>
                    </div>
                  </div>
                )}

                {phase === 'intent_popup' && <IntentPopup />}

                {phase === 'chips_loading' && (
                  <div className="flex items-center gap-3 py-4 text-slate-400 text-xs font-semibold border-t border-[#2f2f2f]/60 mt-4 animate-pulse">
                    <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                    <span>Calibrating implicit AI assumptions...</span>
                  </div>
                )}

                {phase === 'prediction' && <PredictionBar />}

                {(phase === 'streaming' || phase === 'done') && <AnswerStream />}
              </div>
            )}

            {/* Error Message Bubble */}
            {error && (
              <div className="p-4 bg-red-950/40 border border-red-900/60 rounded-2xl flex flex-col gap-2">
                <p className="text-xs text-red-400 font-semibold uppercase tracking-wider">error calibration failed</p>
                <p className="text-sm text-red-200">{error}</p>
                <button 
                  onClick={reset} 
                  className="text-xs text-indigo-400 font-bold hover:underline self-start mt-1"
                >
                  Reset Conversation
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Bottom Input Area Container */}
        <footer className="p-4 flex flex-col items-center bg-gradient-to-t from-[#212121] via-[#212121] to-transparent shrink-0">
          <ChatInput />
        </footer>

      </main>

      {/* Closed Sidebar Trigger Tab */}
      {!isSidebarOpen && (phase === 'chips_ready' || phase === 'chips_loading' || phase === 'context_review' || phase === 'prediction_loading' || phase === 'prediction' || phase === 'streaming' || phase === 'done') && (
        <button
          onClick={toggleSidebar}
          className="fixed right-0 top-1/2 -translate-y-1/2 bg-[#171717] hover:bg-[#212121] border-l border-y border-[#2f2f2f] text-slate-400 hover:text-white p-2.5 rounded-l-xl shadow-lg transition-all z-40 flex items-center justify-center font-bold text-xs active:scale-95"
          title="Open calibration sidebar"
        >
          ◀
        </button>
      )}

      {/* 3. PRISM Right Sidebar */}
      {isSidebarOpen && (phase === 'chips_ready' || phase === 'chips_loading' || phase === 'context_review' || phase === 'prediction_loading' || phase === 'prediction' || phase === 'streaming' || phase === 'done') && (
        <AssumptionSidebar />
      )}
    </div>
  )
}
