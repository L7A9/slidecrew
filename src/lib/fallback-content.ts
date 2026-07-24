import type { SlideContent, SlideStructure } from '../agents/types'

const PITCH_POINTS: Record<string, string[]> = {
  'Hook': ['Industry problem affects millions', 'Current solutions are inadequate', 'Market gap waiting to be filled'],
  'Problem': ['Pain point customers face daily', 'Existing alternatives fall short', 'Cost of inaction is growing'],
  'Solution': ['Our approach is fundamentally different', 'Key innovation in core technology', 'Proven results in early testing'],
  'Market': ['Total addressable market is significant', 'Growing at double-digit CAGR', 'Clear target segment identified'],
  'Product': ['Core features deliver real value', 'User experience designed for scale', 'Roadmap expands into adjacent spaces'],
  'Traction': ['Early customers validate demand', 'Key metrics show strong growth', 'Strategic partnerships in place'],
  'Team': ['Founders bring deep expertise', 'Advisors from industry leaders', 'Team culture drives execution'],
  'Ask': ['Funding will accelerate growth', 'Use of funds is clearly defined', 'Join us in building the future'],
}

const EDUCATIONAL_POINTS: Record<string, string[]> = {
  'Learning Objective': ['By the end you will understand', 'Core concept we will explore', 'Real-world relevance of this topic'],
  'Concept': ['Definition and core principles', 'How it works at a fundamental level', 'Key terminology to understand'],
  'Example': ['Real-world case study', 'Step-by-step walkthrough', 'Common patterns and variations'],
  'Application': ['How to apply in practice', 'Best practices to follow', 'Common pitfalls to avoid'],
  'Summary': ['Key takeaways to remember', 'Next steps for further learning', 'Resources for deeper dive'],
}

const STATUS_POINTS: Record<string, string[]> = {
  'Agenda': ['Strategic priorities this quarter', 'Key initiatives in progress', 'Success metrics being tracked'],
  'Wins': ['Major milestone achieved', 'Team delivered ahead of schedule', 'Customer satisfaction improved'],
  'Blockers': ['Resource constraints identified', 'Dependencies on external teams', 'Risk mitigation plan in place'],
  'Metrics': ['Revenue growth on track', 'User engagement trending positive', 'Operational efficiency improved'],
  'Next Steps': ['Actions for next period', 'Owners and deadlines assigned', 'Success criteria defined'],
}

const STORY_POINTS: Record<string, string[]> = {
  'Setup': ['The world as it was', 'Characters and their motivations', 'The status quo before change'],
  'Inciting Incident': ['The catalyst for change', 'New opportunity or threat emerges', 'The call to action'],
  'Rising Action': ['Obstacles and challenges faced', 'Key decisions along the way', 'Building momentum'],
  'Climax': ['The defining moment', 'Critical decision or discovery', 'Everything comes to a head'],
  'Resolution': ['How the story concludes', 'Lessons learned', 'New beginning or call to action'],
}

const LAYOUT_CONTENT: Record<string, (title: string) => SlideContent> = {
  TITLE: (title) => ({
    title,
    body: 'A compelling presentation about an important topic',
    speakerNotes: `Welcome everyone. Today we are covering ${title}.`,
  }),
  QUOTE: (title) => ({
    title,
    quote: 'The best way to predict the future is to create it.',
    attribution: 'Peter Drucker',
    speakerNotes: `Use this quote to set the tone for ${title}.`,
  }),
  DATA: (title) => ({
    title,
    dataPoints: [
      { label: 'Q1', value: '100' },
      { label: 'Q2', value: '250' },
      { label: 'Q3', value: '400' },
      { label: 'Q4', value: '650' },
    ],
    speakerNotes: `Walk through the data for ${title}.`,
  }),
  SECTION_DIVIDER: (title) => ({
    title,
    body: '',
    speakerNotes: `Transition to the next section: ${title}.`,
  }),
  IMAGE_FOCUS: (title) => ({
    title,
    caption: 'Visual representation of key concept',
    speakerNotes: `Describe the visual for ${title}.`,
  }),
  TWO_COLUMN: (title) => ({
    title,
    body: '',
    speakerNotes: `Present both sides of ${title}.`,
  }),
  TITLE_CONTENT: (title) => ({
    title,
    body: '',
    speakerNotes: `Cover the key points of ${title}.`,
  }),
}

export function generateFallbackContent(structure: SlideStructure): SlideContent {
  const base = LAYOUT_CONTENT[structure.layout] || LAYOUT_CONTENT.TITLE_CONTENT
  const result = base(structure.title)

  const allArcPoints = { ...PITCH_POINTS, ...EDUCATIONAL_POINTS, ...STATUS_POINTS, ...STORY_POINTS }
  const roleKey = Object.keys(allArcPoints).find(
    (k) => structure.narrativeRole.toLowerCase().includes(k.toLowerCase()) || structure.title.toLowerCase().includes(k.toLowerCase()),
  )
  const points = roleKey ? allArcPoints[roleKey] : [
    `Key information about ${structure.title}`,
    `Supporting evidence and context`,
    `Actionable insights and next steps`,
  ]

  if (structure.layout === 'TITLE') {
    result.body = structure.title
  } else if (structure.layout === 'TWO_COLUMN') {
    const mid = Math.ceil(points.length / 2)
    ;(result as any).leftBullets = points.slice(0, mid)
    ;(result as any).rightBullets = points.slice(mid)
    result.bullets = points.slice(0, Math.min(4, points.length))
  } else {
    result.bullets = points.slice(0, Math.min(4, points.length))
  }

  result.speakerNotes = `Cover: ${structure.title}. This is part of the "${structure.narrativeRole}" narrative arc.`

  return result
}
