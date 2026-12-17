export type HomeCardType = 'welcome' | 'features' | 'quick-links' | 'text'

export interface HomeCard {
  i: string
  type: HomeCardType
  x: number
  y: number
  w: number
  h: number
  text?: string
}

export const DEFAULT_HOME_CARDS: HomeCard[] = [
  { i: 'welcome', type: 'welcome', x: 0, y: 0, w: 12, h: 3 },
  { i: 'features', type: 'features', x: 0, y: 3, w: 12, h: 6 },
  { i: 'quick-links', type: 'quick-links', x: 0, y: 9, w: 12, h: 3 },
]
