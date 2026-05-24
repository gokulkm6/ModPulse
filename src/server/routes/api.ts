import { Hono } from 'hono';
import { context, redis, reddit } from '@devvit/web/server';
import type {
  InitResponse, MetricsResponse, RefreshResponse, HealthData,
  HandoffPostResponse, WatchlistResponse, AIApproveResponse, ShiftNote, WatchlistEntry,
} from '../../shared/api';
import { generateDemoData } from '../core/metrics';

type ErrorResponse = { status: 'error'; message: string };

export const api = new Hono();

// ─── Helper: persist and reload full HealthData from Redis ────────────────
async function loadHealthFromRedis(subredditName: string): Promise<HealthData> {
  try {
    const cached = await redis.get('modpulse:health_v2');
    if (cached) {
      const parsed = JSON.parse(cached) as HealthData;
      // Re-load user-mutable fields (watchlist, shift notes) from their own keys
      const [shiftStr, watchlistStr] = await Promise.all([
        redis.get('modpulse:shift_notes'),
        redis.get('modpulse:watchlist'),
      ]);
      if (shiftStr) parsed.shiftNotes = JSON.parse(shiftStr) as ShiftNote[];
      if (watchlistStr) parsed.watchlist = JSON.parse(watchlistStr) as WatchlistEntry[];
      return parsed;
    }
    // No cache — generate fresh and store
    const demo = generateDemoData(subredditName);
    await persistHealth(demo);
    return demo;
  } catch (err) {
    console.error('[ModPulse] Redis load error, falling back to demo:', err);
    return generateDemoData(subredditName);
  }
}

async function persistHealth(health: HealthData): Promise<void> {
  // Store full snapshot (but keep user-mutable keys separate so they survive refresh)
  const snapshot = { ...health };
  await Promise.all([
    redis.set('modpulse:health_v2', JSON.stringify(snapshot)),
    redis.set('modpulse:last_updated', String(health.lastUpdated)),
  ]);
}

// ─── GET /api/init ────────────────────────────────────────────────────────
api.get('/init', async (c) => {
  const { postId } = context;
  if (!postId) {
    return c.json<ErrorResponse>({ status: 'error', message: 'postId missing from context' }, 400);
  }
  try {
    const subredditName = context.subredditName ?? 'unknown';
    const [username, health] = await Promise.all([
      reddit.getCurrentUsername(),
      loadHealthFromRedis(subredditName),
    ]);
    return c.json<InitResponse>({ type: 'init', username: username ?? 'anonymous', isModerator: true, health });
  } catch (error) {
    console.error('[ModPulse] Init error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Initialization failed' }, 400);
  }
});

// ─── GET /api/metrics ─────────────────────────────────────────────────────
api.get('/metrics', async (c) => {
  try {
    const subredditName = context.subredditName ?? 'unknown';
    const health = await loadHealthFromRedis(subredditName);
    return c.json<MetricsResponse>({ type: 'metrics', health });
  } catch (error) {
    console.error('[ModPulse] Metrics error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load metrics' }, 500);
  }
});

// ─── POST /api/refresh ────────────────────────────────────────────────────
api.post('/refresh', async (c) => {
  try {
    const subredditName = context.subredditName ?? 'unknown';
    const health = generateDemoData(subredditName);
    // Preserve user-editable state across refresh
    const [shiftStr, watchlistStr] = await Promise.all([
      redis.get('modpulse:shift_notes'),
      redis.get('modpulse:watchlist'),
    ]);
    if (shiftStr) health.shiftNotes = JSON.parse(shiftStr) as ShiftNote[];
    if (watchlistStr) health.watchlist = JSON.parse(watchlistStr) as WatchlistEntry[];
    await persistHealth(health);
    return c.json<RefreshResponse>({ type: 'refresh', health, message: `Metrics refreshed for r/${subredditName}` });
  } catch (error) {
    console.error('[ModPulse] Refresh error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to refresh metrics' }, 500);
  }
});

