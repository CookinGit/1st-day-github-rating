import {
  CATEGORY_ORDER,
  fmt,
  type CategoryKey,
  type CategoryResult,
  type GHEvent,
  type GitHubUser,
  type Metric,
  type Org,
  type Rating,
  type Repo,
} from './types'

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : 0))

/** Log ramp: 0 at 0, 1 at `full`. Keeps big accounts from pinning every bar. */
const ramp = (v: number, full: number) => clamp(Math.log10(1 + Math.max(0, v)) / Math.log10(1 + full))

const DAY = 86_400_000
const daysSince = (iso?: string | null) => (iso ? (Date.now() - new Date(iso).getTime()) / DAY : Infinity)

const pct = (v: number) => `${Math.round(clamp(v) * 100)}%`

function scoreOf(metrics: Metric[]) {
  const avg = metrics.reduce((sum, m) => sum + clamp(m.value), 0) / metrics.length
  return Math.round(avg * 1000) / 100
}

function verdictFor(key: CategoryKey, score: number) {
  const tiers: Record<CategoryKey, [string, string, string, string]> = {
    personalization: ['Blank profile', 'Basic presence', 'Well told story', 'Magnetic profile'],
    activity: ['Dormant', 'Warming up', 'Shipping often', 'Relentless builder'],
    reactivity: ['Isolated', 'Some signal', 'Well connected', 'Community pillar'],
    quality: ['Rough drafts', 'Solid work', 'Crafted repos', 'Portfolio grade'],
    diversity: ['Single track', 'Narrow range', 'Mixed toolbox', 'True polyglot'],
    effectiveness: ['Low reach', 'Some traction', 'Widely used', 'High impact'],
  }
  const t = tiers[key]
  if (score >= 8.5) return t[3]
  if (score >= 6.5) return t[2]
  if (score >= 4) return t[1]
  return t[0]
}

export function overallVerdict(score: number) {
  if (score >= 9) return 'Legendary account'
  if (score >= 8) return 'Elite builder'
  if (score >= 6.5) return 'Strong presence'
  if (score >= 5) return 'Solid contributor'
  if (score >= 3.5) return 'Getting started'
  return 'Quiet account'
}

