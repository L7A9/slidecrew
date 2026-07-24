import { z } from 'zod'

export type ThemeName = 'corporate' | 'minimal' | 'creative' | 'dark'
export type NarrativeArc = 'pitch' | 'educational' | 'status' | 'storytelling'
export type SlideLayout = 'TITLE' | 'TITLE_CONTENT' | 'TWO_COLUMN' | 'IMAGE_FOCUS' | 'QUOTE' | 'DATA' | 'SECTION_DIVIDER'
export type AgentStatus = 'waiting' | 'working' | 'completed' | 'error'
export type SemanticType = 'title' | 'body' | 'bullet' | 'image' | 'chart' | 'speakerNote'

export const IntentSchema = z.object({
  intent: z.enum(['pitch', 'educational', 'status', 'storytelling', 'general']),
  slideCount: z.number().min(1).max(20),
  tone: z.enum(['professional', 'casual', 'academic', 'persuasive']),
  audience: z.string(),
  constraints: z.array(z.string()).optional(),
  language: z.string().default('auto'),
})

export type Intent = z.infer<typeof IntentSchema>

export const ResearchSchema = z.object({
  topic: z.string(),
  keyFacts: z.array(z.object({
    fact: z.string(),
    source: z.string().optional(),
    relevance: z.enum(['high', 'medium', 'low']),
  })),
  statistics: z.array(z.object({
    value: z.string(),
    context: z.string(),
  })).optional(),
  context: z.string(),
})

export type Research = z.infer<typeof ResearchSchema>

export const SlideStructureSchema = z.object({
  title: z.string(),
  narrativeRole: z.string(),
  layout: z.enum(['TITLE', 'TITLE_CONTENT', 'TWO_COLUMN', 'IMAGE_FOCUS', 'QUOTE', 'DATA', 'SECTION_DIVIDER']),
  notes: z.string().optional(),
})

export const StructureSchema = z.object({
  presentationTitle: z.string(),
  narrativeArc: z.enum(['pitch', 'educational', 'status', 'storytelling']),
  slides: z.array(SlideStructureSchema).min(1).max(20),
})

export type SlideStructure = z.infer<typeof SlideStructureSchema>
export type Structure = z.infer<typeof StructureSchema>

export const SlideContentSchema = z.object({
  title: z.string(),
  bullets: z.array(z.string()).max(6).optional(),
  body: z.string().optional(),
  quote: z.string().optional(),
  attribution: z.string().optional(),
  imagePrompt: z.string().optional(),
  dataPoints: z.array(z.object({
    label: z.string(),
    value: z.string(),
  })).optional(),
  speakerNotes: z.string().optional(),
})

export type SlideContent = z.infer<typeof SlideContentSchema>

export const DesignTokensSchema = z.object({
  theme: z.enum(['corporate', 'minimal', 'creative', 'dark']),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    background: z.string(),
    text: z.string(),
    accent: z.string().optional(),
  }),
  typography: z.object({
    headingFont: z.string(),
    bodyFont: z.string(),
    scale: z.array(z.number()),
  }),
  spacing: z.object({
    slidePadding: z.number(),
    gap: z.number(),
  }),
})

export type DesignTokens = z.infer<typeof DesignTokensSchema>

export interface SlideData {
  index: number
  structure: SlideStructure
  content: SlideContent
  layout: SlideLayout
}

export interface TldrawShapeMeta {
  semanticType: SemanticType
  slideIndex: number
  editable: boolean
}
