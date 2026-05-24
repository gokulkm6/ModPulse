type Props = {
  score: number;
  status: 'healthy' | 'watch' | 'alert';
  queueCount: number;
  criticalCount: number;
  postsLastHour: number;
  activeWatchlist: number;
  latencyMinutes: number;
  latencyTrend: 'improving' | 'degrading' | 'stable';
};

function getStatusEmoji(status: Props['status'], critical: number): string {
  if (status === 'alert' || critical >= 3) return '🚨';
  if (status === 'watch') return '⚠️';
  return '✅';
}

function buildSummary(props: Props): string {
  const { score, status, queueCount, criticalCount, postsLastHour, activeWatchlist, latencyMinutes, latencyTrend } = props;

  if (status === 'healthy' && queueCount === 0) {
    return `Your community is running smoothly. ${postsLastHour} new post${postsLastHour !== 1 ? 's' : ''} this hour, no action needed right now.`;
  }

  const parts: string[] = [];

  if (criticalCount >= 3) {
    parts.push(`${criticalCount} urgent issues need your attention now.`);
  } else if (criticalCount > 0) {
    parts.push(`${criticalCount} critical issue needs immediate review.`);
  }

  if (queueCount > 0 && criticalCount === 0) {
    parts.push(`${queueCount} post${queueCount !== 1 ? 's are' : ' is'} waiting for a mod decision.`);
  }

  if (latencyTrend === 'degrading' && latencyMinutes > 30) {
    parts.push(`Responses are slow — ${latencyMinutes} min average.`);
  }

  if (activeWatchlist > 0) {
    parts.push(`${activeWatchlist} watched user${activeWatchlist !== 1 ? 's are' : ' is'} currently active.`);
  }

  if (parts.length === 0) {
    parts.push(`Score is ${score} — keep an eye on things.`);
  }

  return parts.join(' ');
}

export const CommunityPulse = (props: Props) => {
  const { score, status } = props;
  const emoji = getStatusEmoji(status, props.criticalCount);
  const summary = buildSummary(props);

  const color =
    status === 'healthy' ? '#22d3a5' :
    status === 'watch'   ? '#f59e0b' :
    '#ef4444';

  const bg =
    status === 'healthy' ? 'rgba(34,211,165,0.05)' :
    status === 'watch'   ? 'rgba(245,158,11,0.05)' :
    'rgba(239,68,68,0.07)';

  const border =
    status === 'healthy' ? 'rgba(34,211,165,0.18)' :
    status === 'watch'   ? 'rgba(245,158,11,0.2)'  :
    'rgba(239,68,68,0.25)';

  return (
    <div
      id="community-pulse"
      className="mp-fade-in"
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: '14px',
        padding: '14px 16px',
        marginBottom: '12px',
        display: 'flex',
        gap: '12px',
        alignItems: 'flex-start',
      }}
    >
      <div style={{ fontSize: '26px', lineHeight: 1, flexShrink: 0, marginTop: '1px' }}>{emoji}</div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, color }}>
            {status === 'healthy' ? 'All good' : status === 'watch' ? 'Keep an eye out' : 'Action needed'}
          </span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 700,
              color,
              background: `${color}12`,
              border: `1px solid ${color}25`,
              padding: '1px 8px',
              borderRadius: '50px',
            }}
          >
            Score: {score}
          </span>
        </div>
        <p style={{ fontSize: '13px', color: 'var(--mp-text-2)', lineHeight: 1.5, margin: 0 }}>
          {summary}
        </p>
      </div>
    </div>
  );
};
