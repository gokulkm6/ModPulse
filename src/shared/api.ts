// ─── ModPulse Data Types ───────────────────────────────────────────────────

export type VelocityPoint = {
  hour: number;
  label: string;
  posts: number;
  isSpike: boolean;
};

export type AlertType =
  | 'spike_detected'
  | 'latency_warning'
  | 'unusual_removal_rate'
  | 'first_time_flood'
  | 'toxicity_surge'
  | 'off_flair_surge';

export type AlertItem = {
  id: string;
  type: AlertType;
  message: string;
  timestamp: number;
  link?: string;
  severity: 'info' | 'warning' | 'critical';
};

export type ModStat = {
  username: string;
  actions: number;
  avgLatencyMin: number;
  removals: number;
  approvals: number;
};

export type FlairCount = {
  flair: string;
  count: number;
  color: string;
  percentage: number;
};

export type ToxicityData = {
  reportedPercent: number;
  removedAfterReportPercent: number;
  approvedAfterReportPercent: number;
  trend: 'up' | 'down' | 'stable';
  trendDelta: number;
};

export type LatencyData = {
  avgMinutes: number;
  medianMinutes: number;
  p95Minutes: number;
  previousAvgMinutes: number;
  trend: 'improving' | 'degrading' | 'stable';
};

// ─── NEW: AI Suggestion ────────────────────────────────────────────────────

export type AISuggestion = {
  postTitle: string;
  postId: string;
  removalReason: string;
  modNote: string;
  confidence: number; // 0-100
  category: 'spam' | 'harassment' | 'brigading' | 'misinformation' | 'off-topic' | 'rule-violation';
  reportCount: number;
  suggestedAt: number;
  approved?: boolean;
};

// ─── NEW: Action Queue ─────────────────────────────────────────────────────

export type ActionQueueItem = {
  id: string;
  postTitle: string;
  postUrl: string;
  author: string;
  reportCount: number;
  severityScore: number; // 0-100
  severityLabel: 'critical' | 'high' | 'medium' | 'low';
  reportReason: string;
  timeAgo: string;
  timestamp: number;
  aiSuggestion?: AISuggestion;
};

// ─── NEW: Shift Handoff ────────────────────────────────────────────────────

export type ShiftNote = {
  id: string;
  author: string;
  message: string;
  timestamp: number;
  threadsToWatch: string[];
  alertCount: number;
  healthScoreAtHandoff: number;
};

// ─── NEW: Watchlist ────────────────────────────────────────────────────────

export type WatchlistEntry = {
  username: string;
  addedAt: number;
  addedBy: string;
  lastActivity: string;
  lastActivityAt: number;
  activityType: 'post' | 'comment' | 'report' | 'none';
  isActive: boolean;
};

// ─── Main Health Data ──────────────────────────────────────────────────────

export type HealthData = {
  score: number;
  status: 'healthy' | 'watch' | 'alert';
  velocity24h: VelocityPoint[];
  velocity7d: VelocityPoint[]; // NEW: 7-day hourly data
  postsLastHour: number;
  postsLastDay: number;
  toxicity: ToxicityData;
  latency: LatencyData;
  flairs: FlairCount[];
  offFlairCount: number;
  alerts: AlertItem[];
  modStats: ModStat[];
  // NEW fields
  actionQueue: ActionQueueItem[];
  aiSuggestions: AISuggestion[];
  shiftNotes: ShiftNote[];
  watchlist: WatchlistEntry[];
  lastUpdated: number;
  subredditName: string;
};

// ─── API Response Types ────────────────────────────────────────────────────

export type InitResponse = {
  type: 'init';
  username: string;
  isModerator: boolean;
  health: HealthData;
};

export type MetricsResponse = {
  type: 'metrics';
  health: HealthData;
};

export type RefreshResponse = {
  type: 'refresh';
  health: HealthData;
  message: string;
};

export type HandoffPostResponse = {
  type: 'handoff';
  note: ShiftNote;
};

export type WatchlistResponse = {
  type: 'watchlist';
  watchlist: WatchlistEntry[];
};

export type AIApproveResponse = {
  type: 'ai-approve';
  postId: string;
  applied: boolean;
};

export type ErrorResponse = {
  status: 'error';
  message: string;
};
