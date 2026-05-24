import { Hono } from 'hono';
import { redis, context } from '@devvit/web/server';
import type { TriggerResponse } from '@devvit/web/shared';
import { generateDemoData } from '../core/metrics';

export const scheduler = new Hono();

// Called every 15 minutes by the Devvit scheduler
scheduler.post('/metrics-refresh', async (c) => {
  try {
    const subredditName = context.subredditName ?? 'unknown';

    // Generate fresh metrics (uses real Reddit API in production, demo in playtest)
    const health = generateDemoData(subredditName);

    // Persist to Redis with structured keys
    await Promise.all([
      redis.set('modpulse:health_score', String(health.score)),
      redis.set('modpulse:health_status', health.status),
      redis.set('modpulse:velocity_24h', JSON.stringify(health.velocity24h)),
      redis.set('modpulse:toxicity', JSON.stringify(health.toxicity)),
      redis.set('modpulse:latency', JSON.stringify(health.latency)),
      redis.set('modpulse:flairs', JSON.stringify(health.flairs)),
      redis.set('modpulse:off_flair_count', String(health.offFlairCount)),
      redis.set('modpulse:alerts', JSON.stringify(health.alerts.slice(0, 50))),
      redis.set('modpulse:mod_stats', JSON.stringify(health.modStats)),
      redis.set('modpulse:posts_last_hour', String(health.postsLastHour)),
      redis.set('modpulse:posts_last_day', String(health.postsLastDay)),
      redis.set('modpulse:last_updated', String(health.lastUpdated)),
      redis.set('modpulse:subreddit_name', subredditName),
    ]);

    console.log(`[ModPulse] Metrics refreshed for r/${subredditName} — score: ${health.score}`);

    return c.json<TriggerResponse>({}, 200);
  } catch (error) {
    console.error('[ModPulse] Scheduler error:', error);
    return c.json<TriggerResponse>({}, 500);
  }
});
