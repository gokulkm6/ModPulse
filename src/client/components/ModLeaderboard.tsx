import type { ModStat } from '../../shared/api';

type Props = {
  stats: ModStat[];
};

export const ModLeaderboard = ({ stats }: Props) => {
  const maxActions = Math.max(...stats.map((m) => m.actions), 1);

  if (stats.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: 'var(--mp-text-3)' }}>
        <div>No mod activity data yet</div>
      </div>
    );
  }

  return (
    <div id="mod-leaderboard" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Header */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 60px 60px 60px',
          gap: '8px',
          padding: '0 8px',
          marginBottom: '4px',
        }}
      >
        <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px' }}>
          Moderator
        </span>
        <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
          Actions
        </span>
        <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
          Rem.
        </span>
        <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'center' }}>
          Avg.
        </span>
      </div>

      {stats.map((mod, i) => {
        const barWidth = (mod.actions / maxActions) * 100;
        const latencyColor =
          mod.avgLatencyMin < 10 ? '#22d3a5' :
          mod.avgLatencyMin < 25 ? '#f59e0b' :
          '#ef4444';
        const rankLabel = `#${i + 1}`;

        return (
          <div
            key={mod.username}
            className="mp-fade-in"
            style={{
              animationDelay: `${i * 0.07}s`,
              background: i === 0 ? 'rgba(34,211,165,0.05)' : 'rgba(255,255,255,0.02)',
              border: `1px solid ${i === 0 ? 'rgba(34,211,165,0.15)' : 'rgba(255,255,255,0.05)'}`,
              borderRadius: '12px',
              padding: '12px 14px',
            }}
          >
            {/* Top row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 60px 60px 60px',
                gap: '8px',
                alignItems: 'center',
                marginBottom: '8px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--mp-text-3)', flexShrink: 0 }}>{rankLabel}</span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 600,
                    color: 'var(--mp-text)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {mod.username}
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--mp-text)' }}>
                  {mod.actions}
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: '#ef4444' }}>
                  {mod.removals}
                </span>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 700, color: latencyColor }}>
                  {mod.avgLatencyMin}m
                </span>
              </div>
            </div>

            {/* Activity bar */}
            <div
              style={{
                height: '4px',
                background: 'rgba(255,255,255,0.06)',
                borderRadius: '50px',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  background: i === 0
                    ? 'linear-gradient(90deg, #22d3a5, #06b6d4)'
                    : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                  borderRadius: '50px',
                  width: `${barWidth}%`,
                  transition: `width 1.2s cubic-bezier(0.16,1,0.3,1) ${i * 0.1}s`,
                }}
              />
            </div>
          </div>
        );
      })}

      {/* Footer note */}
      <div
        style={{
          fontSize: '11px',
          color: 'var(--mp-text-3)',
          textAlign: 'center',
          paddingTop: '4px',
        }}
      >
        Showing actions this week · Avg = avg latency (report to action)
      </div>
    </div>
  );
};
