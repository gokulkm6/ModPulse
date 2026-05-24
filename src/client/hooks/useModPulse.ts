import { useEffect, useState, useCallback } from 'react';
import type { HealthData, ShiftNote, WatchlistEntry } from '../../shared/api';

type ModPulseState = {
  data: HealthData | null;
  loading: boolean;
  error: string | null;
  username: string;
  refreshing: boolean;
  lastFetch: number | null;
  // Actions
  refresh: () => Promise<string>;
  approveAI: (postId: string) => Promise<void>;
  dismissAI: (postId: string) => void;
  postHandoff: (message: string, threadsToWatch: string[]) => Promise<void>;
  addToWatchlist: (username: string) => Promise<void>;
  removeFromWatchlist: (username: string) => Promise<void>;
};

const POLL_INTERVAL_MS = 60_000;

export function useModPulse(): ModPulseState {
  const [data, setData] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [username, setUsername] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [lastFetch, setLastFetch] = useState<number | null>(null);

  // ─── Init ───────────────────────────────────────────────────────────────
  const init = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/init');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json() as { type: string; username?: string; health?: HealthData };
      if (json.type === 'init' && json.health) {
        setData(json.health);
        setUsername(json.username ?? '');
        setLastFetch(Date.now());
      }
    } catch (err) {
      setError('Failed to connect to dashboard server');
      console.error('[ModPulse] Init failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Poll ───────────────────────────────────────────────────────────────
  const poll = useCallback(async () => {
    if (loading) return;
    try {
      const res = await fetch('/api/metrics');
      if (!res.ok) return;
      const json = await res.json() as { type: string; health?: HealthData };
      if (json.type === 'metrics' && json.health) {
        setData(json.health);
        setLastFetch(Date.now());
      }
    } catch {
      // Silent fail on poll
    }
  }, [loading]);

  useEffect(() => {
    // Use setTimeout(0) to defer setState calls outside the synchronous effect body
    const id = setTimeout(() => { void init(); }, 0);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const id = setInterval(() => { void poll(); }, POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [poll]);

  // ─── Refresh ────────────────────────────────────────────────────────────
  const refresh = useCallback(async (): Promise<string> => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/refresh', { method: 'POST' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json() as { type: string; health?: HealthData; message?: string };
      if (json.type === 'refresh' && json.health) {
        setData(json.health);
        setLastFetch(Date.now());
      }
      return json.message ?? 'Dashboard refreshed';
    } catch {
      return 'Refresh failed';
    } finally {
      setRefreshing(false);
    }
  }, []);

  // ─── Approve AI suggestion ───────────────────────────────────────────────
  const approveAI = useCallback(async (postId: string) => {
    try {
      await fetch('/api/ai/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId }),
      });
      // Optimistic update — mark approved in UI
      setData((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          aiSuggestions: prev.aiSuggestions.map((s) =>
            s.postId === postId ? { ...s, approved: true } : s
          ),
          actionQueue: prev.actionQueue.filter((q) => q.id !== postId && q.aiSuggestion?.postId !== postId),
        };
      });
    } catch {
      console.error('[ModPulse] AI approve failed');
    }
  }, []);

  // ─── Dismiss AI suggestion ───────────────────────────────────────────────
  const dismissAI = useCallback((postId: string) => {
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        aiSuggestions: prev.aiSuggestions.filter((s) => s.postId !== postId),
        actionQueue: prev.actionQueue.filter((q) => q.aiSuggestion?.postId !== postId),
      };
    });
  }, []);

  // ─── Post handoff note ───────────────────────────────────────────────────
  const postHandoff = useCallback(async (message: string, threadsToWatch: string[]) => {
    const res = await fetch('/api/handoff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, threadsToWatch }),
    });
    const json = await res.json() as { type: string; note?: ShiftNote };
    if (json.type === 'handoff' && json.note) {
      setData((prev) => {
        if (!prev) return prev;
        return { ...prev, shiftNotes: [json.note!, ...prev.shiftNotes].slice(0, 10) };
      });
    }
  }, []);

  // ─── Watchlist add ───────────────────────────────────────────────────────
  const addToWatchlist = useCallback(async (usernameToAdd: string) => {
    const res = await fetch('/api/watchlist/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: usernameToAdd }),
    });
    const json = await res.json() as { type: string; watchlist?: WatchlistEntry[] };
    if (json.type === 'watchlist' && json.watchlist) {
      setData((prev) => prev ? { ...prev, watchlist: json.watchlist! } : prev);
    }
  }, []);

  // ─── Watchlist remove ─────────────────────────────────────────────────────
  const removeFromWatchlist = useCallback(async (usernameToRemove: string) => {
    const res = await fetch('/api/watchlist/remove', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: usernameToRemove }),
    });
    const json = await res.json() as { type: string; watchlist?: WatchlistEntry[] };
    if (json.type === 'watchlist' && json.watchlist) {
      setData((prev) => prev ? { ...prev, watchlist: json.watchlist! } : prev);
    }
  }, []);

  return {
    data, loading, error, username, refreshing, lastFetch,
    refresh, approveAI, dismissAI, postHandoff, addToWatchlist, removeFromWatchlist,
  };
}
