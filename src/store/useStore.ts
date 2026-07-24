import { create } from 'zustand'
import { dbSettings } from '../lib/db'
import type { SlideData, AgentStatus, DesignTokens, NarrativeArc, ThemeName } from '../agents/types'

export interface LLMSettings {
  baseUrl: string
  apiKey: string
  model: string
  temperature: number
  maxTokens: number
}

export interface GenerationState {
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error'
  userPrompt: string
  slideCount: number
  narrativeArc: NarrativeArc | 'auto'
  theme: ThemeName
  language: string
  currentStep: string
  progress: number
  agents: Record<string, AgentStatus>
  agentThoughts: Record<string, string[]>
  slides: SlideData[]
  designTokens: DesignTokens | null
  gates: {
    research: boolean
    structure: boolean
    content: boolean
  }
  error: string | null
}

export interface AppState {
  view: 'editor' | 'settings' | 'presentation'
  settings: LLMSettings
  generation: GenerationState
  presentationDefaults: {
    defaultSlideCount: number
    defaultTheme: ThemeName
    narrativeArc: NarrativeArc | 'auto'
    language: string
  }
  advanced: {
    agentVerbosity: 'concise' | 'detailed'
    gatesEnabled: boolean
    cacheDir: string
  }
  setView: (view: 'editor' | 'settings' | 'presentation') => void
  updateSettings: (s: Partial<LLMSettings>) => void
  updateGeneration: (g: Partial<GenerationState>) => void
  updateAgentStatus: (name: string, status: AgentStatus) => void
  updateAgentThought: (name: string, thought: string) => void
  setDesignTokens: (tokens: DesignTokens) => void
  setSlides: (slides: SlideData[]) => void
  updateSlide: (index: number, slide: Partial<SlideData>) => void
  resetGeneration: () => void
  updateDefaults: (d: Partial<AppState['presentationDefaults']>) => void
  updateAdvanced: (a: Partial<AppState['advanced']>) => void
}

const defaultSettings: LLMSettings = {
  baseUrl: 'http://localhost:11434/v1',
  apiKey: '',
  model: 'llama3.1',
  temperature: 0.3,
  maxTokens: 4096,
}

const defaultGeneration: GenerationState = {
  status: 'idle',
  userPrompt: '',
  slideCount: 5,
  narrativeArc: 'auto',
  theme: 'corporate',
  language: 'auto',
  currentStep: '',
  progress: 0,
  agents: {},
  agentThoughts: {},
  slides: [],
  designTokens: null,
  gates: { research: true, structure: true, content: true },
  error: null,
}

export const useStore = create<AppState>((set) => ({
  view: 'editor',
  settings: { ...defaultSettings },
  generation: { ...defaultGeneration },
  presentationDefaults: {
    defaultSlideCount: 5,
    defaultTheme: 'corporate',
    narrativeArc: 'auto',
    language: 'auto',
  },
  advanced: {
    agentVerbosity: 'detailed',
    gatesEnabled: true,
    cacheDir: '',
  },
  setView: (view) => set({ view }),
  updateSettings: (s) => set((state) => ({ settings: { ...state.settings, ...s } })),
  updateGeneration: (g) => set((state) => ({ generation: { ...state.generation, ...g } })),
  updateAgentStatus: (name, status) =>
    set((state) => ({
      generation: {
        ...state.generation,
        agents: { ...state.generation.agents, [name]: status },
      },
    })),
  updateAgentThought: (name, thought) =>
    set((state) => {
      const thoughts = state.generation.agentThoughts[name] || []
      const updated = [...thoughts, thought].slice(-10)
      return {
        generation: {
          ...state.generation,
          agentThoughts: { ...state.generation.agentThoughts, [name]: updated },
          currentStep: thought,
        },
      }
    }),
  setDesignTokens: (tokens) =>
    set((state) => ({ generation: { ...state.generation, designTokens: tokens } })),
  setSlides: (slides) =>
    set((state) => ({ generation: { ...state.generation, slides } })),
  updateSlide: (index, slide) =>
    set((state) => {
      const slides = [...state.generation.slides]
      if (slides[index]) {
        slides[index] = { ...slides[index], ...slide }
      }
      return { generation: { ...state.generation, slides } }
    }),
  resetGeneration: () => set({ generation: { ...defaultGeneration } }),
  updateDefaults: (d) =>
    set((state) => ({ presentationDefaults: { ...state.presentationDefaults, ...d } })),
  updateAdvanced: (a) =>
    set((state) => ({ advanced: { ...state.advanced, ...a } })),
}))

// Persist settings to SQLite on changes
const STORE = useStore
STORE.subscribe((state, prev) => {
  if (state.settings !== prev.settings) {
    dbSettings.saveLLMSettings(state.settings)
  }
  if (state.presentationDefaults !== prev.presentationDefaults) {
    dbSettings.savePresentationDefaults(state.presentationDefaults)
  }
  if (state.advanced !== prev.advanced) {
    dbSettings.saveAdvanced(state.advanced)
  }
})
