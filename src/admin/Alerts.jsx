import { useState } from 'react';
import { sx } from '../sx.js';
import { useStore } from '../store.jsx';
import { Drawer, Pill } from './ui.jsx';
import { useRole } from '../role.jsx';

// Standing alerts for leaders. In the real build each one is a query (see BUILD-PLAN.md).
const STANDING = [
  { id: 'app-okafor', kind: 'Applicant', tone: 'purple', page: 'members', title: 'New training application — Daniel Okafor', meta: 'Public site · East Houston · 2 days ago' },
  { id: 'fu-48h', kind: 'Follow-up', tone: 'amber', page: 'outreach', title: '2 people waiting for follow-up over 48 hours', meta: 'Opted in after a gospel share' },
  { id: 'inactive', kind: 'Care', tone: 'amber', page: 'members', title: '2 members inactive 30+ days', meta: 'Brianna Lopez, Chris Hall' },
  { id: 'trainer-8', kind: 'Training', tone: 'gray', page: 'training', title: 'Session 8 needs a backup trainer', meta: 'Thu Jan 21 · 6 eligible in the rotation' },
  { id: 'pairs-behind', kind: 'Discipleship', tone: 'blue', page: 'discipleship', title: '3 Paul/Timothy pairs haven’t met this week', meta: 'East Houston, Southwest, El Paso' },
];

export function useLeaderAlerts() {
  const store = useStore();
  const ann = store.list
    .filter((a) => a.important && a.sent - a.acked > 0)
    .map((a) => {
      const missing = a.sent - a.acked;
      return {
        id: `ann-${a.id}-${missing}-${a.reminders}`,
        kind: 'Announcement', tone: 'amber', page: 'announcements',
        title: `${missing} ${missing === 1 ? 'person hasn’t' : 'people haven’t'} acknowledged “${a.title}”`,
        meta: a.reminders > 0 ? `Reminder sent · ${a.audience}` : `${a.audience} · sent ${a.date}`,
      };
    });
  const activity = store.activity.map((e) => ({ ...e, tone: 'green' }));
  const { role } = useRole();
  const all = [...activity, ...ann, ...STANDING].filter((a) => role.dashboard.includes(a.page === 'reports' ? '' : a.page));
  const unread = all.filter((a) => !store.seen[a.id]);
  return { all, unread, markSeen: store.markSeen, seen: store.seen };
}

export default function AlertsBell() {
  const [open, setOpen] = useState(false);
  const { all, unread, markSeen, seen } = useLeaderAlerts();
  const n = unread.length;

  const go = (a) => {
    markSeen(a.id);
    setOpen(false);
    window.location.hash = '#/admin/' + a.page;
  };

  return (
    <>
      <button onClick={() => setOpen(true)} aria-label={`Alerts${n ? ` (${n} unread)` : ''}`} className="admin-bell">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
        {n > 0 && <span key={n} className="pop">{n}</span>}
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Alerts">
        <div style={sx('display:flex;align-items:center;gap:10px')}>
          <span style={sx('font-size:13px;color:var(--muted);flex:1')}>{n ? `${n} unread` : 'You’re all caught up.'}</span>
          {n > 0 && <button onClick={() => markSeen(unread.map((a) => a.id))} style={sx('background:none;border:none;color:var(--green-text);font-weight:600;font-size:13px;min-height:36px')}>Mark all as read</button>}
        </div>
        {all.map((a) => {
          const isNew = !seen[a.id];
          return (
            <button key={a.id} onClick={() => go(a)} style={sx('display:flex;flex-direction:column;gap:6px;text-align:left;padding:14px;border-radius:14px;color:var(--text);' + (isNew ? 'background:var(--surface);border:1.5px solid #15803D' : 'background:var(--surface-2);border:1.5px solid transparent'))}>
              <span style={sx('display:flex;align-items:center;gap:8px;width:100%')}>
                {isNew && <span style={sx('width:8px;height:8px;border-radius:999px;background:#DC2626;flex-shrink:0')} aria-label="Unread" />}
                <Pill tone={a.tone}>{a.kind}</Pill>
                <span style={sx('margin-left:auto;font-size:12px;color:var(--green-text);font-weight:600')}>Open →</span>
              </span>
              <span style={sx('font-size:14px;' + (isNew ? 'font-weight:700' : 'font-weight:500'))}>{a.title}</span>
              <span style={sx('font-size:12px;color:var(--muted)')}>{a.meta}</span>
            </button>
          );
        })}
      </Drawer>
    </>
  );
}
