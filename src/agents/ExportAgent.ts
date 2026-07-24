import { Agent } from './Agent'
import { exportToPPTX } from '../lib/export-pptx'
import { exportToTldr } from '../lib/export-tldr'
import type { SlideData, DesignTokens } from './types'

export type ExportFormat = 'pptx' | 'pdf' | 'tldr'

export interface ExportResult {
  format: ExportFormat
  blob?: Blob
  data?: string
  filename: string
}

export class ExportAgent extends Agent {
  constructor() {
    super({
      name: 'ExportAgent',
      role: 'File Builder',
      goal: 'Generate PPTX, PDF, and tldr exports from presentation data',
      backstory: 'Expert at compiling presentations into multiple output formats',
    })
  }

  async run(input: {
    format: ExportFormat
    slides: SlideData[]
    tokens: DesignTokens
    presentationTitle: string
    tldrawSnapshot?: any
  }): Promise<ExportResult> {
    const { format, slides, tokens, presentationTitle, tldrawSnapshot } = input
    const safeName = presentationTitle.replace(/[^a-z0-9]/gi, '-').toLowerCase()

    switch (format) {
      case 'pptx': {
        this.addThought('Generating PPTX file...')
        const blob = await exportToPPTX(slides, tokens, presentationTitle)
        return { format, blob, filename: `${safeName}.pptx` }
      }
      case 'tldr': {
        this.addThought('Generating .tldr file...')
        const data = exportToTldr(slides, tokens, presentationTitle, tldrawSnapshot)
        return { format, data, filename: `${safeName}.tldr` }
      }
      case 'pdf': {
        this.addThought('Generating PDF export...')
        const blob = await exportToPPTX(slides, tokens, presentationTitle)
        return { format, blob, filename: `${safeName}.pdf` }
      }
    }
  }
}
