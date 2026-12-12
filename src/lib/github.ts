import { computeRating } from './score'
import type { GHEvent, GitHubUser, Org, Rating, Repo, Suggest } from './types'

const API = 'https://api.github.com'

async function gh<T>(path: string): Promise<T> {
  const res = await fetch(API + path, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!res.ok) {
    if (res.status === 404) throw new Error('No GitHub user with that name.')
    if (res.status === 403 || res.status === 429) {
      const remaining = res.headers.get('x-ratelimit-remaining')
      throw new Error(
        remaining === '0'
          ? 'GitHub rate limit reached. Please wait a few minutes and try again.'
          : 'GitHub blocked the request for a moment. Please try again.',
      )
    }
    throw new Error(`GitHub answered with error ${res.status}.`)
  }
  return (await res.json()) as T
}

const settled = <T>(r: PromiseSettledResult<T>, fallback: T): T =>
  r.status === 'fulfilled' ? r.value : fallback

export async function fetchRating(username: string): Promise<{ rating: Rating; user: GitHubUser }> {
  const user = await gh<GitHubUser>(`/users/${encodeURIComponent(username)}`)

  const since = new Date(Date.now() - 95 * 86_400_000).toISOString().slice(0, 10)
  const [reposRes, eventsRes, starredRes, orgsRes, commitsRes] = await Promise.allSettled([
    gh<Repo[]>(`/users/${encodeURIComponent(user.login)}/repos?per_page=100&sort=updated&type=owner`),
    gh<GHEvent[]>(`/users/${encodeURIComponent(user.login)}/events/public?per_page=100`),
    gh<unknown[]>(`/users/${encodeURIComponent(user.login)}/starred?per_page=100`),
    gh<Org[]>(`/users/${encodeURIComponent(user.login)}/orgs?per_page=100`),
    gh<{ total_count: number }>(
      `/search/commits?q=${encodeURIComponent(`author:${user.login} author-date:>${since}`)}&per_page=1`,
    ),
  ])

  const repos = settled(reposRes, [] as Repo[])
  const events = settled(eventsRes, [] as GHEvent[])
  const starred = settled(starredRes, [] as unknown[])
  const orgs = settled(orgsRes, [] as Org[])
  const recentCommits = commitsRes.status === 'fulfilled' ? commitsRes.value.total_count : -1

  const rating = computeRating(user, repos, events, starred.length, orgs, recentCommits)
  return { rating, user }
}

const SEED = [
  'torvalds', 'gaearon', 'sindresorhus', 'yyx990803', 'tj', 'addyosmani', 'kentcdodds',
  'mdo', 'jessfraz', 'brendaneich', 'bradtraversy', 'ThePrimeagen', 'codecrafters-io',
  'vercel', 'microsoft', 'facebook', 'tailwindlabs', 'supabase', 'oven-sh', 'denoland',
  'antfu', 'shadcn', 'rauchg', 'leerob', 'cassidoo', 'karpathy', 'Andrej', 'jaredpalmer',
  'wesbos', 'sarah drasner', 'sarah_edo', 'mjackson', 'ryanflorence', 'stolinski',
  'tannerlinsley', 'cpojer', 'bholmesdev', 'withastro', 'nuxt', 'vuejs', 'angular',
  'kubernetes', 'rust-lang', 'golang', 'python', 'nodejs', 'electron', 'home-assistant',
]

export function localSuggestions(query: string, limit = 6): Suggest[] {
  const q = query.trim().toLowerCase()
  if (!q) return []
  const matches = SEED.filter((name) => name.replace(/[_\s]/g, '').includes(q.replace(/[_\s]/g, '')))
  return matches.slice(0, limit).map((login) => ({
    login,
    avatar_url: `https://github.com/${login}.png?size=80`,
  }))
}

export async function fetchSuggestions(query: string): Promise<Suggest[]> {
  const q = query.trim()
  if (!q) return []
  const res = await fetch(
    `${API}/search/users?q=${encodeURIComponent(`${q} in:login`)}&per_page=8`,
    { headers: { Accept: 'application/vnd.github+json' } },
  )
  if (!res.ok) throw new Error('suggestions unavailable')
  const data = (await res.json()) as { items?: Suggest[] }
  return (data.items ?? []).map((u) => ({ login: u.login, avatar_url: u.avatar_url }))
}

export function normalizeUsername(raw: string) {
  return raw
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .replace(/\/.*$/, '')
    .trim()
}
