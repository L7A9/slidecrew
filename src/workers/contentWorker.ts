import { ContentAgent } from '../agents/ContentAgent'
import type { SlideStructure, Research, Intent, SlideContent } from '../agents/types'

self.onmessage = async (e: MessageEvent<{
  structure: SlideStructure
  research: Research
  intent: Intent
  slideIndex: number
}>) => {
  const { structure, research, intent, slideIndex } = e.data
  try {
    const agent = new ContentAgent()
    const result = await agent.run({ structure, research, intent, slideIndex })
    self.postMessage({ success: true, slideIndex, content: result })
  } catch (err) {
    self.postMessage({
      success: false,
      slideIndex,
      error: err instanceof Error ? err.message : String(err),
    })
  }
}
