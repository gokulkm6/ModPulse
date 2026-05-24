import './index.css';

import { navigateTo } from '@devvit/web/client';
import { context, requestExpandedMode } from '@devvit/web/client';
import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HealthScore } from './components/HealthScore';
import type { HealthData } from '../shared/api';

// ─── Inline mini-metric chip ──────────────────────────────────────────────
const MiniStat = ({ label, value, color }: { label: string; value: string; color: string }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '2px',
      padding: '10px 14px',
      background: 'rgba(255,255,255,0.04)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '12px',
      minWidth: '80px',
    }}
  >
    <span style={{ fontSize: '16px', fontWeight: 800, color }}>{value}</span>
    <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</span>
  </div>
);

// ─── Loading shimmer bars ─────────────────────────────────────────────────
const Shimmer = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%' }}>
    {[80, 60, 90].map((w, i) => (
      <div key={i} className="mp-shimmer" style={{ height: '16px', width: `${w}%`, margin: '0 auto' }} />
    ))}
  </div>
);

// ─── Main Splash component ─────────────────────────────────────────────────
export const Splash = () => {
  const [health, setHealth] = useState<HealthData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch('/api/init');
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (data.type === 'init') {
          setHealth(data.health as HealthData);
        }
      } catch {
        // Still show UI with fallback
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  const score = health?.score ?? 72;
  const status = health?.status ?? 'healthy';
  const subredditName = health?.subredditName ?? context.subredditName ?? 'your subreddit';
  const alertCount = health?.alerts?.length ?? 0;
  const velocity = health?.postsLastHour ?? 0;
  const latency = health?.latency?.avgMinutes ?? 0;

  const statusColor =
    status === 'healthy' ? '#22d3a5' :
    status === 'watch'   ? '#f59e0b' :
    '#ef4444';

  return (
    <div
      style={{
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--mp-bg)',
        padding: '20px 16px',
        gap: '20px',
      }}
    >
      {/* Mesh background */}
      <div className="mp-bg-mesh" />

      {/* Logo + title */}
      <div
        className="mp-fade-in mp-splash-logo"
        style={{ textAlign: 'center', position: 'relative', zIndex: 1 }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            marginBottom: '6px',
          }}
        >
          <span
            style={{
              fontSize: '22px',
              fontWeight: 900,
              background: 'linear-gradient(135deg, #22d3a5 0%, #06b6d4 50%, #8b5cf6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.5px',
            }}
          >
            ModPulse
          </span>
        </div>
        <div style={{ fontSize: '12px', color: 'var(--mp-text-3)', fontWeight: 500 }}>
          Moderation overview for r/{subredditName}
        </div>
      </div>

      {/* Health score ring */}
      <div
        className="mp-scale-in"
        style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}
      >
        {loading ? (
          <div style={{ width: 130, height: 130, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="mp-shimmer" style={{ width: 130, height: 130, borderRadius: '50%' }} />
          </div>
        ) : (
          <HealthScore score={score} status={status} size={130} animated />
        )}

        {/* Status pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '5px 14px',
            background: `${statusColor}15`,
            border: `1px solid ${statusColor}30`,
            borderRadius: '50px',
          }}
        >
          <div className="mp-live-dot" style={{ background: statusColor }} />
          <span style={{ fontSize: '12px', fontWeight: 700, color: statusColor, textTransform: 'uppercase', letterSpacing: '0.8px' }}>
            {loading ? 'Loading...' : `Community ${status}`}
          </span>
        </div>
      </div>

      {/* Mini stats row */}
      {loading ? (
        <Shimmer />
      ) : (
        <div
          className="mp-fade-in mp-stagger-3"
          style={{ display: 'flex', gap: '8px', justifyContent: 'center', position: 'relative', zIndex: 1 }}
        >
          <MiniStat label="Posts/hr" value={String(velocity)} color="#22d3a5" />
          <MiniStat label="Alerts" value={String(alertCount)} color={alertCount > 3 ? '#ef4444' : alertCount > 1 ? '#f59e0b' : '#22d3a5'} />
          <MiniStat label="Latency" value={`${latency}m`} color={latency > 30 ? '#ef4444' : latency > 15 ? '#f59e0b' : '#22d3a5'} />
        </div>
      )}

      {/* CTA button */}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <button
          id="open-dashboard-btn"
          className="mp-btn mp-btn-primary mp-fade-in mp-stagger-4"
          style={{ fontSize: '14px', padding: '12px 28px' }}
          onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}
        >
          <span>Open dashboard</span>
        </button>
      </div>

      {/* Footer */}
      <footer
        className="mp-fade-in mp-stagger-5"
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          gap: '16px',
          fontSize: '11px',
          color: 'var(--mp-text-3)',
        }}
      >
        <button
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', font: 'inherit' }}
          onClick={() => navigateTo('https://developers.reddit.com/docs')}
        >
          Devvit Docs
        </button>
        <span style={{ color: 'rgba(255,255,255,0.1)' }}>·</span>
        <button
          style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', font: 'inherit' }}
          onClick={() => navigateTo('https://www.reddit.com/r/Devvit')}
        >
          r/Devvit
        </button>
      </footer>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Splash />
  </StrictMode>
);
