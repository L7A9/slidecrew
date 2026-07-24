import { Agent } from './Agent'
import { callJSON } from '../lib/llm'
import { DesignTokensSchema, type DesignTokens, type Intent, type ThemeName, type SlideData } from './types'
import { getTheme } from '../lib/themes'

const SYSTEM_PROMPT = `You are a visual design director for presentations.
Select the best theme and output design tokens.
Consider the presentation intent, audience, and tone when selecting.

Available themes:
- corporate: Blue, white, trustworthy (best for business/pitch)
- minimal: Black, white, Swiss design (best for creative/tech)
- creative: Purple, amber, bold (best for creative/educational)
- dark: Blue, purple on dark background (best for technical/cinematic)

Respond with valid JSON matching the schema.`

export class DesignAgent extends Agent {
  constructor() {
    super({
      name: 'DesignAgent',
      role: 'Visual Director',
      goal: 'Select theme and output design tokens for visual consistency',
      backstory: 'Expert graphic designer specializing in presentation design systems',
    })
  }

  async run(input: {
    intent: Intent
    slides: SlideData[]
    themeOverride?: ThemeName
  }): Promise<DesignTokens> {
    if (input.themeOverride) {
      this.addThought(`Using theme: ${input.themeOverride}`)
      return getTheme(input.themeOverride)
    }

    this.addThought('Analyzing content to select best visual theme...')

    const slideTitles = input.slides.map(s => s.structure.title).join(', ')
    const userMsg = `Presentation intent: ${input.intent.intent}
Audience: ${input.intent.audience}
Tone: ${input.intent.tone}
Slide titles: ${slideTitles}

Select the most appropriate theme and provide design tokens.`

    const result = await callJSON(SYSTEM_PROMPT, userMsg, DesignTokensSchema, { temperature: 0.2 })
    this.addThought(`Selected "${result.theme}" theme with ${result.colors.primary} primary`)
    return result
  }
}
