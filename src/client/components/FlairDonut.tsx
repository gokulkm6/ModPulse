import type { FlairCount } from '../../shared/api';

type Props = {
  flairs: FlairCount[];
  offFlairCount: number;
};

export const FlairDonut = ({ flairs, offFlairCount }: Props) => {
  const size = 160;
  const cx = size / 2;
  const cy = size / 2;
  const outerR = 65;
  const innerR = 44;

  // Build donut segments using SVG paths
  const buildSegments = () => {
    const segments: { path: string; color: string; flair: string; percent: number }[] = [];
    let startAngle = -90; // start at top

    for (const flair of flairs) {
      const angle = (flair.percentage / 100) * 360;
      const endAngle = startAngle + angle;

      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const x1 = cx + outerR * Math.cos(toRad(startAngle));
      const y1 = cy + outerR * Math.sin(toRad(startAngle));
      const x2 = cx + outerR * Math.cos(toRad(endAngle));
      const y2 = cy + outerR * Math.sin(toRad(endAngle));
      const ix1 = cx + innerR * Math.cos(toRad(endAngle));
      const iy1 = cy + innerR * Math.sin(toRad(endAngle));
      const ix2 = cx + innerR * Math.cos(toRad(startAngle));
      const iy2 = cy + innerR * Math.sin(toRad(startAngle));

      const largeArc = angle > 180 ? 1 : 0;

      const path =
        `M ${x1} ${y1}` +
        ` A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2}` +
        ` L ${ix1} ${iy1}` +
        ` A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2}` +
        ' Z';

      segments.push({ path, color: flair.color, flair: flair.flair, percent: flair.percentage });
      startAngle = endAngle;
    }

    return segments;
  };

  const segments = buildSegments();

  return (
    <div id="flair-donut" style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
      {/* Donut SVG */}
      <div style={{ flexShrink: 0, position: 'relative' }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="mp-scale-in"
        >
          <defs>
          {segments.map((_s, i) => (
            <filter key={i} id={`flair-glow-${i}`}>
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          ))}
        </defs>
          {segments.map((seg, i) => (
            <path
              key={i}
              d={seg.path}
              fill={seg.color}
              opacity="0.9"
              stroke="var(--mp-bg)"
              strokeWidth="2"
              className="mp-fade-in"
              style={{ animationDelay: `${i * 0.07}s`, cursor: 'default' }}
            />
          ))}
          {/* Center hole content */}
          <circle cx={cx} cy={cy} r={innerR - 4} fill="var(--mp-card)" />
          <text
            x={cx}
            y={cy - 6}
            textAnchor="middle"
            fontSize="18"
            fontWeight="800"
            fill="var(--mp-text)"
            fontFamily="Inter, sans-serif"
          >
            {flairs.length}
          </text>
          <text
            x={cx}
            y={cy + 10}
            textAnchor="middle"
            fontSize="9"
            fontWeight="600"
            fill="var(--mp-text-3)"
            fontFamily="Inter, sans-serif"
            style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}
          >
            FLAIRS
          </text>
        </svg>
      </div>

      {/* Legend */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '7px', paddingTop: '8px' }}>
        {flairs.map((flair, i) => (
          <div
            key={flair.flair}
            className="mp-fade-in"
            style={{
              animationDelay: `${i * 0.06}s`,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <div
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '3px',
                background: flair.color,
                flexShrink: 0,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: 500,
                    color: 'var(--mp-text-2)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: '100px',
                  }}
                >
                  {flair.flair}
                </span>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--mp-text)', marginLeft: '6px' }}>
                  {flair.percentage.toFixed(0)}%
                </span>
              </div>
              {/* Mini bar */}
              <div
                style={{
                  height: '3px',
                  background: 'rgba(255,255,255,0.06)',
                  borderRadius: '50px',
                  marginTop: '3px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${flair.percentage}%`,
                    background: flair.color,
                    borderRadius: '50px',
                    transition: 'width 1s cubic-bezier(0.16,1,0.3,1)',
                  }}
                />
              </div>
            </div>
          </div>
        ))}

        {/* Off-flair count */}
        {offFlairCount > 0 && (
          <div
            style={{
              marginTop: '8px',
              padding: '8px 10px',
              background: 'rgba(245,158,11,0.08)',
              border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <span style={{ fontSize: '12px', color: '#f59e0b', fontWeight: 600 }}>
              {offFlairCount} posts missing flair
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