export function computeRating(
  user: GitHubUser,
  repos: Repo[],
  events: GHEvent[],
  starredCount: number,
  orgs: Org[],
  recentCommits: number,
): Rating {
  const sample = repos.slice(0, 100)
  const original = sample.filter((r) => !r.fork)
  const recentEvents = events.filter((e) => daysSince(e.created_at) <= 95)
  const pushes = recentEvents.filter((e) => e.type === 'PushEvent').length
  const commitsKnown = recentCommits >= 0
  const commits = commitsKnown ? recentCommits : pushes

  const totalStars = sample.reduce((s, r) => s + r.stargazers_count, 0)
  const totalForks = sample.reduce((s, r) => s + r.forks_count, 0)
  const topStars = sample.reduce((s, r) => Math.max(s, r.stargazers_count), 0)
  const avgStars = original.length ? totalStars / original.length : 0
  const activeRepos = sample.filter((r) => daysSince(r.pushed_at) < 120).length
  const described = sample.filter((r) => (r.description ?? '').trim().length > 8).length
  const languages = [...new Set(original.map((r) => r.language).filter(Boolean))] as string[]
  const topics = [...new Set(original.flatMap((r) => r.topics ?? []))]
  const ageYears = (Date.now() - new Date(user.created_at).getTime()) / (365.25 * DAY)
  const owned = new Set(sample.map((r) => r.name.toLowerCase()))
  const outside = recentEvents.filter((e) => {
    const name = e.repo?.name?.split('/')[1]?.toLowerCase()
    return (
      name &&
      !owned.has(name) &&
      ['PullRequestEvent', 'PullRequestReviewEvent', 'IssuesEvent', 'IssueCommentEvent', 'ForkEvent'].includes(e.type)
    )
  }).length
  const replies = recentEvents.filter((e) => e.type === 'IssueCommentEvent' || e.type === 'PullRequestReviewEvent').length
  const blog = (user.blog ?? '').trim()
  const bio = (user.bio ?? '').trim()
  const identity = [user.name, user.location, user.company].filter((v) => (v ?? '').trim().length > 0).length
  const links = [blog, user.twitter_username].filter((v) => (v ?? '').trim().length > 0).length
  const clonesProxy = totalForks

  const metrics: Record<CategoryKey, Metric[]> = {
    personalization: [
      { label: 'Bio story', display: bio ? `${bio.length} chars` : 'Empty', value: ramp(bio.length, 150) },
      { label: 'Identity fields', display: `${identity} of 3`, value: identity / 3 },
      { label: 'Links to the world', display: `${links} of 2`, value: links / 2 },
      {
        label: 'Profile extras',
        display: `${user.public_gists} gists`,
        value: (user.hireable ? 0.7 : 0.35) * 0.5 + ramp(user.public_gists, 8) * 0.5,
      },
    ],
    activity: [
      {
        label: commitsKnown ? 'Commits · last 95 days' : 'Push events · last 95 days',
        display: fmt(commits),
        value: commitsKnown ? ramp(commits, 1000) : ramp(pushes, 40),
      },
      { label: 'Public events', display: fmt(recentEvents.length), value: ramp(recentEvents.length, 100) },
      {
        label: 'Repos touched recently',
        display: `${activeRepos} of ${Math.min(user.public_repos, sample.length)}`,
        value: sample.length ? clamp(activeRepos / Math.max(3, Math.min(user.public_repos, sample.length))) : 0,
      },
      { label: 'Account age', display: `${ageYears.toFixed(1)} yrs`, value: ramp(ageYears, 8) },
    ],
    reactivity: [
      { label: 'Followers', display: fmt(user.followers), value: ramp(user.followers, 1500) },
      { label: 'Repos starred', display: fmt(starredCount), value: ramp(starredCount, 150) },
      { label: 'Work in other repos', display: fmt(outside), value: ramp(outside, 50) },
      { label: 'Replies & reviews', display: fmt(replies), value: ramp(replies, 25) },
    ],
    quality: [
      { label: 'Best project stars', display: fmt(topStars), value: ramp(topStars, 3000) },
      { label: 'Average stars per repo', display: fmt(avgStars), value: ramp(avgStars, 180) },
      {
        label: 'Described repos',
        display: `${described}/${sample.length || 0}`,
        value: sample.length ? described / sample.length : 0,
      },
      {
        label: 'Original work',
        display: `${original.length} of ${Math.min(user.public_repos, sample.length)}`,
        value: original.length / Math.max(1, Math.min(user.public_repos, sample.length)),
      },
    ],
    diversity: [
      { label: 'Languages', display: fmt(languages.length), value: ramp(languages.length, 10) },
      { label: 'Topics explored', display: fmt(topics.length), value: ramp(topics.length, 25) },
      { label: 'Public repos', display: fmt(user.public_repos), value: ramp(user.public_repos, 60) },
      { label: 'Organizations', display: fmt(orgs.length), value: ramp(orgs.length, 5) },
    ],
    effectiveness: [
      { label: 'Stars collected', display: fmt(totalStars), value: ramp(totalStars, 4000) },
      { label: 'Forks (clone proxy)', display: fmt(clonesProxy), value: ramp(clonesProxy, 800) },
      {
        label: 'Save rate · forks per star',
        display: totalStars ? `${(totalForks / totalStars).toFixed(2)}×` : '—',
        value: totalStars ? clamp((totalForks / totalStars) * 5) : 0,
      },
      { label: 'Stars per project', display: fmt(avgStars), value: ramp(avgStars, 200) },
    ],
  }

  const categories: CategoryResult[] = CATEGORY_ORDER.map((key) => {
    const score = scoreOf(metrics[key])
    return { key, score, verdict: verdictFor(key, score), metrics: metrics[key] }
  })

  const weights: Record<CategoryKey, number> = {
    personalization: 0.1,
    activity: 0.2,
    reactivity: 0.14,
    quality: 0.2,
    diversity: 0.12,
    effectiveness: 0.24,
  }
  const overall =
    Math.round(categories.reduce((sum, c) => sum + c.score * weights[c.key], 0) * 10) / 10

  return {
    overall,
    categories,
    stats: {
      repos: user.public_repos,
      stars: totalStars,
      forks: totalForks,
      followers: user.followers,
      commits,
      commitsLabel: commitsKnown ? 'Commits' : 'Pushes',
      languages: languages.length,
      orgs: orgs.length,
      contributions: outside,
    },
  }
}

export const pctLabel = pct
