type Props = {
  score: number;
  status: 'healthy' | 'watch' | 'alert';
  alertCount: number;
  criticalCount: number;
  activeWatchlist: number;
};

export const LiveAlertBanner = ({ score, status, alertCount, criticalCount, activeWatchlist }: Props) => {
  if (status === 'healthy' && criticalCount === 0) return null;

  const isEmergency = status === 'alert' || criticalCount >= 3;
  const color = isEmergency ? '#ef4444' : '#f59e0b';
  const bg = isEmergency ? 'rgba(239,68,68,0.1)' : 'rgba(245,158,11,0.08)';
  const border = isEmergency ? 'rgba(239,68,68,0.3)' : 'rgba(245,158,11,0.25)';

  const message = isEmergency
    ? `Community alert — health score ${score} — ${criticalCount} critical issue${criticalCount !== 1 ? 's' : ''} need immediate action`
    : `Watch mode — health score ${score} — ${alertCount} alert${alertCount !== 1 ? 's' : ''} active`;

  return (
    <div
      id="live-alert-banner"
      className="mp-fade-in"
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: '10px',
        padding: '10px 14px',
        margin: '0 14px 10px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        position: 'relative',
        zIndex: 2,
      }}
    >
      {/* Pulsing indicator */}
      <div
        className="mp-live-dot"
        style={{
          background: color,
          boxShadow: `0 0 8px ${color}`,
          flexShrink: 0,
          width: '10px',
          height: '10px',
        }}
      />

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color, lineHeight: 1.3 }}>
          {message}
        </div>
        {activeWatchlist > 0 && (
          <div style={{ fontSize: '11px', color: `${color}bb`, marginTop: '2px' }}>
            {activeWatchlist} watched user{activeWatchlist !== 1 ? 's' : ''} currently active
          </div>
        )}
      </div>

      {isEmergency && (
        <div
          style={{
            fontSize: '10px',
            fontWeight: 800,
            color,
            background: `${color}15`,
            border: `1px solid ${color}30`,
            padding: '3px 10px',
            borderRadius: '50px',
            textTransform: 'uppercase',
            letterSpacing: '0.6px',
            flexShrink: 0,
            animation: 'mp-pulse 1.5s ease-in-out infinite',
          }}
        >
          Action needed
        </div>
      )}
    </div>
  );
};