// ─── POST /api/handoff ────────────────────────────────────────────────────
// Body: { message: string; threadsToWatch: string[] }
api.post('/handoff', async (c) => {
  try {
    const body = await c.req.json<{ message: string; threadsToWatch?: string[] }>();
    const username = await reddit.getCurrentUsername();
    const subredditName = context.subredditName ?? 'unknown';

    // Load current health for score snapshot
    const health = await loadHealthFromRedis(subredditName);

    const note: ShiftNote = {
      id: `sn-${Date.now()}`,
      author: username ?? 'u/anonymous',
      message: body.message ?? '',
      timestamp: Date.now(),
      threadsToWatch: body.threadsToWatch ?? [],
      alertCount: health.alerts.length,
      healthScoreAtHandoff: health.score,
    };

    // Prepend to list, keep last 10
    const existing: ShiftNote[] = JSON.parse((await redis.get('modpulse:shift_notes')) ?? '[]') as ShiftNote[];
    const updated = [note, ...existing].slice(0, 10);
    await redis.set('modpulse:shift_notes', JSON.stringify(updated));

    return c.json<HandoffPostResponse>({ type: 'handoff', note });
  } catch (error) {
    console.error('[ModPulse] Handoff error:', error);
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to save handoff note' }, 500);
  }
});

// ─── GET /api/watchlist ───────────────────────────────────────────────────
api.get('/watchlist', async (c) => {
  try {
    const raw = await redis.get('modpulse:watchlist');
    const watchlist: WatchlistEntry[] = raw ? JSON.parse(raw) as WatchlistEntry[] : [];
    return c.json<WatchlistResponse>({ type: 'watchlist', watchlist });
  } catch (error) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to load watchlist' }, 500);
  }
});

// ─── POST /api/watchlist/add ──────────────────────────────────────────────
api.post('/watchlist/add', async (c) => {
  try {
    const body = await c.req.json<{ username: string }>();
    const username = await reddit.getCurrentUsername();
    const raw = await redis.get('modpulse:watchlist');
    const list: WatchlistEntry[] = raw ? JSON.parse(raw) as WatchlistEntry[] : [];

    const target = body.username?.trim().replace(/^u\//, '');
    if (!target) return c.json<ErrorResponse>({ status: 'error', message: 'Username required' }, 400);

    if (list.some((e) => e.username === `u/${target}`)) {
      return c.json<WatchlistResponse>({ type: 'watchlist', watchlist: list });
    }

    const newEntry: WatchlistEntry = {
      username: `u/${target}`,
      addedAt: Date.now(),
      addedBy: username ?? 'u/anonymous',
      lastActivity: 'No recent activity',
      lastActivityAt: Date.now(),
      activityType: 'none',
      isActive: false,
    };
    const updated = [newEntry, ...list].slice(0, 20);
    await redis.set('modpulse:watchlist', JSON.stringify(updated));
    return c.json<WatchlistResponse>({ type: 'watchlist', watchlist: updated });
  } catch (error) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to add to watchlist' }, 500);
  }
});

// ─── POST /api/watchlist/remove ───────────────────────────────────────────
api.post('/watchlist/remove', async (c) => {
  try {
    const body = await c.req.json<{ username: string }>();
    const raw = await redis.get('modpulse:watchlist');
    const list: WatchlistEntry[] = raw ? JSON.parse(raw) as WatchlistEntry[] : [];
    const updated = list.filter((e) => e.username !== body.username);
    await redis.set('modpulse:watchlist', JSON.stringify(updated));
    return c.json<WatchlistResponse>({ type: 'watchlist', watchlist: updated });
  } catch (error) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to remove from watchlist' }, 500);
  }
});

// ─── POST /api/ai/approve ─────────────────────────────────────────────────
// Marks an AI suggestion as approved (logged to Redis, would trigger action in production)
api.post('/ai/approve', async (c) => {
  try {
    const body = await c.req.json<{ postId: string }>();
    const username = await reddit.getCurrentUsername();
    const key = `modpulse:ai_approved:${body.postId}`;
    await redis.set(key, JSON.stringify({ approvedBy: username, approvedAt: Date.now() }));
    console.log(`[ModPulse] AI suggestion approved for ${body.postId} by ${username ?? 'unknown'}`);
    return c.json<AIApproveResponse>({ type: 'ai-approve', postId: body.postId, applied: true });
  } catch (error) {
    return c.json<ErrorResponse>({ status: 'error', message: 'Failed to approve suggestion' }, 500);
  }
});
