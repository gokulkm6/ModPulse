import { useState } from 'react';
import type { ShiftNote } from '../../shared/api';

type Props = {
  notes: ShiftNote[];
  onPost: (message: string, threadsToWatch: string[]) => Promise<void>;
  currentUser: string;
};

function relTime(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 60000);
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m ago`;
  const h = Math.floor(diff / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

const scoreColor = (score: number) =>
  score >= 70 ? '#22d3a5' : score >= 40 ? '#f59e0b' : '#ef4444';

export const ShiftHandoff = ({ notes, onPost, currentUser }: Props) => {
  const [message, setMessage] = useState('');
  const [threads, setThreads] = useState('');
  const [posting, setPosting] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const handlePost = async () => {
    if (!message.trim()) return;
    setPosting(true);
    try {
      const threadList = threads.split('\n').map((t) => t.trim()).filter(Boolean);
      await onPost(message.trim(), threadList);
      setMessage('');
      setThreads('');
      setShowForm(false);
    } finally {
      setPosting(false);
    }
  };

  return (
    <div id="shift-handoff">
      {/* Latest note highlight (shown even if form is closed) */}
      {notes[0] && (
        <div
          className="mp-fade-in"
          style={{
            background: 'rgba(34,211,165,0.06)',
            border: '1px solid rgba(34,211,165,0.2)',
            borderRadius: '14px',
            padding: '14px',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
            <div className="mp-live-dot" />
            <span style={{ fontSize: '11px', fontWeight: 700, color: '#22d3a5', textTransform: 'uppercase', letterSpacing: '0.6px' }}>
              Latest Handoff Note
            </span>
            <span style={{ fontSize: '10px', color: 'var(--mp-text-3)', marginLeft: 'auto' }}>
              {relTime(notes[0].timestamp)}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--mp-text)' }}>{notes[0].author}</span>
            <span
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: scoreColor(notes[0].healthScoreAtHandoff),
                background: `${scoreColor(notes[0].healthScoreAtHandoff)}12`,
                padding: '2px 8px',
                borderRadius: '50px',
              }}
            >
              Health: {notes[0].healthScoreAtHandoff}
            </span>
            <span style={{ fontSize: '10px', color: '#f59e0b' }}>
              {notes[0].alertCount} alert{notes[0].alertCount !== 1 ? 's' : ''}
            </span>
          </div>
          <p style={{ fontSize: '13px', color: 'var(--mp-text-2)', lineHeight: 1.5, margin: 0 }}>
            {notes[0].message}
          </p>
          {notes[0].threadsToWatch.length > 0 && (
            <div style={{ marginTop: '10px' }}>
              <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '6px' }}>
                Threads to watch
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {notes[0].threadsToWatch.map((t, i) => (
                  <div
                    key={i}
                    style={{
                      fontSize: '12px',
                      color: 'var(--mp-text-2)',
                      background: 'rgba(245,158,11,0.08)',
                      border: '1px solid rgba(245,158,11,0.2)',
                      borderRadius: '8px',
                      padding: '5px 10px',
                    }}
                  >
                    {t}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Post new note button */}
      {!showForm ? (
        <button
          id="handoff-log-btn"
          className="mp-btn mp-btn-ghost"
          style={{ width: '100%', fontSize: '13px', padding: '10px' }}
          onClick={() => setShowForm(true)}
        >
          Log shift handoff note
        </button>
      ) : (
        <div
          className="mp-card mp-fade-in"
          style={{ padding: '14px' }}
        >
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--mp-text)', marginBottom: '10px' }}>
            Shift handoff note — {currentUser}
          </div>
          <textarea
            id="handoff-message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="What should the next mod know? (active threats, threads to watch, ongoing situations...)"
            style={{
              width: '100%',
              minHeight: '80px',
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '10px',
              color: 'var(--mp-text)',
              fontSize: '13px',
              padding: '10px',
              resize: 'vertical',
              fontFamily: 'Inter, sans-serif',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ marginTop: '8px', marginBottom: '10px' }}>
            <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', marginBottom: '6px' }}>
              Threads to watch (one per line):
            </div>
            <textarea
              id="handoff-threads"
              value={threads}
              onChange={(e) => setThreads(e.target.value)}
              placeholder="Weekly megathread&#10;Hot controversy post&#10;..."
              style={{
                width: '100%',
                minHeight: '50px',
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '10px',
                color: 'var(--mp-text)',
                fontSize: '12px',
                padding: '8px 10px',
                resize: 'vertical',
                fontFamily: 'Inter, sans-serif',
                outline: 'none',
                boxSizing: 'border-box',
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              id="handoff-post-btn"
              className="mp-btn mp-btn-primary"
              style={{ flex: 1, fontSize: '13px', padding: '9px' }}
              onClick={handlePost}
              disabled={posting || !message.trim()}
            >
              {posting ? 'Posting...' : 'Post handoff note'}
            </button>
            <button
              className="mp-btn mp-btn-ghost"
              style={{ fontSize: '13px', padding: '9px 14px' }}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* History */}
      {notes.length > 1 && (
        <div style={{ marginTop: '14px' }}>
          <div style={{ fontSize: '11px', color: 'var(--mp-text-3)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
            Previous Notes
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {notes.slice(1, 5).map((note, i) => (
              <div
                key={note.id}
                className="mp-fade-in"
                style={{
                  animationDelay: `${i * 0.07}s`,
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '12px',
                  padding: '10px 12px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--mp-text)' }}>{note.author}</span>
                  <span style={{ fontSize: '10px', color: scoreColor(note.healthScoreAtHandoff), marginLeft: 'auto' }}>
                    Score {note.healthScoreAtHandoff} · {relTime(note.timestamp)}
                  </span>
                </div>
                <p style={{ fontSize: '12px', color: 'var(--mp-text-3)', margin: 0, lineHeight: 1.4 }}>
                  {note.message.length > 120 ? note.message.slice(0, 120) + '…' : note.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
