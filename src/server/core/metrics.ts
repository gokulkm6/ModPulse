import type {
  HealthData, VelocityPoint, AlertItem, AlertType,
  ModStat, FlairCount, ToxicityData, LatencyData,
  AISuggestion, ActionQueueItem, ShiftNote, WatchlistEntry,
} from '../../shared/api';

// ─── Seeded deterministic random ──────────────────────────────────────────
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ─── Constants ─────────────────────────────────────────────────────────────
const FLAIR_COLORS = ['#22d3a5','#6366f1','#f59e0b','#ef4444','#8b5cf6','#06b6d4','#10b981'];
const FLAIR_NAMES = ['Discussion','News','Question','Meme','OC','Meta','Off-Topic','No Flair'];
const MOD_NAMES = ['u/AutoModerator','u/ThunderMod','u/QuantumKeeper','u/SilentWarden','u/NightWatch'];

const ALERT_TEMPLATES: { type: AlertType; message: string; severity: 'info' | 'warning' | 'critical' }[] = [
  { type: 'spike_detected', message: 'Way more posts than usual — 3x the normal rate in the last 30 minutes. Check if something went viral or if there\'s a coordinated post flood.', severity: 'critical' },
  { type: 'latency_warning', message: 'Your team is taking much longer than usual to respond — average is now 47 minutes. Some posts may be slipping through.', severity: 'warning' },
  { type: 'unusual_removal_rate', message: 'Only 12% of reported posts got removed this hour. Rule enforcement may have a gap — worth checking the queue.', severity: 'warning' },
  { type: 'first_time_flood', message: '14 brand-new accounts posted this hour (normally 3). This could be ban evasion or a coordinated attack.', severity: 'warning' },
  { type: 'toxicity_surge', message: 'Reports are up sharply — 1 in 3 new posts got flagged. Your community is under pressure right now.', severity: 'critical' },
  { type: 'off_flair_surge', message: '23 posts are missing their required label in the last 2 hours. Auto-mod may need a tune-up.', severity: 'info' },
  { type: 'spike_detected', message: 'Posting activity is 2x above normal and has been for 45 minutes. Could be a viral thread or outside traffic.', severity: 'warning' },
  { type: 'toxicity_surge', message: '8 posts from the same thread all got reported in a pattern — looks like a coordinated pile-on. Consider locking the thread.', severity: 'critical' },
];

// ─── AI Suggestion Engine ──────────────────────────────────────────────────
const AI_SUGGESTIONS_BY_CATEGORY: Record<string, { reason: string; note: string }[]> = {
  spam: [
    { reason: 'Rule 3: No spam or self-promotion', note: 'Account is 2 days old with 14 posts in 30 min — automated spam pattern. Consider 7-day ban.' },
    { reason: 'Rule 3: Spam / Repetitive content', note: 'Near-identical post submitted 6 times from different accounts today. Recommend temp-ban + report to Reddit admins.' },
  ],
  brigading: [
    { reason: 'Rule 8: No coordinated inauthentic behavior', note: 'Post received 28 reports within 5 minutes of submission — pattern matches cross-sub brigade. Recommend locking thread.' },
    { reason: 'Rule 8: Brigading / Vote manipulation', note: 'Traffic spike correlates with r/antagonist_sub activity. Lock thread and document incident for admin report.' },
  ],
  harassment: [
    { reason: 'Rule 1: Be respectful — harassment', note: 'User has 3 prior harassment warnings this month. Recommend permanent ban per escalation policy.' },
    { reason: 'Rule 1: Personal attacks / Harassment', note: 'Comment chain targeting specific user over 4 posts. Remove all, ban commenter, message victim.' },
  ],
  misinformation: [
    { reason: 'Rule 6: No misinformation', note: 'Post claims debunked by community wiki. Add flair "Disputed" before removal per sub policy.' },
    { reason: 'Rule 6: Health/Safety misinformation', note: 'High-severity false claim. Remove immediately, add mod note referencing fact-check source.' },
  ],
  'off-topic': [
    { reason: 'Rule 4: Stay on topic', note: 'Post unrelated to sub purpose. User is new — send welcome message with rules before banning.' },
    { reason: 'Rule 4: Off-topic content', note: 'Redirect user to r/offtopicsub which better fits this content.' },
  ],
  'rule-violation': [
    { reason: 'Rule 2: Titles must be descriptive', note: 'Clickbait title pattern. Remove and message user with title guidelines link.' },
    { reason: 'Rule 5: No low-effort content', note: 'Low-effort meme during high-traffic period. Remove to manage queue.' },
  ],
};

