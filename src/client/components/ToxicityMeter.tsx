import type { ToxicityData } from '../../shared/api';

type Props = {
  data: ToxicityData;
};

const TrendArrow = ({ trend, delta }: { trend: ToxicityData['trend']; delta: number }) => {
  const cls = trend === 'up' ? 'mp-trend-up' : trend === 'down' ? 'mp-trend-down' : 'mp-trend-stable';
  const label =
    trend === 'up'
      ? `Up ${Math.abs(delta)}%`
      : trend === 'down'
        ? `Down ${Math.abs(delta)}%`
        : 'Stable';
  return (
    <span className={cls} style={{ fontSize: '12px', fontWeight: 700 }}>
      {label}
    </span>
  );
};

export const ToxicityMeter = ({ data }: Props) => {
  const { reportedPercent, removedAfterReportPercent, approvedAfterReportPercent, trend, trendDelta } = data;

  const meterColor =
    reportedPercent < 15 ? '#22d3a5' :
    reportedPercent < 30 ? '#f59e0b' :
    '#ef4444';

  const meterGlow =
    reportedPercent < 15 ? 'rgba(34,211,165,0.4)' :
    reportedPercent < 30 ? 'rgba(245,158,11,0.4)' :
    'rgba(239,68,68,0.4)';

  return (
    <div id="toxicity-meter" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Report rate bar */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--mp-text-2)' }}>
            Report Rate
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <TrendArrow trend={trend} delta={trendDelta} />
            <span style={{ fontSize: '16px', fontWeight: 800, color: meterColor }}>
              {reportedPercent.toFixed(1)}%
            </span>
          </div>
        </div>
        <div
          style={{
            height: '8px',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '50px',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${Math.min(reportedPercent, 100)}%`,
              background: `linear-gradient(90deg, ${meterColor} 0%, ${meterColor}cc 100%)`,
              borderRadius: '50px',
              boxShadow: `0 0 8px ${meterGlow}`,
              transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
          <span style={{ fontSize: '10px', color: 'var(--mp-text-3)' }}>0% — All clear</span>
          <span style={{ fontSize: '10px', color: 'var(--mp-text-3)' }}>50%+ — Take action</span>
        </div>
      </div>

      {/* Outcome breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <div
          style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '10px',
            padding: '10px 12px',
          }}
        >
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#ef4444' }}>
            {removedAfterReportPercent.toFixed(0)}%
          </div>
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginTop: '2px', fontWeight: 500 }}>
            Posts removed
          </div>
        </div>
        <div
          style={{
            background: 'rgba(34,211,165,0.08)',
            border: '1px solid rgba(34,211,165,0.2)',
            borderRadius: '10px',
            padding: '10px 12px',
          }}
        >
          <div style={{ fontSize: '18px', fontWeight: 800, color: '#22d3a5' }}>
            {approvedAfterReportPercent.toFixed(0)}%
          </div>
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginTop: '2px', fontWeight: 500 }}>
            Posts kept
          </div>
        </div>
      </div>
    </div>
  );
};
