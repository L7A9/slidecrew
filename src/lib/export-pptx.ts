import PptxGenJS from 'pptxgenjs'
import type { SlideData, DesignTokens } from '../agents/types'

export async function exportToPPTX(
  slides: SlideData[],
  tokens: DesignTokens,
  presentationTitle: string,
): Promise<Blob> {
  const pptx = new PptxGenJS()
  pptx.defineLayout({ name: 'WIDE', width: 10, height: 5.625 })
  pptx.layout = 'WIDE'

  for (const slide of slides) {
    const pptxSlide = pptx.addSlide()

    const bgColor = slide.layout === 'TITLE'
      ? tokens.colors.primary
      : slide.layout === 'SECTION_DIVIDER'
        ? tokens.colors.secondary
        : tokens.colors.background

    pptxSlide.background = { color: bgColor }

    const textColor = (bgColor === tokens.colors.primary || bgColor === tokens.colors.secondary)
      ? '#FFFFFF'
      : tokens.colors.text

    const titleOpts: Record<string, any> = {
      x: 0.5,
      y: 0.3,
      w: 9,
      h: 0.8,
      fontSize: 28,
      fontFace: tokens.typography.headingFont,
      color: textColor,
      bold: true,
    }

    if (slide.content.title) {
      pptxSlide.addText(slide.content.title, titleOpts)
    }

    if (slide.content.bullets) {
      const bulletOpts: Record<string, any> = {
        x: 0.7,
        y: 1.3,
        w: 8.6,
        h: 0.5,
        fontSize: 18,
        fontFace: tokens.typography.bodyFont,
        color: textColor,
        bullet: { type: 'bullet' as const },
        paraSpaceAfter: 8,
      }
      for (const bullet of slide.content.bullets) {
        pptxSlide.addText(bullet, bulletOpts)
        bulletOpts.y += 0.5
      }
    }

    if (slide.content.body) {
      pptxSlide.addText(slide.content.body, {
        x: 0.5,
        y: 1.3,
        w: 9,
        h: 3,
        fontSize: 18,
        fontFace: tokens.typography.bodyFont,
        color: textColor,
      })
    }

    if (slide.content.quote) {
      pptxSlide.addText(`"${slide.content.quote}"`, {
        x: 0.5,
        y: 1.5,
        w: 9,
        h: 1.5,
        fontSize: 24,
        fontFace: tokens.typography.headingFont,
        color: textColor,
        italic: true,
        align: 'center',
      })
      if (slide.content.attribution) {
        pptxSlide.addText(`— ${slide.content.attribution}`, {
          x: 0.5,
          y: 3.2,
          w: 9,
          h: 0.5,
          fontSize: 16,
          fontFace: tokens.typography.bodyFont,
          color: textColor,
          align: 'center',
        })
      }
    }

    if (slide.content.dataPoints) {
      const categories = slide.content.dataPoints.map((dp) => dp.label)
      const values = slide.content.dataPoints.map((dp) => parseFloat(dp.value) || 0)
      const chartData = [
        {
          name: presentationTitle,
          labels: categories,
          values: values,
        },
      ]
      try {
        (pptxSlide as any).addChart('bar', chartData, {
          x: 0.5,
          y: 1.3,
          w: 9,
          h: 3.5,
          showTitle: false,
          chartColors: [tokens.colors.primary],
        })
      } catch {
        // charts may not be available
      }
    }

    if (slide.content.speakerNotes) {
      pptxSlide.addNotes(slide.content.speakerNotes)
    }
  }

  const result = await pptx.write({ outputType: 'blob' })
  return result as unknown as Blob
}
