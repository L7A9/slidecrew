import { useStore } from '../store/useStore'
import type { AgentStatus } from './types'

export interface AgentConfig {
  name: string
  role: string
  goal: string
  backstory: string
  verbosity?: 'concise' | 'detailed'
}

export abstract class Agent {
  public config: AgentConfig

  constructor(config: AgentConfig) {
    this.config = config
  }

  setStatus(status: AgentStatus) {
    useStore.getState().updateAgentStatus(this.config.name, status)
  }

  addThought(thought: string) {
    useStore.getState().updateAgentThought(this.config.name, thought)
  }

  setProgress(progress: number) {
    useStore.getState().updateGeneration({ progress })
  }

  async execute(input: any): Promise<any> {
    this.setStatus('working')
    this.addThought(`Starting: ${this.config.goal}`)

    try {
      const result = await this.run(input)
      this.setStatus('completed')
      this.addThought('Completed successfully')
      return result
    } catch (err) {
      this.setStatus('error')
      const msg = err instanceof Error ? err.message : String(err)
      this.addThought(`Error: ${msg}`)
      throw err
    }
  }

  abstract run(input: any): Promise<any>
}
