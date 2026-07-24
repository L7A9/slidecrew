import { Agent } from './Agent'
import { callJSON } from '../lib/llm'
import { ResearchSchema, type Intent, type Research } from './types'

const SYSTEM_PROMPT = `You are a research assistant that gathers key facts, statistics, and context for presentations.
Given a presentation topic and intent, output structured research data.
Include relevant facts, statistics, and context that will make the presentation compelling.
Focus on accuracy and relevance. Prefer recent data.

Respond with valid JSON matching the schema.`

export class ResearchAgent extends Agent {
  constructor() {
    super({
      name: 'ResearchAgent',
      role: 'Knowledge Synthesizer',
      goal: 'Gather facts, statistics, and context from knowledge base',
      backstory: 'Expert researcher skilled at finding compelling data points',
    })
  }

  async run(input: { intent: Intent; prompt: string }): Promise<Research> {
    const userMsg = `Topic: ${input.prompt}\nIntent: ${input.intent.intent}\nAudience: ${input.intent.audience}\nTone: ${input.intent.tone}\n\nProvide key facts and context for this presentation.`

    this.addThought('Researching key facts and statistics...')
    const result = await callJSON(SYSTEM_PROMPT, userMsg, ResearchSchema, { temperature: 0.3 })
    this.addThought(`Found ${result.keyFacts.length} key facts and ${result.statistics?.length || 0} statistics`)
    return result
  }
}
