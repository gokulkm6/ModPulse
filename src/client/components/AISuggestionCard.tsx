import type { AISuggestion } from '../../shared/api';

type Props = {
  suggestion: AISuggestion;
  onApprove: (postId: string) => void;
  onDismiss: (postId: string) => void;
  compact?: boolean;
};

const CATEGORY_COLORS: Record<AISuggestion['category'], string> = {
  spam: '#f59e0b',
  brigading: '#ef4444',
  harassment: '#ef4444',
  misinformation: '#f59e0b',
  'off-topic': '#06b6d4',
  'rule-violation': '#8b5cf6',
};

const CATEGORY_LABELS: Record<AISuggestion['category'], string> = {
  spam: 'Spam',
  brigading: 'Pile-on',
  harassment: 'Harassment',
  misinformation: 'False Info',
  'off-topic': 'Off-topic',
  'rule-violation': 'Rule Break',
};

export const AISuggestionCard = ({ suggestion, onApprove, onDismiss, compact = false }: Props) => {
  const color = CATEGORY_COLORS[suggestion.category];
  const categoryLabel = CATEGORY_LABELS[suggestion.category];
  const confidenceColor = suggestion.confidence >= 85 ? '#22d3a5' : suggestion.confidence >= 70 ? '#f59e0b' : '#ef4444';

  return (
    <div
      id={`ai-suggestion-${suggestion.postId}`}
      className="mp-fade-in"
      style={{
        background: `${color}08`,
        border: `1px solid ${color}25`,
        borderRadius: '14px',
        padding: compact ? '12px 14px' : '16px',
        marginBottom: compact ? '8px' : '12px',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', marginBottom: '10px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color,
                textTransform: 'uppercase',
                letterSpacing: '0.6px',
              }}
            >
              Smart Suggestion · {categoryLabel}
            </span>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: confidenceColor,
                background: `${confidenceColor}12`,
                padding: '2px 7px',
                borderRadius: '50px',
                border: `1px solid ${confidenceColor}25`,
              }}
            >
              {suggestion.confidence}% match
            </span>
            <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginLeft: 'auto' }}>
              {suggestion.reportCount} reports
            </span>
          </div>
          <div
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--mp-text)',
              marginTop: '3px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {suggestion.postTitle}
          </div>
        </div>
      </div>

      {/* Removal reason */}
      <div
        style={{
          background: 'rgba(255,255,255,0.04)',
          borderRadius: '10px',
          padding: '10px 12px',
          marginBottom: '8px',
        }}
      >
        <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
          Why to remove
        </div>
        <div style={{ fontSize: '13px', color: 'var(--mp-text)', fontWeight: 600 }}>
          {suggestion.removalReason}
        </div>
      </div>

      {/* Mod note */}
      {!compact && (
        <div
          style={{
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '10px',
            padding: '10px 12px',
            marginBottom: '10px',
            borderLeft: `3px solid ${color}40`,
          }}
        >
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>
            Note to add
          </div>
          <div style={{ fontSize: '12px', color: 'var(--mp-text-2)', lineHeight: 1.5 }}>
            {suggestion.modNote}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          id={`ai-approve-${suggestion.postId}`}
          className="mp-btn mp-btn-primary"
          style={{ flex: 1, fontSize: '12px', padding: '8px 12px' }}
          onClick={() => onApprove(suggestion.postId)}
        >
          Apply this action
        </button>
        <button
          id={`ai-dismiss-${suggestion.postId}`}
          className="mp-btn mp-btn-ghost"
          style={{ fontSize: '12px', padding: '8px 12px' }}
          onClick={() => onDismiss(suggestion.postId)}
        >
          Not now
        </button>
      </div>
    </div>
  );
};
