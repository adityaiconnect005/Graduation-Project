import { create } from 'zustand'
import { streamAnswer } from './api'

export const useStore = create((set, get) => ({
  // Conversation state
  phase: 'input',
  // phases: input → classifying → intent_popup → chips_loading → chips_ready
  //         → prediction → streaming → done

  query: '',
  classifyResult: null,
  interpretation: '',
  chips: [],
  instructions: [],
  corrections: [],     // [{ assumption, correction }]
  finalContext: '',    // the editable string representation of the context
  prediction: null,    // user's tap: 'yes' | 'no' | null (skipped)
  predictionQuestion: '',
  predictionOptions: [],
  answer: '',
  gapNote: null,
  gapExplanation: null,
  isGapExpanded: false,
  isSidebarOpen: true,
  error: null,

  // Actions
  setQuery: (q) => set({ query: q }),

  setPhase: (phase) => {
    // Auto-open sidebar when transitioning into active calibration phases
    const activeCalibrationPhases = ['chips_loading', 'chips_ready', 'prediction', 'streaming']
    if (activeCalibrationPhases.includes(phase)) {
      set({ phase, isSidebarOpen: true })
    } else {
      set({ phase })
    }
  },

  toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),

  setClassifyResult: (result) => set({
    classifyResult: result,
    interpretation: result.interpretation || '',
    predictionQuestion: result.prediction_question || '',
    predictionOptions: result.prediction_options || []
  }),

  setInterpretation: (interpretation) => set({ interpretation }),

  setChips: (chips) => set({ chips }),

  setInstructions: (instructions) => set({ instructions }),

  addCorrection: (assumption, correction) => set((state) => ({
    corrections: [...state.corrections, { assumption, correction }]
  })),

  removeCorrection: (assumption) => set((state) => ({
    corrections: state.corrections.filter(c => c.assumption !== assumption)
  })),

  setFinalContext: (context) => set({ finalContext: context }),

  setPrediction: (prediction) => set({ prediction }),

  appendToken: (token) => set((state) => ({
    answer: state.answer + token
  })),

  setGapNote: (note) => set({ gapNote: note }),
  
  setGapExplanation: (explanation) => set({ gapExplanation: explanation }),
  
  toggleGapExpanded: () => set((state) => ({ isGapExpanded: !state.isGapExpanded })),

  setError: (error) => set({ error }),

  startStream: () => {
    const state = get()
    set({ phase: 'streaming' })
    streamAnswer({
      query: state.query,
      interpretation: state.interpretation,
      corrections: state.corrections,
      instructions: state.instructions,
      prediction: state.prediction,
      onToken: state.appendToken,
      onDone: (gapNote, gapExplanation) => {
        set({ gapNote, gapExplanation, phase: 'done' })
      },
      onError: (err) => {
        console.error('Stream error:', err)
        set({ phase: 'done', error: err })
      }
    })
  },

  reset: () => set({
    phase: 'input',
    query: '',
    classifyResult: null,
    interpretation: '',
    chips: [],
    instructions: [],
    corrections: [],
    finalContext: '',
    prediction: null,
    predictionQuestion: '',
    predictionOptions: [],
    answer: '',
    gapNote: null,
    gapExplanation: null,
    isGapExpanded: false,
    error: null
  })
}))
