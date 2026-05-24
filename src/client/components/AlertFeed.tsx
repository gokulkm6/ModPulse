import type { AlertItem, AlertType } from '../../shared/api';

type Props = {
  alerts: AlertItem[];
};

const ALERT_TYPE_LABELS: Record<AlertType, string> = {
  spike_detected:       'Traffic Spike',
  latency_warning:      'Slow Response',
  unusual_removal_rate: 'Low Removals',
  first_time_flood:     'New Accounts',
  toxicity_surge:       'Report Surge',
  off_flair_surge:      'Missing Labels',
};

const SEV_STYLE: Record<string, { bg: string; border: string; dot: string }> = {
  critical: { bg: 'rgba(239,68,68,0.08)',   border: 'rgba(239,68,68,0.25)',   dot: '#ef4444' },
  warning:  { bg: 'rgba(245,158,11,0.08)',  border: 'rgba(245,158,11,0.25)',  dot: '#f59e0b' },
  info:     { bg: 'rgba(6,182,212,0.08)',   border: 'rgba(6,182,212,0.25)',   dot: '#06b6d4' },
};

function relativeTime(ts: number): string {
  const diffMs = Date.now() - ts;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h ago`;
  return `${Math.floor(diffH / 24)}d ago`;
}

export const AlertFeed = ({ alerts }: Props) => {
  if (alerts.length === 0) {
    return (
      <div
        style={{
          textAlign: 'center',
          padding: '40px 20px',
          color: 'var(--mp-text-3)',
        }}
      >
        <div style={{ fontSize: '14px', fontWeight: 600 }}>No active alerts</div>
        <div style={{ fontSize: '12px', marginTop: '4px' }}>Community is running smoothly</div>
      </div>
    );
  }

  return (
    <div id="alert-feed" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {alerts.map((alert, i) => {
        const sev = SEV_STYLE[alert.severity] ?? SEV_STYLE['info']!;
        return (
          <div
            key={alert.id}
            className="mp-fade-in"
            style={{
              animationDelay: `${i * 0.05}s`,
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start',
              padding: '12px 14px',
              background: sev.bg,
              border: `1px solid ${sev.border}`,
              borderRadius: '12px',
              cursor: alert.link ? 'pointer' : 'default',
              transition: 'border-color 0.15s ease',
            }}
            onClick={() => alert.link && window.open(alert.link, '_blank')}
          >
            {/* Severity dot */}
            <div style={{ paddingTop: '3px', flexShrink: 0 }}>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: sev.dot,
                  boxShadow: `0 0 6px ${sev.dot}`,
                }}
              />
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: sev.dot,
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                  }}
                >
                  {ALERT_TYPE_LABELS[alert.type]}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginLeft: 'auto' }}>
                  {relativeTime(alert.timestamp)}
                </span>
              </div>
              <div style={{ fontSize: '13px', color: 'var(--mp-text-2)', lineHeight: 1.4 }}>
                {alert.message}
              </div>
              {alert.link && (
                <div
                  style={{
                    marginTop: '6px',
                    fontSize: '11px',
                    color: '#06b6d4',
                    fontWeight: 600,
                  }}
                >
                  View posts
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
