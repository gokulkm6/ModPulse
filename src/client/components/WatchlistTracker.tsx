import { useState } from 'react';
import type { WatchlistEntry } from '../../shared/api';

type Props = {
  entries: WatchlistEntry[];
  onAdd: (username: string) => Promise<void>;
  onRemove: (username: string) => Promise<void>;
};

function relTime(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 60000);
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export const WatchlistTracker = ({ entries, onAdd, onRemove }: Props) => {
  const [inputVal, setInputVal] = useState('');
  const [adding, setAdding] = useState(false);

  const handleAdd = async () => {
    const trimmed = inputVal.trim().replace(/^u\//, '');
    if (!trimmed) return;
    setAdding(true);
    try {
      await onAdd(trimmed);
      setInputVal('');
    } finally {
      setAdding(false);
    }
  };

  const activeCount = entries.filter((e) => e.isActive).length;

  return (
    <div id="watchlist-tracker">
      {/* Stats row */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
        <div
          style={{
            flex: 1,
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '12px',
            padding: '10px 12px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 800, color: '#ef4444' }}>{activeCount}</div>
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '2px' }}>Active</div>
        </div>
        <div
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '12px',
            padding: '10px 12px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '20px', fontWeight: 800, color: 'var(--mp-text)' }}>{entries.length}</div>
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.4px', marginTop: '2px' }}>Total</div>
        </div>
      </div>

      {/* Add user input */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
        <input
          id="watchlist-input"
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && void handleAdd()}
          placeholder="u/username to watch..."
          style={{
            flex: 1,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: '10px',
            color: 'var(--mp-text)',
            fontSize: '13px',
            padding: '9px 12px',
            fontFamily: 'Inter, sans-serif',
            outline: 'none',
          }}
        />
        <button
          id="watchlist-add-btn"
          className="mp-btn mp-btn-primary"
          style={{ fontSize: '12px', padding: '9px 14px', whiteSpace: 'nowrap' }}
          onClick={handleAdd}
          disabled={adding || !inputVal.trim()}
        >
          {adding ? 'Adding...' : 'Add user'}
        </button>
      </div>

      {/* Entry list */}
      {entries.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--mp-text-3)' }}>
          <div style={{ fontSize: '13px' }}>No users on watchlist yet</div>
          <div style={{ fontSize: '11px', marginTop: '4px' }}>Add problem accounts to track their activity</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {entries.map((entry, i) => (
            <div
              key={entry.username}
              className="mp-fade-in"
              style={{
                animationDelay: `${i * 0.06}s`,
                background: entry.isActive
                  ? 'rgba(239,68,68,0.06)'
                  : 'rgba(255,255,255,0.02)',
                border: `1px solid ${entry.isActive ? 'rgba(239,68,68,0.2)' : 'rgba(255,255,255,0.05)'}`,
                borderRadius: '12px',
                padding: '11px 13px',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                }}
              >
                {/* Avatar placeholder */}
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                  borderRadius: '50%',
                  background: entry.isActive
                    ? 'rgba(239,68,68,0.15)'
                    : 'rgba(255,255,255,0.06)',
                  border: `2px solid ${entry.isActive ? '#ef4444' : 'rgba(255,255,255,0.1)'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '14px',
                    flexShrink: 0,
                  }}
                >
                  {entry.username.charAt(0).toUpperCase()}
                </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: entry.isActive ? '#ef4444' : 'var(--mp-text)' }}>
                    {entry.username}
                  </span>
                  {entry.isActive && (
                    <span
                      style={{
                        fontSize: '9px',
                        fontWeight: 700,
                        color: '#ef4444',
                        background: 'rgba(239,68,68,0.12)',
                        padding: '1px 6px',
                        borderRadius: '50px',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      Active
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '12px', color: 'var(--mp-text-3)' }}>
                  {entry.lastActivity}
                </div>
                <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginTop: '2px' }}>
                  Added by {entry.addedBy} · Last seen {relTime(entry.lastActivityAt)}
                </div>
              </div>

              <button
                className="mp-btn mp-btn-ghost"
                style={{ fontSize: '11px', padding: '5px 10px', flexShrink: 0 }}
                onClick={() => void onRemove(entry.username)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
