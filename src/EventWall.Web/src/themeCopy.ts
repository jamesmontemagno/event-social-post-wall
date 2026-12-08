import type { EventTheme } from './skin'

const copy = {
  dotnetconf: {
    wallLabel: 'COMMUNITY WALL',
    heroEyebrow: 'LIVE CONVERSATION',
    heroLead: 'The room is',
    heroEmphasis: 'yours.',
    heroDescription: 'Approved questions and moments from {eventName}.',
    adminLabel: 'PRIVATE CONTROL ROOM',
  },
  copilotday: {
    wallLabel: 'LIVE EVENT WALL',
    heroEyebrow: 'GITHUB COPILOT DAY',
    heroLead: 'Turn ideas into',
    heroEmphasis: 'reality.',
    heroDescription: 'Approved questions and moments from GitHub Copilot Day.',
    adminLabel: 'EVENT OPERATIONS',
  },
} satisfies Record<EventTheme, {
  wallLabel: string
  heroEyebrow: string
  heroLead: string
  heroEmphasis: string
  heroDescription: string
  adminLabel: string
}>

export function getThemeCopy(theme?: string) {
  return copy[theme === 'copilotday' ? 'copilotday' : 'dotnetconf']
}