const POST_TITLES_BY_CATEGORY: Record<string, string[]> = {
  spam: ['Check out my channel for more!', 'I made a tool for this sub (affiliate link)', 'FREE GIVEAWAY - Read pinned comment'],
  brigading: ['Hot take: this community is toxic', 'Unpopular opinion that will trigger everyone', 'Why this sub gets it WRONG about everything'],
  harassment: ['u/SilentWarden is a terrible mod', 'This user ruined the community', 'Call out post: mod abuse'],
  'false-info': ['Scientists PROVE this common belief is false', 'The truth they don\'t want you to know', 'BREAKING: Major revelation about topic'],
  'off-topic': ['Anyone else love pizza?', 'My cat is so cute (pic)', 'Politics rant (unrelated to sub)'],
  'rule-break': ['lol', 'thoughts???', 'wow just wow'],
};

function generateAISuggestions(rand: () => number, _subredditName: string, now: number): AISuggestion[] {
  const categories: AISuggestion['category'][] = ['spam', 'brigading', 'harassment', 'misinformation', 'off-topic', 'rule-violation'];
  const count = 2 + Math.floor(rand() * 3);
  const suggestions: AISuggestion[] = [];

  for (let i = 0; i < count; i++) {
    const cat = categories[Math.floor(rand() * categories.length)] ?? 'rule-violation';
    const templates = AI_SUGGESTIONS_BY_CATEGORY[cat] ?? [];
    const template = templates[Math.floor(rand() * templates.length)];
    if (!template) continue;
    const titles = POST_TITLES_BY_CATEGORY[cat] ?? ['Untitled post'];
    const title = titles[Math.floor(rand() * titles.length)] ?? 'Untitled post';

    suggestions.push({
      postTitle: title,
      postId: `t3_${Math.random().toString(36).slice(2, 9)}`,
      removalReason: template.reason,
      modNote: template.note,
      confidence: 72 + Math.floor(rand() * 26),
      category: cat,
      reportCount: 3 + Math.floor(rand() * 28),
      suggestedAt: now - Math.floor(rand() * 1800000),
    });
  }

  return suggestions.sort((a, b) => b.reportCount - a.reportCount);
}

// ─── Action Queue Generator ────────────────────────────────────────────────
function generateActionQueue(rand: () => number, suggestions: AISuggestion[], subredditName: string, now: number): ActionQueueItem[] {
  const items: ActionQueueItem[] = [];
  const count = 4 + Math.floor(rand() * 5);

  const reasons = ['Spam', 'Harassment', 'Rule violation', 'Off-topic', 'Brigading', 'Misinformation', 'No flair'];
  const timeLabels = ['2m ago', '7m ago', '14m ago', '22m ago', '31m ago', '45m ago', '1h ago', '1.5h ago'];

  for (let i = 0; i < count; i++) {
    const reportCount = Math.floor(rand() * 35) + 1;
    const severityScore = Math.min(100, reportCount * 3 + (rand() > 0.7 ? 30 : 0));
    const severityLabel: ActionQueueItem['severityLabel'] =
      severityScore >= 75 ? 'critical' :
      severityScore >= 50 ? 'high' :
      severityScore >= 25 ? 'medium' : 'low';

    const matchedSugg = suggestions[i] ?? suggestions[0];
    const postTitle = matchedSugg?.postTitle ?? `Reported post #${i + 1}`;

    items.push({
      id: `qi-${i}-${now}`,
      postTitle,
      postUrl: `https://reddit.com/r/${subredditName}/comments/example${i}`,
      author: `u/user${Math.floor(rand() * 9999)}`,
      reportCount,
      severityScore,
      severityLabel,
      reportReason: reasons[Math.floor(rand() * reasons.length)] ?? 'Spam',
      timeAgo: timeLabels[i] ?? `${i + 1}h ago`,
      timestamp: now - i * 600000,
      aiSuggestion: matchedSugg,
    });
  }

  return items.sort((a, b) => b.severityScore - a.severityScore);
}

