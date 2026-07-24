import type { SlideLayout, DesignTokens } from '../agents/types'

const SLIDE_W = 1600
const SLIDE_H = 900

export interface MasterLayout {
  width: number
  height: number
  shapes: MasterShape[]
}

export interface MasterShape {
  type: 'text' | 'geo' | 'line'
  id: string
  x: number
  y: number
  w: number
  h: number
  props: Record<string, any>
  semanticType: string
}

function getLayoutColors(layout: SlideLayout, tokens: DesignTokens) {
  const c = tokens.colors
  switch (layout) {
    case 'TITLE':
      return { bg: c.primary, text: '#FFFFFF', accent: c.secondary, secondary: c.secondary }
    case 'SECTION_DIVIDER':
      return { bg: c.secondary, text: '#FFFFFF', accent: c.primary, secondary: c.secondary }
    case 'QUOTE':
      return { bg: c.background, text: c.text, accent: c.primary, secondary: c.secondary }
    default:
      return { bg: c.background, text: c.text, accent: c.primary, secondary: c.secondary }
  }
}

export function createMasterLayout(layout: SlideLayout, tokens: DesignTokens, title: string, content?: any): MasterLayout {
  const colors = getLayoutColors(layout, tokens)
  const spacing = tokens.spacing
  const [hSize, h2Size, bodySize] = tokens.typography.scale
  const shapes: MasterShape[] = []

  const bgId = `bg-${layout}`
  shapes.push({
    type: 'geo',
    id: bgId,
    x: 0,
    y: 0,
    w: SLIDE_W,
    h: SLIDE_H,
    props: {
      geo: 'rectangle',
      fill: colors.bg,
      color: 'transparent',
      w: SLIDE_W,
      h: SLIDE_H,
    },
    semanticType: 'background',
  })

  switch (layout) {
    case 'TITLE': {
      shapes.push({
        type: 'text',
        id: 'title',
        x: spacing.slidePadding,
        y: SLIDE_H / 2 - 80,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 100,
        props: {
          text: title,
          size: 'l',
          font: tokens.typography.headingFont,
          color: colors.text,
          align: 'center',
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      if (content?.body) {
        shapes.push({
          type: 'text',
          id: 'subtitle',
          x: spacing.slidePadding,
          y: SLIDE_H / 2 + 30,
          w: SLIDE_W - spacing.slidePadding * 2,
          h: 60,
          props: {
            text: content.body,
            size: 'm',
            font: tokens.typography.bodyFont,
            color: colors.text,
            align: 'center',
            w: SLIDE_W - spacing.slidePadding * 2,
          },
          semanticType: 'body',
        })
      }
      break
    }
    case 'TITLE_CONTENT': {
      shapes.push({
        type: 'geo',
        id: 'header-bg',
        x: 0,
        y: 0,
        w: SLIDE_W,
        h: 80,
        props: {
          geo: 'rectangle',
          fill: tokens.colors.primary,
          color: 'transparent',
          w: SLIDE_W,
          h: 80,
        },
        semanticType: 'background',
      })
      shapes.push({
        type: 'text',
        id: 'title',
        x: spacing.slidePadding,
        y: 16,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 50,
        props: {
          text: title,
          size: 'l',
          font: tokens.typography.headingFont,
          color: '#FFFFFF',
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      if (content?.bullets) {
        content.bullets.forEach((bullet: string, i: number) => {
          shapes.push({
            type: 'text',
            id: `bullet-${i}`,
            x: spacing.slidePadding + 20,
            y: 110 + i * 60,
            w: SLIDE_W - spacing.slidePadding * 2 - 40,
            h: 50,
            props: {
              text: `• ${bullet}`,
              size: 'm',
              font: tokens.typography.bodyFont,
              color: colors.text,
              w: SLIDE_W - spacing.slidePadding * 2 - 40,
            },
            semanticType: 'bullet',
          })
        })
      }
      break
    }
    case 'TWO_COLUMN': {
      const colW = (SLIDE_W - spacing.slidePadding * 2 - spacing.gap) / 2
      shapes.push({
        type: 'text',
        id: 'title',
        x: spacing.slidePadding,
        y: 20,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 50,
        props: {
          text: title,
          size: 'l',
          font: tokens.typography.headingFont,
          color: colors.text,
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      if (content?.leftBullets) {
        content.leftBullets.forEach((bullet: string, i: number) => {
          shapes.push({
            type: 'text',
            id: `left-${i}`,
            x: spacing.slidePadding,
            y: 90 + i * 55,
            w: colW,
            h: 45,
            props: {
              text: `• ${bullet}`,
              size: 'm',
              font: tokens.typography.bodyFont,
              color: colors.text,
              w: colW,
            },
            semanticType: 'bullet',
          })
        })
      }
      if (content?.rightBullets) {
        content.rightBullets.forEach((bullet: string, i: number) => {
          shapes.push({
            type: 'text',
            id: `right-${i}`,
            x: spacing.slidePadding + colW + spacing.gap,
            y: 90 + i * 55,
            w: colW,
            h: 45,
            props: {
              text: `• ${bullet}`,
              size: 'm',
              font: tokens.typography.bodyFont,
              color: colors.text,
              w: colW,
            },
            semanticType: 'bullet',
          })
        })
      }
      break
    }
    case 'IMAGE_FOCUS': {
      shapes.push({
        type: 'text',
        id: 'title',
        x: spacing.slidePadding,
        y: 20,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 50,
        props: {
          text: title,
          size: 'l',
          font: tokens.typography.headingFont,
          color: colors.text,
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      shapes.push({
        type: 'geo',
        id: 'image-placeholder',
        x: spacing.slidePadding,
        y: 90,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 500,
        props: {
          geo: 'rectangle',
          fill: '#E5E7EB',
          color: '#D1D5DB',
          dash: 'dashed',
          w: SLIDE_W - spacing.slidePadding * 2,
          h: 500,
        },
        semanticType: 'image',
      })
      if (content?.caption) {
        shapes.push({
          type: 'text',
          id: 'caption',
          x: spacing.slidePadding,
          y: 610,
          w: SLIDE_W - spacing.slidePadding * 2,
          h: 40,
          props: {
            text: content.caption,
            size: 's',
            font: tokens.typography.bodyFont,
            color: colors.secondary,
            italic: true,
            w: SLIDE_W - spacing.slidePadding * 2,
          },
          semanticType: 'body',
        })
      }
      break
    }
    case 'QUOTE': {
      shapes.push({
        type: 'text',
        id: 'quote-text',
        x: spacing.slidePadding + 40,
        y: SLIDE_H / 2 - 100,
        w: SLIDE_W - (spacing.slidePadding + 40) * 2,
        h: 140,
        props: {
          text: content?.quote || '',
          size: 'xl',
          font: tokens.typography.headingFont,
          color: colors.text,
          align: 'center',
          italic: true,
          w: SLIDE_W - (spacing.slidePadding + 40) * 2,
        },
        semanticType: 'body',
      })
      if (content?.attribution) {
        shapes.push({
          type: 'text',
          id: 'attribution',
          x: spacing.slidePadding + 40,
          y: SLIDE_H / 2 + 60,
          w: SLIDE_W - (spacing.slidePadding + 40) * 2,
          h: 40,
          props: {
            text: `— ${content.attribution}`,
            size: 'm',
            font: tokens.typography.bodyFont,
            color: colors.secondary,
            align: 'center',
            w: SLIDE_W - (spacing.slidePadding + 40) * 2,
          },
          semanticType: 'body',
        })
      }
      break
    }
    case 'DATA': {
      shapes.push({
        type: 'text',
        id: 'title',
        x: spacing.slidePadding,
        y: 20,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 50,
        props: {
          text: title,
          size: 'l',
          font: tokens.typography.headingFont,
          color: colors.text,
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      const dataPoints = content?.dataPoints || []
      const chartH = 500
      const chartY = 90
      const barCount = Math.max(dataPoints.length, 1)
      const barW = Math.min(80, (SLIDE_W - spacing.slidePadding * 2 - barCount * 20) / barCount)
      const maxVal = Math.max(...dataPoints.map((d: any) => parseFloat(d.value) || 1), 1)
      dataPoints.forEach((dp: any, i: number) => {
        const barH = (parseFloat(dp.value) / maxVal) * (chartH - 60)
        const bx = spacing.slidePadding + i * (barW + 20)
        shapes.push({
          type: 'geo',
          id: `bar-${i}`,
          x: bx,
          y: chartY + (chartH - barH),
          w: barW,
          h: barH,
          props: {
            geo: 'rectangle',
            fill: tokens.colors.primary,
            color: 'transparent',
            w: barW,
            h: barH,
          },
          semanticType: 'chart',
        })
        shapes.push({
          type: 'text',
          id: `bar-label-${i}`,
          x: bx,
          y: chartY + chartH + 10,
          w: barW,
          h: 30,
          props: {
            text: dp.label,
            size: 's',
            font: tokens.typography.bodyFont,
            color: colors.text,
            align: 'center',
            w: barW,
          },
          semanticType: 'body',
        })
      })
      break
    }
    case 'SECTION_DIVIDER': {
      shapes.push({
        type: 'text',
        id: 'section-title',
        x: spacing.slidePadding,
        y: SLIDE_H / 2 - 60,
        w: SLIDE_W - spacing.slidePadding * 2,
        h: 80,
        props: {
          text: title,
          size: 'xl',
          font: tokens.typography.headingFont,
          color: colors.text,
          align: 'center',
          bold: true,
          w: SLIDE_W - spacing.slidePadding * 2,
        },
        semanticType: 'title',
      })
      if (content?.subtitle) {
        shapes.push({
          type: 'text',
          id: 'section-subtitle',
          x: spacing.slidePadding,
          y: SLIDE_H / 2 + 40,
          w: SLIDE_W - spacing.slidePadding * 2,
          h: 40,
          props: {
            text: content.subtitle,
            size: 'm',
            font: tokens.typography.bodyFont,
            color: colors.text,
            align: 'center',
            w: SLIDE_W - spacing.slidePadding * 2,
          },
          semanticType: 'body',
        })
      }
      break
    }
  }

  return { width: SLIDE_W, height: SLIDE_H, shapes }
}
