import './index.css';

import { showToast } from '@devvit/web/client';
import { StrictMode, useEffect, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { useModPulse } from './hooks/useModPulse';
import { HealthScore } from './components/HealthScore';
import { SparklineChart } from './components/SparklineChart';
import { ToxicityMeter } from './components/ToxicityMeter';
import { AlertFeed } from './components/AlertFeed';
import { FlairDonut } from './components/FlairDonut';
import { ModLeaderboard } from './components/ModLeaderboard';
import { ActionQueue } from './components/ActionQueue';
import { AISuggestionCard } from './components/AISuggestionCard';
import { ShiftHandoff } from './components/ShiftHandoff';
import { WatchlistTracker } from './components/WatchlistTracker';
import { LiveAlertBanner } from './components/LiveAlertBanner';
import { CommunityPulse } from './components/CommunityPulse';
import { QuickActions } from './components/QuickActions';

type Tab = 'overview' | 'queue' | 'alerts' | 'team';

// ─── Card wrapper ─────────────────────────────────────────────────────────
const Card = ({
  title, subtitle, children, badge, id,
}: {
  title: string; subtitle?: string; children: ReactNode; badge?: ReactNode; id?: string;
}) => (
  <div id={id} className="mp-card" style={{ padding: '16px', marginBottom: '12px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
      <div>
        <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--mp-text)', letterSpacing: '-0.2px' }}>{title}</div>
        {subtitle && <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginTop: '2px' }}>{subtitle}</div>}
      </div>
      {badge}
    </div>
    {children}
  </div>
);

// ─── Stat chip ─────────────────────────────────────────────────────────────
const StatChip = ({ label, value, color = 'var(--mp-text)', sub }: { label: string; value: string | number; color?: string; sub?: string }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
    <div style={{ fontSize: '20px', fontWeight: 800, color, lineHeight: 1 }}>{value}</div>
    <div style={{ fontSize: '10px', fontWeight: 600, color: 'var(--mp-text-3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
    {sub && <div style={{ fontSize: '10px', color: 'var(--mp-text-3)' }}>{sub}</div>}
  </div>
);

// ─── Shimmer ──────────────────────────────────────────────────────────────
const LoadingState = () => (
  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
    {[1, 2, 3].map((i) => (
      <div key={i} className="mp-card" style={{ padding: '16px' }}>
        <div className="mp-shimmer" style={{ height: '14px', width: '40%', marginBottom: '12px' }} />
        <div className="mp-shimmer" style={{ height: '80px', width: '100%' }} />
      </div>
    ))}
  </div>
);

// ─── Overview Tab ─────────────────────────────────────────────────────────
const OverviewTab = ({
  data,
  onApproveAI,
  onDismissAI,
}: {
  data: NonNullable<ReturnType<typeof useModPulse>['data']>;
  onApproveAI: (id: string) => void;
  onDismissAI: (id: string) => void;
}) => {
  const latencyColor =
    data.latency.trend === 'improving' ? '#22d3a5' :
    data.latency.trend === 'degrading' ? '#ef4444' :
    'var(--mp-text-3)';
  const latencyTrendLabel =
    data.latency.trend === 'improving' ? 'improving' :
    data.latency.trend === 'degrading' ? 'degrading' :
    'steady';

  const pendingAI = data.aiSuggestions.filter((s) => !s.approved);

  return (
    <>
      {/* Plain-English community summary */}
      <CommunityPulse
        score={data.score}
        status={data.status}
        queueCount={data.actionQueue.length}
        criticalCount={data.alerts.filter((a) => a.severity === 'critical').length}
        postsLastHour={data.postsLastHour}
        activeWatchlist={data.watchlist.filter((w) => w.isActive).length}
        latencyMinutes={data.latency.avgMinutes}
        latencyTrend={data.latency.trend}
      />

      {/* Quick links to Reddit mod tools */}
      <Card id="quick-actions-card" title="Quick Actions" subtitle="Jump straight to Reddit mod tools">
        <QuickActions subredditName={data.subredditName} />
      </Card>

      {/* Health score hero */}
      <Card id="overview-hero" title="Health Score" subtitle="Live signals for your community">
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <HealthScore score={data.score} status={data.status} size={110} animated />
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <StatChip label="New this hour" value={data.postsLastHour} color="#22d3a5" />
              <StatChip label="Today total" value={data.postsLastDay} />
            </div>
            <div style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' }}>How fast mods respond</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '6px' }}>
                <span style={{ fontSize: '22px', fontWeight: 800, color: latencyColor }}>{data.latency.avgMinutes}m</span>
                <span style={{ fontSize: '12px', color: latencyColor, fontWeight: 600 }}>
                  {latencyTrendLabel}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginTop: '1px' }}>vs {data.latency.previousAvgMinutes}m last week</div>
            </div>
          </div>
        </div>
      </Card>

      {/* Suggested actions */}
      {pendingAI.length > 0 && (
        <Card
          id="ai-suggestions-card"
          title="Suggested actions"
          subtitle={`${pendingAI.length} pending · based on community signals`}
          badge={
            <span style={{ fontSize: '10px', fontWeight: 700, color: '#22d3a5', background: 'rgba(34,211,165,0.1)', border: '1px solid rgba(34,211,165,0.25)', padding: '3px 10px', borderRadius: '50px' }}>
              Quick apply
            </span>
          }
        >
          {pendingAI.slice(0, 2).map((s) => (
            <AISuggestionCard
              key={s.postId}
              suggestion={s}
              onApprove={onApproveAI}
              onDismiss={onDismissAI}
            />
          ))}
          {pendingAI.length > 2 && (
            <div style={{ fontSize: '12px', color: 'var(--mp-text-3)', textAlign: 'center' }}>
              +{pendingAI.length - 2} more in the queue
            </div>
          )}
        </Card>
      )}

      {/* Velocity Sparkline with 7d toggle */}
      <Card
        id="velocity-card"
        title="Post activity"
        subtitle="24h and 7-day trends"
        badge={
          data.velocity24h.some((v) => v.isSpike) ? (
            <span className="mp-badge-alert" style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '11px', fontWeight: 700 }}>Spike</span>
          ) : (
            <span className="mp-badge-healthy" style={{ padding: '3px 10px', borderRadius: '50px', fontSize: '11px', fontWeight: 700 }}>Normal</span>
          )
        }
      >
        <SparklineChart data24h={data.velocity24h} data7d={data.velocity7d} height={90} showSpikes />
      </Card>

      {/* Toxicity */}
      <Card id="toxicity-card" title="Report pressure" subtitle="Report rates and mod outcomes">
        <ToxicityMeter data={data.toxicity} />
      </Card>

      {/* Flairs */}
      <Card id="flair-card" title="Flair usage" subtitle="Current post flair breakdown">
        <FlairDonut flairs={data.flairs} offFlairCount={data.offFlairCount} />
      </Card>
    </>
  );
};