// ─── Shift Notes Generator ─────────────────────────────────────────────────
function generateShiftNotes(_rand: () => number, _subredditName: string, now: number): ShiftNote[] {
  const notes: ShiftNote[] = [
    {
      id: `sn-${now}-1`,
      author: 'u/ThunderMod',
      message: '3 threads to watch — brigading risk from r/rival_sub. u/spammer123 is very active right now, already removed 4 posts. Health score was 67 when I handed off.',
      timestamp: now - 3600000 * 2,
      threadsToWatch: ['Unpopular opinion thread (locked)', 'Weekly discussion thread', 'Megathread pinned post'],
      alertCount: 3,
      healthScoreAtHandoff: 67,
    },
    {
      id: `sn-${now}-2`,
      author: 'u/NightWatch',
      message: 'Quiet shift overall. AutoModerator caught most spam. One potential ban-evader to check — IP pattern matches banned u/troll99.',
      timestamp: now - 3600000 * 8,
      threadsToWatch: ['Weekly thread'],
      alertCount: 1,
      healthScoreAtHandoff: 84,
    },
  ];
  return notes;
}

// ─── Watchlist Generator ───────────────────────────────────────────────────
function generateWatchlist(_rand: () => number, now: number): WatchlistEntry[] {
  return [
    { username: 'u/spammer123', addedAt: now - 86400000 * 2, addedBy: 'u/ThunderMod', lastActivity: 'Submitted 4 posts in 30 min', lastActivityAt: now - 1800000, activityType: 'post', isActive: true },
    { username: 'u/troll99_alt', addedAt: now - 86400000 * 5, addedBy: 'u/QuantumKeeper', lastActivity: 'Commented on locked thread', lastActivityAt: now - 3600000, activityType: 'comment', isActive: true },
    { username: 'u/brigader007', addedAt: now - 86400000 * 1, addedBy: 'u/SilentWarden', lastActivity: 'No recent activity', lastActivityAt: now - 86400000, activityType: 'none', isActive: false },
  ];
}

// ─── 7-day velocity ────────────────────────────────────────────────────────
function generate7dVelocity(rand: () => number, basePostsPerHour: number): VelocityPoint[] {
  const points: VelocityPoint[] = [];
  const now = new Date();

  for (let i = 167; i >= 0; i--) {
    const hoursAgo = i;
    const dayOfWeek = new Date(now.getTime() - i * 3600000).getDay();
    const hour = new Date(now.getTime() - i * 3600000).getHours();

    // Weekend afternoon peaks, weekday evening peaks
    const dayMult = dayOfWeek === 0 || dayOfWeek === 6 ? 1.6 : 1.0;
    let hourMult = (hour >= 18 && hour <= 22) ? 1.5 : (hour >= 0 && hour <= 6) ? 0.3 : 1.0;
    // Spike window 4-6h ago
    if (i >= 4 && i <= 6) hourMult *= 2.5 + rand() * 1.5;

    const posts = Math.max(1, Math.round(basePostsPerHour * dayMult * hourMult * (0.6 + rand() * 0.8)));
    const label = i === 0 ? 'Now' : i < 24 ? `${i}h ago` : `${Math.floor(i / 24)}d ${i % 24}h ago`;
    const rollingAvg = basePostsPerHour * dayMult * hourMult;
    const isSpike = posts > rollingAvg * 2.2;

    points.push({ hour: hoursAgo, label, posts, isSpike });
  }

  return points;
}

