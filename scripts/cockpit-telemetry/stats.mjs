// Gather real GitHub stats for Ouissal Jouhari's Glass-Cockpit Telemetry.
// Zero fabricated metrics: all readings come directly from GitHub GraphQL + public events APIs.

const QUERY = `query($login: String!) {
  user(login: $login) {
    login name createdAt
    followers { totalCount }
    following { totalCount }
    pullRequests { totalCount }
    issues { totalCount }
    repositories(ownerAffiliations: OWNER, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      totalCount
      nodes {
        name isFork isArchived isPrivate stargazerCount forkCount pushedAt
        primaryLanguage { name color }
        languages(first: 12) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      totalCommitContributions totalPullRequestContributions totalIssueContributions
      totalPullRequestReviewContributions restrictedContributionsCount
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`;

const headers = (token) => ({
  Authorization: `bearer ${token}`,
  "User-Agent": "ouissal-cockpit-telemetry",
});

async function graphql(user, token) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers(token), "Content-Type": "application/json" },
    body: JSON.stringify({ query: QUERY, variables: { login: user } }),
  });
  if (!res.ok) throw new Error(`GraphQL request failed: ${res.status} ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(`GraphQL error: ${json.errors.map((e) => e.message).join("; ")}`);
  return json.data.user;
}

async function events(user, token) {
  const res = await fetch(`https://api.github.com/users/${user}/events/public?per_page=100`, {
    headers: headers(token),
  });
  if (!res.ok) return [];
  return res.json();
}

function computeStreaks(dayCounts) {
  let best = 0;
  let run = 0;
  for (const count of dayCounts) {
    if (count > 0) {
      run++;
      if (run > best) best = run;
    } else {
      run = 0;
    }
  }
  let current = 0;
  for (let i = dayCounts.length - 1; i >= 0; i--) {
    if (dayCounts[i] > 0) current++;
    else if (i === dayCounts.length - 1) continue; // today may still be in progress
    else break;
  }
  return { current, best };
}

export async function getStats(user, token, { timeZone = "Africa/Casablanca", displayName = "" } = {}) {
  if (!token) throw new Error("A GITHUB_TOKEN is required to read profile stats");
  const [u, evs] = await Promise.all([graphql(user, token), events(user, token)]);
  const own = u.repositories.nodes.filter((r) => !r.isFork);

  // Aggregate real language bytes across all accessible non-fork repositories
  const langs = {};
  for (const r of own) {
    for (const e of r.languages.edges) {
      const l = (langs[e.node.name] ||= { name: e.node.name, color: e.node.color, size: 0 });
      l.size += e.size;
    }
  }
  const totalBytes = Object.values(langs).reduce((s, l) => s + l.size, 0) || 1;
  const languages = Object.values(langs)
    .sort((a, b) => b.size - a.size)
    .map((l) => ({ ...l, pct: l.size / totalBytes }));

  const days = u.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
  const dayCounts = days.map((d) => d.contributionCount);
  const streaks = computeStreaks(dayCounts);
  const c = u.contributionsCollection;

  // Prefer public repositories for radar waypoint labels so private repo names stay clean,
  // falling back to all non-fork repos if needed.
  const publicOwn = own.filter((r) => !r.isPrivate);
  const waypointSource = publicOwn.length >= 4 ? publicOwn : own;

  // Hour-of-day activity histogram and recent ATC event log from public events
  const hours = Array(24).fill(0);
  const hourOf = new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone });
  for (const e of evs) hours[+hourOf.format(new Date(e.created_at)) % 24]++;
  const log = [...evs]
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .slice(0, 7)
    .map((e) => ({
      at: e.created_at,
      type: e.type.replace(/Event$/, ""),
      repo: e.repo.name,
      detail:
        e.type === "PushEvent"
          ? `${e.payload.size ?? e.payload.commits?.length ?? 1} commit(s)`
          : e.payload.action || e.payload.ref_type || "",
    }));

  return {
    login: u.login,
    name: displayName || u.name || u.login,
    createdAt: u.createdAt,
    followers: u.followers.totalCount,
    following: u.following.totalCount,
    pullRequests: u.pullRequests.totalCount,
    issues: u.issues.totalCount,
    repoCount: u.repositories.totalCount,
    stars: own.reduce((s, r) => s + r.stargazerCount, 0),
    forks: own.reduce((s, r) => s + r.forkCount, 0),
    repos: waypointSource.slice(0, 10).map((r) => ({
      name: r.name,
      stars: r.stargazerCount,
      pushedAt: r.pushedAt,
      lang: r.primaryLanguage?.name,
    })),
    languages,
    contributions: c.contributionCalendar.totalContributions,
    commits: c.totalCommitContributions + (c.restrictedContributionsCount || 0),
    prs: c.totalPullRequestContributions,
    issuesOpened: c.totalIssueContributions,
    reviews: c.totalPullRequestReviewContributions,
    streaks,
    days: dayCounts,
    hours,
    log,
    timeZone,
    generatedAt: new Date().toISOString(),
  };
}
