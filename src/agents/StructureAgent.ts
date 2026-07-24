import { Agent } from './Agent'
import { callJSON } from '../lib/llm'
import { StructureSchema, type Intent, type Research, type Structure, type NarrativeArc, type SlideLayout } from './types'

const NARRATIVE_ARCS: Record<NarrativeArc, string> = {
  pitch: 'Hook → Problem → Solution → Market → Product → Traction → Team → Ask',
  educational: 'Learning Objective → Concept → Example → Application → Summary',
  status: 'Agenda → Wins → Blockers → Metrics → Next Steps',
  storytelling: 'Setup → Inciting Incident → Rising Action → Climax → Resolution',
}

const ARC_SLIDE_COUNTS: Record<NarrativeArc, number> = {
  pitch: 8,
  educational: 5,
  status: 5,
  storytelling: 5,
}

function generateSystemPrompt(arc: NarrativeArc, slideCount: number): string {
  const structure = NARRATIVE_ARCS[arc]
  return `You are a narrative architect for presentations. 
You MUST enforce the "${arc}" narrative arc structure: ${structure}

For ${slideCount} slides, map each slide to one of the narrative roles above.
Each slide must have:
- title: An action or outcome (not a topic)
- narrativeRole: Which part of the arc this slide fulfills
- layout: One of TITLE, TITLE_CONTENT, TWO_COLUMN, IMAGE_FOCUS, QUOTE, DATA, SECTION_DIVIDER
- notes: Optional speaker notes

Rules:
- Slide 1 must be TITLE layout (presentation title)
- Last slide must be appropriate for the arc (Ask for pitch, Summary for educational, etc.)
- Max 1 QUOTE slide
- Max 1 DATA slide
- Use SECTION_DIVIDER for major transitions
- Titles are actions or outcomes, not topics

Respond with valid JSON matching the schema.`
}

export class StructureAgent extends Agent {
  constructor() {
    super({
      name: 'StructureAgent',
      role: 'Narrative Architect',
      goal: 'Create slide outline with narrative arc enforcement',
      backstory: 'Expert at structuring presentations for maximum impact',
    })
  }

  async run(input: { intent: Intent; research: Research; prompt: string }): Promise<Structure> {
    const arc = input.intent.intent === 'general' ? 'educational' : input.intent.intent as NarrativeArc
    const slideCount = input.intent.slideCount || ARC_SLIDE_COUNTS[arc] || 5

    this.addThought(`Enforcing "${arc}" narrative arc for ${slideCount} slides...`)

    const userMsg = `Topic: ${input.prompt}\nIntent: ${input.intent.intent}\nAudience: ${input.intent.audience}\nSlide count: ${slideCount}\nArc: ${arc}\n\nContext: ${input.research.context}\n\nKey facts: ${input.research.keyFacts.map(f => f.fact).join(', ')}`

    const systemPrompt = generateSystemPrompt(arc, slideCount)
    const result = await callJSON(systemPrompt, userMsg, StructureSchema, { temperature: 0.3 })

    this.addThought(`Created ${result.slides.length} slide structure for "${result.presentationTitle}"`)
    return result
  }
}