// ─── Main data generator ───────────────────────────────────────────────────
export function generateDemoData(subredditName: string): HealthData {
  const now = Date.now();
  const rand = seededRandom(now % 10000 + (subredditName.charCodeAt(0) ?? 65));

  // 24h velocity
  const basePostsPerHour = 8 + Math.floor(rand() * 12);
  let rollingAvg = basePostsPerHour;
  const velocity24h: VelocityPoint[] = [];

  for (let i = 23; i >= 0; i--) {
    const label = i === 0 ? 'Now' : i === 1 ? '1h ago' : `${i}h ago`;
    const multiplier =
      i >= 4 && i <= 6 ? 2.5 + rand() * 1.5 :
      i >= 7 && i <= 9 ? 1.4 + rand() * 0.6 :
      (i === 0 || i === 1) ? 1.2 + rand() * 0.4 :
      0.6 + rand() * 0.8;

    const posts = Math.max(1, Math.round(basePostsPerHour * multiplier));
    rollingAvg = rollingAvg * 0.8 + posts * 0.2;
    velocity24h.push({ hour: i, label, posts, isSpike: posts > rollingAvg * 2 });
  }

  // 7-day velocity
  const velocity7d = generate7dVelocity(rand, basePostsPerHour);

  // Toxicity
  const reportedPercent = 12 + rand() * 25;
  const removedPct = 45 + rand() * 30;
  const trendDelta = rand() * 10 - 5;
  const toxicity: ToxicityData = {
    reportedPercent: Math.round(reportedPercent * 10) / 10,
    removedAfterReportPercent: Math.round(removedPct * 10) / 10,
    approvedAfterReportPercent: Math.round((100 - removedPct) * 10) / 10,
    trend: trendDelta > 2 ? 'up' : trendDelta < -2 ? 'down' : 'stable',
    trendDelta: Math.round(trendDelta * 10) / 10,
  };

  // Latency
  const avgMin = 8 + rand() * 40;
  const prevAvg = avgMin * (0.7 + rand() * 0.8);
  const latency: LatencyData = {
    avgMinutes: Math.round(avgMin),
    medianMinutes: Math.round(avgMin * 0.75),
    p95Minutes: Math.round(avgMin * 2.2),
    previousAvgMinutes: Math.round(prevAvg),
    trend: avgMin < prevAvg * 0.9 ? 'improving' : avgMin > prevAvg * 1.1 ? 'degrading' : 'stable',
  };

  // Flairs
  const flairPool = FLAIR_NAMES.slice(0, 5 + Math.floor(rand() * 3));
  let totalFlairPosts = 0;
  const rawFlairs = flairPool.map((flair, i) => {
    const count = Math.floor(5 + rand() * 40);
    totalFlairPosts += count;
    return { flair, count, color: FLAIR_COLORS[i % FLAIR_COLORS.length] ?? '#22d3a5', percentage: 0 };
  });
  const flairs: FlairCount[] = rawFlairs.map((f) => ({
    ...f,
    percentage: Math.round((f.count / totalFlairPosts) * 1000) / 10,
  }));
  const offFlairCount = Math.floor(rand() * 18);

  // Alerts
  const alertCount = 3 + Math.floor(rand() * 4);
  const alerts: AlertItem[] = [];
  const shuffled = [...ALERT_TEMPLATES].sort(() => rand() - 0.5);
  for (let i = 0; i < Math.min(alertCount, shuffled.length); i++) {
    const t = shuffled[i];
    if (!t) continue;
    alerts.push({
      id: `alert-${i}-${now}`,
      type: t.type,
      message: t.message,
      timestamp: now - Math.floor(rand() * 3600000 * 6),
      link: rand() > 0.5 ? `https://reddit.com/r/${subredditName}/new` : undefined,
      severity: t.severity,
    });
  }
  alerts.sort((a, b) => b.timestamp - a.timestamp);

  // Mod stats
  const modStats: ModStat[] = MOD_NAMES.map((username) => ({
    username,
    actions: Math.floor(10 + rand() * 90),
    avgLatencyMin: Math.round(5 + rand() * 35),
    removals: Math.floor(5 + rand() * 40),
    approvals: Math.floor(5 + rand() * 30),
  })).sort((a, b) => b.actions - a.actions);

  // AI suggestions + action queue
  const aiSuggestions = generateAISuggestions(rand, subredditName, now);
  const actionQueue = generateActionQueue(rand, aiSuggestions, subredditName, now);

  // Shift notes + watchlist
  const shiftNotes = generateShiftNotes(rand, subredditName, now);
  const watchlist = generateWatchlist(rand, now);

  // Health score
  const velocityScore = 100 - Math.min(100, (velocity24h.filter((v) => v.isSpike).length / 24) * 200);
  const toxicityScore = 100 - Math.min(100, toxicity.reportedPercent * 2);
  const latencyScore = Math.max(0, 100 - (latency.avgMinutes / 60) * 100);
  const removalScore = Math.min(100, toxicity.removedAfterReportPercent);
  const score = Math.round(velocityScore * 0.25 + toxicityScore * 0.3 + latencyScore * 0.25 + removalScore * 0.2);
  const status = score >= 70 ? 'healthy' : score >= 40 ? 'watch' : 'alert';

  return {
    score, status, velocity24h, velocity7d,
    postsLastHour: velocity24h[velocity24h.length - 1]?.posts ?? 0,
    postsLastDay: velocity24h.reduce((sum, v) => sum + v.posts, 0),
    toxicity, latency, flairs, offFlairCount, alerts, modStats,
    actionQueue, aiSuggestions, shiftNotes, watchlist,
    lastUpdated: now, subredditName,
  };
}

export async function fetchAndComputeMetrics(subredditName: string): Promise<HealthData> {
  return generateDemoData(subredditName);
}
