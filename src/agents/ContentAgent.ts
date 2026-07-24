import { Agent } from './Agent'
import { callJSON } from '../lib/llm'
import { SlideContentSchema, type SlideContent, type SlideStructure, type Research, type Intent } from './types'

const SYSTEM_PROMPT = `You are a presentation copywriter. Write compelling, concise slide content.

Rules:
- Max 6 bullets per slide
- Max 6 words per bullet (ideal) or 12 words maximum (hard limit)
- One key message per slide — if a slide has two ideas, split it
- Titles are actions or outcomes, not topics
- Bullets should be scannable and punchy
- Include speaker notes with delivery guidance
- For QUOTE layouts, provide a memorable quote and attribution
- For DATA layouts, provide specific data points with labels and values

Respond with valid JSON matching the schema.`

export class ContentAgent extends Agent {
  constructor() {
    super({
      name: 'ContentAgent',
      role: 'Copywriter',
      goal: 'Write compelling slide content following strict rules',
      backstory: 'Expert copywriter who creates scannable, impactful presentation content',
    })
  }

  async run(input: {
    structure: SlideStructure
    research: Research
    intent: Intent
    slideIndex: number
  }): Promise<SlideContent> {
    const { structure, research, intent, slideIndex } = input
    this.addThought(`Writing content for slide ${slideIndex + 1}: "${structure.title}"...`)

    const userMsg = `Slide ${slideIndex + 1}
Title: ${structure.title}
Layout: ${structure.layout}
Narrative Role: ${structure.narrativeRole}
Audience: ${intent.audience}
Tone: ${intent.tone}

Research context: ${research.context}
Relevant facts: ${research.keyFacts.filter(f => f.relevance === 'high').map(f => f.fact).join('; ')}

Write compelling content for this slide following the content rules.`

    const temp = intent.tone === 'persuasive' ? 0.4 : 0.2
    const result = await callJSON(SYSTEM_PROMPT, userMsg, SlideContentSchema, { temperature: temp })
    this.addThought(`Slide ${slideIndex + 1} content written: ${result.bullets?.length || 0} bullets`)

    return result
  }
}