// ─── Queue Tab ────────────────────────────────────────────────────────────
const QueueTab = ({
  data,
  onApproveAI,
  onDismissAI,
}: {
  data: NonNullable<ReturnType<typeof useModPulse>['data']>;
  onApproveAI: (id: string) => void;
  onDismissAI: (id: string) => void;
}) => {
  const critCount = data.actionQueue.filter((q) => q.severityLabel === 'critical').length;
  const highCount = data.actionQueue.filter((q) => q.severityLabel === 'high').length;

  return (
    <>
      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '6px', marginBottom: '12px' }}>
        {[
          { label: 'Urgent', count: critCount, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
          { label: 'High', count: highCount, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
          { label: 'Total', count: data.actionQueue.length, color: 'var(--mp-text)', bg: 'rgba(255,255,255,0.03)', border: 'rgba(255,255,255,0.07)' },
          { label: 'With tip', count: data.actionQueue.filter((q) => !!q.aiSuggestion).length, color: '#22d3a5', bg: 'rgba(34,211,165,0.08)', border: 'rgba(34,211,165,0.2)' },
        ].map(({ label, count, color, bg, border }) => (
          <div key={label} style={{ background: bg, border: `1px solid ${border}`, borderRadius: '10px', padding: '10px 6px', textAlign: 'center' }}>
            <div style={{ fontSize: '18px', fontWeight: 800, color }}>{count}</div>
            <div style={{ fontSize: '9px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '2px' }}>{label}</div>
          </div>
        ))}
      </div>

      <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginBottom: '10px', padding: '0 2px' }}>
        Worst first — posts your community reported most
      </div>

      <ActionQueue items={data.actionQueue} onApproveAI={onApproveAI} onDismissAI={onDismissAI} />
    </>
  );
};

