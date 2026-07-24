import { Agent } from './Agent'
import { createMasterLayout } from '../lib/slide-masters'
import type { SlideData, DesignTokens, TldrawShapeMeta } from './types'

export interface TldrawShape {
  id: string
  type: string
  x: number
  y: number
  props: Record<string, any>
  meta: TldrawShapeMeta
  parentId?: string
}

export interface TldrawFrame {
  id: string
  type: 'frame'
  x: number
  y: number
  props: {
    w: number
    h: number
    name: string
  }
  meta: {
    slideIndex: number
    speakerNotes: string
    layoutType: string
    narrativeRole: string
  }
  children: TldrawShape[]
}

const FRAME_W = 1600
const FRAME_H = 900
const FRAME_GAP = 200

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

export class TldrawAgent extends Agent {
  constructor() {
    super({
      name: 'TldrawAgent',
      role: 'Canvas Engineer',
      goal: 'Convert finalized content into tldraw document store patches',
      backstory: 'Expert at translating presentation designs into precise canvas shapes',
    })
  }

  async run(input: {
    slides: SlideData[]
    tokens: DesignTokens
  }): Promise<TldrawFrame[]> {
    this.addThought(`Building ${input.slides.length} slide frames on canvas...`)

    const frames: TldrawFrame[] = []

    for (let i = 0; i < input.slides.length; i++) {
      const slide = input.slides[i]
      const layout = createMasterLayout(
        slide.layout || slide.structure.layout,
        input.tokens,
        slide.content.title || slide.structure.title,
        slide.content,
      )

      const frameId = generateId(`frame-${i}`)
      const x = i * (FRAME_W + FRAME_GAP)
      const y = 0

      const children: TldrawShape[] = layout.shapes.map((s) => ({
        id: generateId(`shape-${i}-${s.id}`),
        type: s.type,
        x: s.x,
        y: s.y,
        props: s.props,
        meta: {
          semanticType: s.semanticType as any,
          slideIndex: i,
          editable: true,
        },
        parentId: frameId,
      }))

      const frame: TldrawFrame = {
        id: frameId,
        type: 'frame',
        x,
        y,
        props: {
          w: FRAME_W,
          h: FRAME_H,
          name: slide.content.title || slide.structure.title,
        },
        meta: {
          slideIndex: i,
          speakerNotes: slide.content.speakerNotes || '',
          layoutType: slide.layout || slide.structure.layout,
          narrativeRole: slide.structure.narrativeRole,
        },
        children,
      }

      frames.push(frame)
      this.addThought(`Slide ${i + 1} "${frame.props.name}" built with ${children.length} shapes`)
    }

    return frames
  }

  buildTldrawSnapshot(frames: TldrawFrame[]): any {
    const store: Record<string, any> = {}
    const bindings: Record<string, any> = {}

    for (const frame of frames) {
      store[frame.id] = {
        id: frame.id,
        typeName: 'shape',
        type: 'frame',
        x: frame.x,
        y: frame.y,
        rotation: 0,
        index: 'a1',
        parentId: 'page:page',
        isLocked: false,
        opacity: 1,
        meta: frame.meta,
        props: frame.props,
      }

      for (const child of frame.children) {
        store[child.id] = {
          id: child.id,
          typeName: 'shape',
          type: child.type,
          x: child.x,
          y: child.y,
          rotation: 0,
          index: 'a1',
          parentId: child.parentId || frame.id,
          isLocked: false,
          opacity: 1,
          meta: child.meta,
          props: child.props,
        }
      }
    }

    store['page:page'] = {
      id: 'page:page',
      typeName: 'page',
      name: 'Presentation',
      index: 'a1',
      meta: {},
    }

    return {
      store,
      schema: {
        schemaVersion: 1,
        storeVersion: 4,
        recordVersions: {
          shape: { version: 4, subTypeVersions: { frame: 1, geo: 1, text: 1, image: 1, line: 1, group: 1, embed: 1 } },
          page: { version: 1 },
          instance: { version: 1 },
          instance_page_state: { version: 1 },
        },
      },
    }
  }
}
