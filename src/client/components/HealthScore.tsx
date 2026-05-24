import { useEffect, useRef } from 'react';

type Props = {
  score: number;
  status: 'healthy' | 'watch' | 'alert';
  size?: number;
  showLabel?: boolean;
  animated?: boolean;
};

const STATUS_COLOR: Record<string, string> = {
  healthy: '#22d3a5',
  watch:   '#f59e0b',
  alert:   '#ef4444',
};

const STATUS_LABEL: Record<string, string> = {
  healthy: 'Healthy',
  watch:   'Watch',
  alert:   'Alert',
};

export const HealthScore = ({ score, status, size = 140, showLabel = true, animated = true }: Props) => {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = 52;
  const circumference = 2 * Math.PI * radius; // ~326.7
  const offset = circumference - (score / 100) * circumference;
  const color = STATUS_COLOR[status] ?? '#22d3a5';

  useEffect(() => {
    const el = circleRef.current;
    if (!el || !animated) return;
    el.style.strokeDashoffset = String(circumference);
    el.style.transition = 'none';
    // Force reflow
    void el.getBoundingClientRect();
    el.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(0.16, 1, 0.3, 1) 0.3s, stroke 0.4s ease';
    el.style.strokeDashoffset = String(offset);
  }, [score, circumference, offset, animated]);

  return (
    <div
      id="health-score-widget"
      style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}
    >
      {/* Pulse rings behind the score */}
      {status === 'alert' && (
        <>
          <div
            className="mp-pulse-ring"
            style={{
              width: size,
              height: size,
              border: `2px solid ${color}`,
              opacity: 0.4,
              animationDelay: '0s',
            }}
          />
          <div
            className="mp-pulse-ring"
            style={{
              width: size,
              height: size,
              border: `2px solid ${color}`,
              opacity: 0.3,
              animationDelay: '0.7s',
            }}
          />
        </>
      )}

      <svg
        width={size}
        height={size}
        viewBox="0 0 120 120"
        style={{ transform: 'rotate(-90deg)' }}
      >
        {/* Track */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth="10"
        />
        {/* Glow filter */}
        <defs>
          <filter id="score-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {/* Progress arc */}
        <circle
          ref={circleRef}
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={animated ? circumference : offset}
          filter="url(#score-glow)"
          style={animated ? undefined : { strokeDashoffset: offset }}
        />
      </svg>

      {/* Center content */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
        }}
      >
        <span
          style={{
            fontSize: size * 0.24,
            fontWeight: 900,
            color,
            lineHeight: 1,
            letterSpacing: '-1px',
          }}
        >
          {score}
        </span>
        {showLabel && (
          <span
            style={{
              fontSize: size * 0.095,
              fontWeight: 600,
              color,
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            {STATUS_LABEL[status]}
          </span>
        )}
      </div>
    </div>
  );
};