// ─── Alerts Tab ───────────────────────────────────────────────────────────
const AlertsTab = ({ data }: { data: NonNullable<ReturnType<typeof useModPulse>['data']> }) => {
  const critCount = data.alerts.filter((a) => a.severity === 'critical').length;
  const warnCount = data.alerts.filter((a) => a.severity === 'warning').length;

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
        {[
          { label: 'Critical', count: critCount, color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.2)' },
          { label: 'Warning',  count: warnCount, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.2)' },
          { label: 'Info',     count: data.alerts.length - critCount - warnCount, color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.2)' },
        ].map(({ label, count, color, bg, border }) => (
          <div key={label} className="mp-fade-in" style={{ background: bg, border: `1px solid ${border}`, borderRadius: '12px', padding: '12px', textAlign: 'center' }}>
            <div style={{ fontSize: '22px', fontWeight: 800, color }}>{count}</div>
            <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '2px' }}>{label}</div>
          </div>
        ))}
      </div>
      <div className="mp-card" style={{ padding: '14px' }}>
        <AlertFeed alerts={data.alerts} />
      </div>
    </>
  );
};

// ─── Team Tab (Mods + Watchlist + Handoff) ────────────────────────────────
const TeamTab = ({
  data,
  username,
  onPostHandoff,
  onAddWatchlist,
  onRemoveWatchlist,
}: {
  data: NonNullable<ReturnType<typeof useModPulse>['data']>;
  username: string;
  onPostHandoff: (msg: string, threads: string[]) => Promise<void>;
  onAddWatchlist: (u: string) => Promise<void>;
  onRemoveWatchlist: (u: string) => Promise<void>;
}) => {
  const [teamSection, setTeamSection] = useState<'mods' | 'handoff' | 'watchlist'>('handoff');

  return (
    <>
      {/* Sub-nav */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '12px' }}>
        {([
          { key: 'handoff', label: 'Handoff' },
          { key: 'watchlist', label: 'Watchlist' },
          { key: 'mods', label: 'Mod team' },
        ] as { key: typeof teamSection; label: string }[]).map(({ key, label }) => (
          <button
            key={key}
            id={`team-sub-${key}`}
            onClick={() => setTeamSection(key)}
            style={{
              flex: 1,
              fontSize: '11px',
              fontWeight: 700,
              padding: '7px 4px',
              borderRadius: '10px',
              border: `1px solid ${teamSection === key ? 'rgba(34,211,165,0.4)' : 'rgba(255,255,255,0.07)'}`,
              background: teamSection === key ? 'rgba(34,211,165,0.1)' : 'rgba(255,255,255,0.02)',
              color: teamSection === key ? '#22d3a5' : 'var(--mp-text-3)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {teamSection === 'handoff' && (
        <Card id="shift-handoff-card" title="Shift handoff" subtitle="Notes for the next mod on duty">
          <ShiftHandoff notes={data.shiftNotes} onPost={onPostHandoff} currentUser={username} />
        </Card>
      )}

      {teamSection === 'watchlist' && (
        <Card id="watchlist-card" title="Watchlist" subtitle="Track repeat offenders">
          <WatchlistTracker entries={data.watchlist} onAdd={onAddWatchlist} onRemove={onRemoveWatchlist} />
        </Card>
      )}

      {teamSection === 'mods' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '12px' }}>
            {[
              { label: 'Total Actions', value: data.modStats.reduce((s, m) => s + m.actions, 0), color: '#22d3a5' },
              { label: 'Active Mods', value: data.modStats.length },
              { label: 'Team Avg', value: `${Math.round(data.modStats.reduce((s, m) => s + m.avgLatencyMin, 0) / (data.modStats.length || 1))}m` },
            ].map(({ label, value, color }) => (
              <div key={label} className="mp-card mp-fade-in" style={{ padding: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '18px', fontWeight: 800, color: color ?? 'var(--mp-text)' }}>{value}</div>
                <div style={{ fontSize: '9px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '3px' }}>{label}</div>
              </div>
            ))}
          </div>
          <Card id="mod-leaderboard-card" title="Mod team activity" subtitle="Actions this week">
            <ModLeaderboard stats={data.modStats} />
          </Card>
        </>
      )}
    </>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────
export const Dashboard = () => {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [nowMs, setNowMs] = useState(0);

  const {
    data, loading, error, username, refreshing, refresh, lastFetch,
    approveAI, dismissAI, postHandoff, addToWatchlist, removeFromWatchlist,
  } = useModPulse();

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);

  const handleRefresh = async () => {
    const msg = await refresh();
    void showToast(msg);
  };

  const handleApproveAI = async (postId: string) => {
    await approveAI(postId);
    void showToast('Suggestion applied');
  };

  const lastFetchLabel = (() => {
    if (!lastFetch || nowMs === 0) return '';
    const diff = Math.floor((nowMs - lastFetch) / 1000);
    if (diff < 10) return 'just now';
    if (diff < 60) return `${diff}s ago`;
    return `${Math.floor(diff / 60)}m ago`;
  })();

  const statusColor =
    data?.status === 'healthy' ? '#22d3a5' :
    data?.status === 'watch' ? '#f59e0b' : '#ef4444';

  const criticalCount = data?.alerts.filter((a) => a.severity === 'critical').length ?? 0;
  const activeWatchlist = data?.watchlist.filter((w) => w.isActive).length ?? 0;
  const queueCount = data?.actionQueue.length ?? 0;

  const headerSubtitle = data?.subredditName
    ? `r/${data.subredditName} · Moderation overview`
    : username
      ? `${username} · Moderation overview`
      : 'Moderation overview';

  const TABS: { key: Tab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'queue', label: `Queue${queueCount > 0 ? ` (${queueCount})` : ''}` },
    { key: 'alerts', label: `Alerts${data?.alerts.length ? ` (${data.alerts.length})` : ''}` },
    { key: 'team', label: 'Team' },
  ];

  return (
    <div id="modpulse-dashboard" style={{ height: '100%', display: 'flex', flexDirection: 'column', background: 'var(--mp-bg)', overflow: 'hidden' }}>
      <div className="mp-bg-mesh" />

      {/* Header */}
      <div style={{ flexShrink: 0, padding: '12px 14px 0', position: 'relative', zIndex: 2 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 900, background: 'linear-gradient(135deg, #22d3a5 0%, #06b6d4 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.3px', lineHeight: 1.2 }}>
                ModPulse
              </div>
              <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 500 }}>
                {headerSubtitle}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {lastFetch && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '3px 9px', background: 'rgba(34,211,165,0.08)', border: '1px solid rgba(34,211,165,0.2)', borderRadius: '50px' }}>
                <div className="mp-live-dot" />
                <span style={{ fontSize: '10px', color: '#22d3a5', fontWeight: 600 }}>{lastFetchLabel}</span>
              </div>
            )}
            {data && (
              <div style={{ padding: '4px 10px', background: `${statusColor}18`, border: `1px solid ${statusColor}35`, borderRadius: '50px' }}>
                <span style={{ fontSize: '13px', fontWeight: 800, color: statusColor }}>{data.score}</span>
              </div>
            )}
            <button
              id="refresh-btn"
              className="mp-btn mp-btn-ghost"
              style={{ padding: '5px 10px', fontSize: '14px', borderRadius: '50px' }}
              onClick={handleRefresh}
              disabled={refreshing}
            >
              {refreshing ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mp-tabs" style={{ marginBottom: '4px' }}>
          {TABS.map(({ key, label }) => (
            <button
              key={key}
              id={`tab-${key}`}
              className={`mp-tab${activeTab === key ? ' active' : ''}`}
              onClick={() => setActiveTab(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Live alert banner (between header and content) */}
      {data && (
        <LiveAlertBanner
          score={data.score}
          status={data.status}
          alertCount={data.alerts.length}
          criticalCount={criticalCount}
          activeWatchlist={activeWatchlist}
        />
      )}

      {/* Scrollable content */}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '6px 14px 16px', position: 'relative', zIndex: 1 }}>
        {loading && <LoadingState />}
        {!loading && error && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '200px', gap: '6px', color: 'var(--mp-text-3)' }}>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>{error}</div>
            <div style={{ fontSize: '11px' }}>Try refreshing in a moment.</div>
          </div>
        )}
        {!loading && !error && data && (
          <div key={activeTab} className="mp-fade-in">
            {activeTab === 'overview' && (
              <OverviewTab data={data} onApproveAI={(id) => void handleApproveAI(id)} onDismissAI={dismissAI} />
            )}
            {activeTab === 'queue' && (
              <QueueTab data={data} onApproveAI={(id) => void handleApproveAI(id)} onDismissAI={dismissAI} />
            )}
            {activeTab === 'alerts' && <AlertsTab data={data} />}
            {activeTab === 'team' && (
              <TeamTab
                data={data}
                username={username}
                onPostHandoff={postHandoff}
                onAddWatchlist={addToWatchlist}
                onRemoveWatchlist={removeFromWatchlist}
              />
            )}
          </div>
        )}
      </div>

      {/* Status bar */}
      <div style={{ flexShrink: 0, padding: '6px 14px', borderTop: '1px solid var(--mp-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(10,12,18,0.9)', backdropFilter: 'blur(8px)' }}>
        <div style={{ fontSize: '10px', color: 'var(--mp-text-3)' }}>
          Queue · Handoff · Watchlist · 7-day trends
        </div>
        {criticalCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '2px 8px', background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: '50px' }}>
            <span style={{ fontSize: '9px', fontWeight: 700, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{criticalCount} CRITICAL</span>
          </div>
        )}
      </div>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Dashboard />
  </StrictMode>
);
