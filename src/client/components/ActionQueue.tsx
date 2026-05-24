import type { ActionQueueItem } from '../../shared/api';
import { AISuggestionCard } from './AISuggestionCard';

type Props = {
  items: ActionQueueItem[];
  onApproveAI: (postId: string) => void;
  onDismissAI: (postId: string) => void;
};

const SEV_COLORS = {
  critical: { color: '#ef4444', bg: 'rgba(239,68,68,0.08)', border: 'rgba(239,68,68,0.22)', dot: '#ef4444' },
  high:     { color: '#f59e0b', bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.22)', dot: '#f59e0b' },
  medium:   { color: '#8b5cf6', bg: 'rgba(139,92,246,0.08)', border: 'rgba(139,92,246,0.22)', dot: '#8b5cf6' },
  low:      { color: '#06b6d4', bg: 'rgba(6,182,212,0.08)', border: 'rgba(6,182,212,0.22)', dot: '#06b6d4' },
};

export const ActionQueue = ({ items, onApproveAI, onDismissAI }: Props) => {
  if (items.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--mp-text-3)' }}>
        <div style={{ fontSize: '14px', fontWeight: 700, color: 'var(--mp-text)' }}>Queue is clear</div>
        <div style={{ fontSize: '12px', marginTop: '6px' }}>No posts need review right now</div>
      </div>
    );
  }

  return (
    <div id="action-queue" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {items.map((item, i) => {
        const sev = SEV_COLORS[item.severityLabel];
        return (
          <div
            key={item.id}
            className="mp-fade-in"
            style={{
              animationDelay: `${i * 0.06}s`,
              background: sev.bg,
              border: `1px solid ${sev.border}`,
              borderRadius: '14px',
              padding: '12px 14px',
            }}
          >
            {/* Top row: severity + report count + time */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <div
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: sev.dot,
                  boxShadow: `0 0 6px ${sev.dot}`,
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  color: sev.color,
                  textTransform: 'uppercase',
                  letterSpacing: '0.6px',
                }}
              >
                {item.severityLabel}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  color: 'var(--mp-text-3)',
                  background: 'rgba(255,255,255,0.05)',
                  padding: '2px 8px',
                  borderRadius: '50px',
                }}
              >
                {item.reportCount} reports · {item.reportReason}
              </span>
              <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginLeft: 'auto' }}>
                {item.timeAgo}
              </span>
            </div>

            {/* Post title */}
            <div
              style={{
                fontSize: '13px',
                fontWeight: 600,
                color: 'var(--mp-text)',
                marginBottom: '4px',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {item.postTitle}
            </div>
            <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginBottom: '10px' }}>
              by {item.author}
            </div>

            {/* Severity bar */}
            <div
              style={{
                height: '3px',
                background: 'rgba(255,255,255,0.06)',
                borderRadius: '50px',
                overflow: 'hidden',
                marginBottom: '10px',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${item.severityScore}%`,
                  background: `linear-gradient(90deg, ${sev.dot}80, ${sev.dot})`,
                  borderRadius: '50px',
                  transition: 'width 1s ease',
                }}
              />
            </div>

            {/* AI Suggestion if available */}
            {item.aiSuggestion && (
              <AISuggestionCard
                suggestion={item.aiSuggestion}
                onApprove={onApproveAI}
                onDismiss={onDismissAI}
                compact
              />
            )}

            {/* Direct link */}
            {!item.aiSuggestion && (
              <button
                className="mp-btn mp-btn-ghost"
                style={{ width: '100%', fontSize: '12px', padding: '8px' }}
                onClick={() => window.open(item.postUrl, '_blank')}
              >
                Open post for manual review
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};
