type Props = {
  subredditName: string;
};

type Action = {
  id: string;
  label: string;
  description: string;
  url: string;
  color: string;
  bg: string;
  border: string;
};

export const QuickActions = ({ subredditName }: Props) => {
  const sub = subredditName && subredditName !== 'unknown' ? subredditName : 'me';

  const actions: Action[] = [
    {
      id: 'qa-modqueue',
      label: 'Mod Queue',
      description: 'Posts awaiting review',
      url: `https://www.reddit.com/r/${sub}/about/modqueue`,
      color: '#ef4444',
      bg: 'rgba(239,68,68,0.07)',
      border: 'rgba(239,68,68,0.2)',
    },
    {
      id: 'qa-modlog',
      label: 'Mod Log',
      description: 'Recent mod actions',
      url: `https://www.reddit.com/r/${sub}/about/log`,
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,0.07)',
      border: 'rgba(139,92,246,0.2)',
    },
    {
      id: 'qa-banned',
      label: 'Ban a User',
      description: 'Manage bans',
      url: `https://www.reddit.com/r/${sub}/about/banned`,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.07)',
      border: 'rgba(245,158,11,0.2)',
    },
    {
      id: 'qa-rules',
      label: 'Sub Rules',
      description: 'Review & edit rules',
      url: `https://www.reddit.com/r/${sub}/about/rules`,
      color: '#06b6d4',
      bg: 'rgba(6,182,212,0.07)',
      border: 'rgba(6,182,212,0.2)',
    },
    {
      id: 'qa-automod',
      label: 'AutoMod Config',
      description: 'Edit auto-moderator',
      url: `https://www.reddit.com/r/${sub}/wiki/config/automoderator`,
      color: '#22d3a5',
      bg: 'rgba(34,211,165,0.07)',
      border: 'rgba(34,211,165,0.2)',
    },
    {
      id: 'qa-new',
      label: 'New Posts',
      description: 'Browse /new',
      url: `https://www.reddit.com/r/${sub}/new`,
      color: '#a78bfa',
      bg: 'rgba(167,139,250,0.07)',
      border: 'rgba(167,139,250,0.2)',
    },
  ];

  return (
    <div id="quick-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
      {actions.map((action) => (
        <button
          key={action.id}
          id={action.id}
          className="mp-fade-in"
          onClick={() => window.open(action.url, '_blank')}
          style={{
            background: action.bg,
            border: `1px solid ${action.border}`,
            borderRadius: '12px',
            padding: '10px 8px',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'transform 0.12s ease, border-color 0.12s ease',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.transform = 'translateY(0)'; }}
        >
          <div style={{ fontSize: '12px', fontWeight: 700, color: action.color, marginBottom: '2px' }}>
            {action.label}
          </div>
          <div style={{ fontSize: '10px', color: 'var(--mp-text-3)', lineHeight: 1.3 }}>
            {action.description}
          </div>
        </button>
      ))}
    </div>
  );
};
