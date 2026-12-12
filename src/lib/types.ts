export type CategoryKey =
  | 'personalization'
  | 'activity'
  | 'reactivity'
  | 'quality'
  | 'diversity'
  | 'effectiveness'

export type Metric = {
  label: string
  display: string
  value: number // 0..1
}

export type CategoryResult = {
  key: CategoryKey
  score: number
  verdict: string
  metrics: Metric[]
}

export type RatingStats = {
  repos: number
  stars: number
  forks: number
  followers: number
  commits: number
  commitsLabel: 'Commits' | 'Pushes'
  languages: number
  orgs: number
  contributions: number
}

export type Rating = {
  overall: number
  categories: CategoryResult[]
  stats: RatingStats
}

export type GitHubUser = {
  login: string
  name: string | null
  avatar_url: string
  html_url: string
  bio: string | null
  company: string | null
  blog: string | null
  location: string | null
  twitter_username: string | null
  public_repos: number
  public_gists: number
  followers: number
  following: number
  created_at: string
  hireable: boolean | null
}

export type Repo = {
  name: string
  html_url: string
  description: string | null
  fork: boolean
  stargazers_count: number
  forks_count: number
  language: string | null
  topics?: string[]
  license: { key: string } | null
  homepage: string | null
  pushed_at: string | null
  archived: boolean
}

export type GHEvent = {
  type: string
  created_at: string
  repo?: { name: string } | null
  payload?: { size?: number; commits?: unknown[] }
}

export type Org = {
  login: string
}

export type Suggest = {
  login: string
  avatar_url: string
}

export const CATEGORY_ORDER: CategoryKey[] = [
  'personalization',
  'activity',
  'reactivity',
  'quality',
  'diversity',
  'effectiveness',
]

export const CATEGORY_META: Record<
  CategoryKey,
  { name: string; tagline: string; emoji: string; from: string; to: string; accent: string; soft: string }
> = {
  personalization: {
    name: 'Personalization',
    tagline: 'How well the profile tells their story',
    emoji: '🎨',
    from: '#ffc38a',
    to: '#f2845c',
    accent: '#f2845c',
    soft: 'rgba(242,132,92,0.16)',
  },
  activity: {
    name: 'Activity',
    tagline: 'Commits, events and daily momentum',
    emoji: '⚡',
    from: '#7ce7c0',
    to: '#27b98a',
    accent: '#27b98a',
    soft: 'rgba(39,185,138,0.16)',
  },
  reactivity: {
    name: 'Reactivity',
    tagline: 'Stars given and work with other repos',
    emoji: '💬',
    from: '#8fc7ff',
    to: '#3f84f6',
    accent: '#3f84f6',
    soft: 'rgba(63,132,246,0.16)',
  },
  quality: {
    name: 'Quality',
    tagline: 'The strength and polish of the projects',
    emoji: '💎',
    from: '#c9a6ff',
    to: '#8b5cf6',
    accent: '#8b5cf6',
    soft: 'rgba(139,92,246,0.16)',
  },
  diversity: {
    name: 'Diversity',
    tagline: 'Languages, topics and project range',
    emoji: '🌈',
    from: '#ffe08a',
    to: '#f0b429',
    accent: '#e0a11b',
    soft: 'rgba(240,180,41,0.18)',
  },
  effectiveness: {
    name: 'Effectiveness',
    tagline: 'Reach and reuse of the work they ship',
    emoji: '🚀',
    from: '#ffa5bd',
    to: '#ef4f7c',
    accent: '#ef4f7c',
    soft: 'rgba(239,79,124,0.16)',
  },
}

export const NUM = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })
export const fmt = (n: number) => NUM.format(Math.round(n))
