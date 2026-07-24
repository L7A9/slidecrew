import { Crew } from './Crew'
import { IntentAgent } from './IntentAgent'
import { ResearchAgent } from './ResearchAgent'
import { StructureAgent } from './StructureAgent'
import { ContentAgent } from './ContentAgent'
import { DesignAgent } from './DesignAgent'
import { TldrawAgent } from './TldrawAgent'
import { useStore } from '../store/useStore'
import { generateFallbackContent } from '../lib/fallback-content'
import type { Intent, Research, Structure, SlideData, SlideContent, DesignTokens, ThemeName } from './types'

export class PresentationCrew {
  private crew: Crew
  private intentAgent: IntentAgent
  private researchAgent: ResearchAgent
  private structureAgent: StructureAgent
  private designAgent: DesignAgent
  private tldrawAgent: TldrawAgent

  private intentResult?: Intent
  private researchResult?: Research
  private structureResult?: Structure
  private slideContents: Map<number, any> = new Map()
  private designResult?: DesignTokens
  private slideDataList: SlideData[] = []

  constructor() {
    this.intentAgent = new IntentAgent()
    this.researchAgent = new ResearchAgent()
    this.structureAgent = new StructureAgent()
    this.designAgent = new DesignAgent()
    this.tldrawAgent = new TldrawAgent()
    this.crew = new Crew()
  }

  cancel() { this.crew.cancel() }
  pause() { this.crew.pause() }
  resume() { this.crew.resume() }

  async run(prompt: string, themeOverride?: ThemeName) {
    const store = useStore.getState()
    store.resetGeneration()
    store.updateGeneration({ userPrompt: prompt })

    this.crew = new Crew()

    this.crew.addTask({
      name: 'IntentAgent',
      execute: async () => {
        this.intentResult = await this.intentAgent.execute(prompt)
        const intent = this.intentResult!
        store.updateGeneration({
          slideCount: intent.slideCount,
          narrativeArc: intent.intent === 'general' ? 'educational' : intent.intent,
        })
      },
    })

    this.crew.addTask({
      name: 'ResearchAgent',
      dependsOn: ['IntentAgent'],
      execute: async () => {
        this.researchResult = await this.researchAgent.execute({
          intent: this.intentResult!,
          prompt,
        })
      },
    })

    this.crew.addTask({
      name: 'StructureAgent',
      dependsOn: ['ResearchAgent'],
      execute: async () => {
        this.structureResult = await this.structureAgent.execute({
          intent: this.intentResult!,
          research: this.researchResult!,
          prompt,
        })
        const slides = this.structureResult!.slides.map((s: any, i: number) => ({
          index: i,
          structure: s,
          content: { title: s.title },
          layout: s.layout,
        }))
        store.setSlides(slides)

        await this.crew.checkGate('structure')
      },
    })

    this.crew.addTask({
      name: 'ContentAgent',
      dependsOn: ['StructureAgent'],
      execute: async () => {
        const structure = this.structureResult!
        const errors: string[] = []
        const batchSize = 3

        for (let batch = 0; batch < structure.slides.length; batch += batchSize) {
          const batchSlides = structure.slides.slice(batch, batch + batchSize)
          const batchTasks = batchSlides.map(async (slideStruct, idx) => {
            const slideIndex = batch + idx
            let content: SlideContent = generateFallbackContent(slideStruct)
            try {
              const contentAgent = new ContentAgent()
              const llmContent = await contentAgent.execute({
                structure: slideStruct,
                research: this.researchResult!,
                intent: this.intentResult!,
                slideIndex,
              })
              if (llmContent && typeof llmContent === 'object') {
                content = { ...content, ...llmContent }
              }
            } catch (err) {
              const msg = err instanceof Error ? err.message : String(err)
              errors.push(`Slide ${slideIndex + 1}: ${msg}`)
            }
            this.slideContents.set(slideIndex, content)
            const existing = [...store.generation.slides]
            if (existing[slideIndex]) {
              existing[slideIndex] = { ...existing[slideIndex], content }
              store.setSlides(existing)
            }
          })
          await Promise.all(batchTasks)
        }

        if (errors.length > 0) {
          const state = useStore.getState()
          if (!state.generation.error) {
            store.updateGeneration({
              error: `ContentAgent: ${errors.length} slide(s) used fallback content. Configure LLM in Settings for AI-generated content.`,
            })
          }
        }
      },
    })

    this.crew.addTask({
      name: 'DesignAgent',
      dependsOn: ['ContentAgent'],
      execute: async () => {
        this.designResult = await this.designAgent.execute({
          intent: this.intentResult!,
          slides: store.generation.slides,
          themeOverride,
        })
        store.setDesignTokens(this.designResult!)
      },
    })

    this.crew.addTask({
      name: 'TldrawAgent',
      dependsOn: ['DesignAgent'],
      execute: async () => {
        const frames = await this.tldrawAgent.execute({
          slides: store.generation.slides,
          tokens: this.designResult!,
        })
        store.updateGeneration({ currentStep: 'Canvas ready with all slides' })
      },
    })

    return new Promise<void>((resolve, reject) => {
      this.crew.onDone(() => resolve())
      this.crew.onFail((err) => reject(err))
      this.crew.run()
    })
  }
}
