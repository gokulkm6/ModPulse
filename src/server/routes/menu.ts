import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { context } from '@devvit/web/server';
import { createPost } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    const post = await createPost();

    return c.json<UiResponse>(
      {
        navigateTo: `https://reddit.com/r/${context.subredditName}/comments/${post.id}`,
      },
      200
    );
  } catch (error) {
    console.error(`[ModPulse] Error creating post: ${error}`);
    return c.json<UiResponse>(
      { showToast: '❌ Failed to create ModPulse dashboard post' },
      400
    );
  }
});

menu.post('/refresh-now', async (c) => {
  try {
    // Trigger an immediate metrics refresh by calling the scheduler endpoint internally
    const baseUrl = `http://localhost:${process.env['PORT'] ?? 3000}`;
    await fetch(`${baseUrl}/internal/scheduler/metrics-refresh`, { method: 'POST' });

    return c.json<UiResponse>(
      { showToast: '✅ ModPulse metrics refreshed!' },
      200
    );
  } catch (error) {
    console.error(`[ModPulse] Error refreshing metrics: ${error}`);
    return c.json<UiResponse>(
      { showToast: '⚠️ Refresh triggered — data will update shortly' },
      200
    );
  }
});
