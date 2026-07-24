import { useStore } from '../store/useStore'
import type { AgentStatus } from './types'

export interface CrewTask {
  name: string
  execute: () => Promise<any>
  dependsOn?: string[]
}

export class Crew {
  private tasks: CrewTask[] = []
  private onComplete?: () => void
  private onError?: (err: Error) => void
  private cancelled = false
  private paused = false
  private pauseResolve?: () => void

  addTask(task: CrewTask) {
    this.tasks.push(task)
  }

  onDone(cb: () => void) {
    this.onComplete = cb
  }

  onFail(cb: (err: Error) => void) {
    this.onError = cb
  }

  cancel() {
    this.cancelled = true
    this.resume()
  }

  pause() {
    this.paused = true
    useStore.getState().updateGeneration({ status: 'paused' })
  }

  resume() {
    this.paused = false
    useStore.getState().updateGeneration({ status: 'running' })
    if (this.pauseResolve) {
      this.pauseResolve()
      this.pauseResolve = undefined
    }
  }

  checkGate(gateName: string): Promise<void> {
    return new Promise((resolve) => {
      const state = useStore.getState()
      if (!state.advanced.gatesEnabled || !state.generation.gates[gateName as keyof typeof state.generation.gates]) {
        resolve()
        return
      }
      useStore.getState().updateGeneration({ status: 'paused' })
      this.pauseResolve = resolve
    })
  }

  private async waitIfPaused(): Promise<void> {
    while (this.paused && !this.cancelled) {
      await new Promise<void>((resolve) => {
        this.pauseResolve = resolve
      })
    }
  }

  async run() {
    useStore.getState().updateGeneration({ status: 'running', error: null })
    const total = this.tasks.length
    const completed = new Set<string>()

    for (let i = 0; i < this.tasks.length; i++) {
      if (this.cancelled) break

      await this.waitIfPaused()
      if (this.cancelled) break

      const task = this.tasks[i]
      try {
        useStore.getState().updateGeneration({
          currentStep: `Running: ${task.name}`,
          progress: Math.round((i / total) * 100),
        })
        await task.execute()
        completed.add(task.name)
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err))
        useStore.getState().updateGeneration({
          status: 'error',
          error: error.message,
          currentStep: `Failed: ${task.name} — ${error.message}`,
        })
        if (this.onError) this.onError(error)
        return
      }
    }

    if (!this.cancelled) {
      useStore.getState().updateGeneration({
        status: 'completed',
        progress: 100,
        currentStep: 'All agents completed',
      })
      if (this.onComplete) this.onComplete()
    }
  }
}
