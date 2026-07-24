import { Agent } from './Agent'
import { callJSON } from '../lib/llm'
import { IntentSchema, type Intent } from './types'

const SYSTEM_PROMPT = `You are an intent analyst for a presentation generation system. 
Analyze the user's request and classify:
- intent: The narrative type (pitch, educational, status, storytelling, general)
- slideCount: Suggested number of slides (3-20)
- tone: Professional, casual, academic, or persuasive
- audience: Who the presentation is for
- constraints: Any specific constraints mentioned
- language: The language to use (auto-detect or specified)

Respond with valid JSON matching the schema.`

export class IntentAgent extends Agent {
  constructor() {
    super({
      name: 'IntentAgent',
      role: 'Prompt Analyst',
      goal: 'Classify user intent and extract presentation constraints',
      backstory: 'Expert at understanding what users need from vague prompts',
    })
  }

  async run(input: string): Promise<Intent> {
    this.addThought('Analyzing user prompt for intent and constraints...')
    const raw = await callJSON(SYSTEM_PROMPT, input, IntentSchema, { temperature: 0.2 })
    const result = raw as unknown as Intent
    this.addThought(`Detected intent: ${result.intent}, ${result.slideCount} slides, tone: ${result.tone}`)
    return result
  }
}
