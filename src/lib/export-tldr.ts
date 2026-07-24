import type { SlideData, DesignTokens } from '../agents/types'

export interface TldrDocument {
  app: string
  version: string
  exportedAt: string
  presentationTitle: string
  slides: SlideData[]
  designTokens: DesignTokens
  tldrawSnapshot?: any
}

export function exportToTldr(
  slides: SlideData[],
  tokens: DesignTokens,
  presentationTitle: string,
  tldrawSnapshot?: any,
): string {
  const doc: TldrDocument = {
    app: 'slidecrew',
    version: '1.0',
    exportedAt: new Date().toISOString(),
    presentationTitle,
    slides,
    designTokens: tokens,
    tldrawSnapshot,
  }
  return JSON.stringify(doc, null, 2)
}
