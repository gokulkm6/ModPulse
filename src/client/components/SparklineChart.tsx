import { useState } from 'react';
import type { VelocityPoint } from '../../shared/api';

type Props = {
  data24h: VelocityPoint[];
  data7d?: VelocityPoint[];
  height?: number;
  showSpikes?: boolean;
};

type Range = '24h' | '7d';

function buildPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return '';
  const first = points[0];
  if (!first) return '';
  let d = `M ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    if (!prev || !curr) continue;
    const cpx = (prev.x + curr.x) / 2;
    d += ` C ${cpx} ${prev.y}, ${cpx} ${curr.y}, ${curr.x} ${curr.y}`;
  }
  return d;
}

export const SparklineChart = ({ data24h, data7d, height = 90, showSpikes = false }: Props) => {
  const [range, setRange] = useState<Range>('24h');

  const rawData = range === '7d' && data7d ? data7d : data24h;

  // Downsample 7d to ~48 points for visual clarity
  const data = range === '7d' && rawData.length > 60
    ? rawData.filter((_, i) => i % 3 === 0)
    : rawData;

  if (data.length === 0) return null;

  const width = 320;
  const padX = 8;
  const padY = 10;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;

  const maxPosts = Math.max(...data.map((d) => d.posts), 1);
  const minPosts = Math.min(...data.map((d) => d.posts), 0);
  const range_ = maxPosts - minPosts || 1;

  const toX = (i: number) => padX + (i / (data.length - 1)) * chartW;
  const toY = (v: number) => padY + chartH - ((v - minPosts) / range_) * chartH;

  const pts = data.map((d, i) => ({ x: toX(i), y: toY(d.posts) }));
  const path = buildPath(pts);

  // Rolling average line
  const windowSize = range === '7d' ? 12 : 4;
  const avgPts = data.map((_, i) => {
    const window = data.slice(Math.max(0, i - windowSize), i + 1);
    const avg = window.reduce((s, d) => s + d.posts, 0) / window.length;
    return { x: toX(i), y: toY(avg) };
  });
  const avgPath = buildPath(avgPts);

  // Area gradient fill
  const areaPath = path + ` L ${toX(data.length - 1)} ${padY + chartH} L ${padX} ${padY + chartH} Z`;

  // Spike markers
  const spikes = showSpikes
    ? data.map((d, i) => ({ ...d, x: toX(i), y: toY(d.posts) })).filter((d) => d.isSpike)
    : [];

  // X-axis labels (sample a few)
  const labelIdxs = range === '7d'
    ? [0, Math.floor(data.length * 0.25), Math.floor(data.length * 0.5), Math.floor(data.length * 0.75), data.length - 1]
    : [0, Math.floor(data.length * 0.33), Math.floor(data.length * 0.66), data.length - 1];

  const spikeCount = data.filter((d) => d.isSpike).length;

  return (
    <div>
      {/* Range toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
        <div style={{ fontSize: '11px', color: 'var(--mp-text-3)' }}>
          {spikeCount > 0 ? (
            <span style={{ color: '#ef4444', fontWeight: 700 }}>{spikeCount} spike{spikeCount !== 1 ? 's' : ''} detected</span>
          ) : (
            <span style={{ color: '#22d3a5', fontWeight: 600 }}>No spikes detected</span>
          )}
        </div>
        {data7d && (
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['24h', '7d'] as Range[]).map((r) => (
              <button
                key={r}
                id={`range-toggle-${r}`}
                onClick={() => setRange(r)}
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: '50px',
                  border: `1px solid ${range === r ? '#22d3a5' : 'rgba(255,255,255,0.1)'}`,
                  background: range === r ? 'rgba(34,211,165,0.12)' : 'transparent',
                  color: range === r ? '#22d3a5' : 'var(--mp-text-3)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* SVG chart */}
      <div style={{ width: '100%', overflowX: 'hidden' }}>
        <svg
          id="sparkline-svg"
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          height={height}
          preserveAspectRatio="none"
          style={{ display: 'block' }}
        >
          <defs>
            <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3a5" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#22d3a5" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Area fill */}
          <path d={areaPath} fill="url(#sparkline-grad)" />

          {/* Rolling avg dashed line */}
          <path
            d={avgPath}
            fill="none"
            stroke="rgba(245,158,11,0.5)"
            strokeWidth="1.5"
            strokeDasharray="4,4"
          />

          {/* Main line */}
          <path
            d={path}
            fill="none"
            stroke="#22d3a5"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="mp-sparkline-draw"
          />

          {/* Spike markers */}
          {spikes.map((s, i) => (
            <g key={i}>
              <circle cx={s.x} cy={s.y} r="5" fill="#ef4444" opacity="0.9" />
              <circle cx={s.x} cy={s.y} r="9" fill="none" stroke="#ef4444" strokeWidth="1.5" opacity="0.4" />
            </g>
          ))}
        </svg>
      </div>

      {/* X-axis labels */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
        {labelIdxs.map((idx) => {
          const d = data[idx];
          return d ? (
            <span key={idx} style={{ fontSize: '9px', color: 'var(--mp-text-3)' }}>
              {d.label}
            </span>
          ) : null;
        })}
      </div>

      {/* Legend */}
      <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginTop: '8px', display: 'flex', gap: '14px' }}>
        <span style={{ color: '#ef4444' }}>Spike (&gt;2× avg)</span>
        <span style={{ color: 'rgba(245,158,11,0.7)' }}>Rolling avg</span>
        {range === '7d' && <span style={{ color: 'var(--mp-text-3)' }}>Hourly · 7 days</span>}
      </div>
    </div>
  );
};
