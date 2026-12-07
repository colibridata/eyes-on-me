import { createContext, useContext, useMemo, useState } from 'react';
import { MEMBERS } from './admin/data.js';

// Demo-only shared state so the leadership dashboard and the member app talk to each other.
// In the real build this is the `announcements` + `announcement_receipts` tables in Supabase,
// kept live in the app with Supabase Realtime. Alerts are in-app only.

const ME = { name: 'Marcus R.', region: 'East Houston', groups: ['Everyone', 'All initiated members', 'East Houston'] };

const INITIAL = [
  { id: 'a1', title: 'Winter initiation: white shirt sizes due Friday', body: 'Graduates of the fall cohort — confirm your size in your profile so we can order.', from: 'Regional leaders', date: 'Nov 28', important: true, audience: 'Fall 2026 graduates', sent: 11, acked: 7, read: false, ackedByMe: false, reminders: 0, lang: 'EN + ES', toMe: true },
  { id: 'a4', title: 'Thanksgiving outreach recap — 38 professions of faith', body: 'Every region showed up this month. Thank you for going. Keep going.', from: 'Tre Nine', date: 'Nov 30', important: false, audience: 'Everyone', sent: 168, acked: 131, read: false, ackedByMe: false, reminders: 0, lang: 'EN + ES', toMe: true },
  { id: 'a2', title: 'Updated covenant (v2) ready to sign', body: 'The updated covenant is ready to review and sign under Agreements. Your previously signed version stays on file.', from: 'DTS Leadership', date: 'Nov 20', important: true, audience: 'All initiated members', sent: 144, acked: 118, read: true, ackedByMe: true, reminders: 0, lang: 'EN + ES', toMe: true },
  { id: 'a3', title: 'Session 8 slides are in Resources', body: 'Slides and the refresher video are ready for trainers.', from: 'Luis Garza', date: 'Nov 19', important: false, audience: 'Trainers', sent: 12, acked: 10, read: false, ackedByMe: false, reminders: 0, lang: 'EN', toMe: false },
];

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [list, setList] = useState(INITIAL);
  // Leader-side alerts: which ones a leader has seen, plus live activity from members.
  const [seen, setSeen] = useState({});
  const [activity, setActivity] = useState([]);
  // Members are shared so a role change on the Members page shows up in Settings → Team & roles.
  const [members, setMembers] = useState(() => MEMBERS.map((m) => ({ ...m, leads: m.role === 'Regional leader' ? m.region : null, rotation: m.role === 'Trainer', history: [] })));

  const api = useMemo(() => {
    const patch = (id, fn) => setList((l) => l.map((a) => (a.id === id ? { ...a, ...fn(a) } : a)));
    return {
      list,
      mine: list.filter((a) => a.toMe),
      seen,
      activity,
      members,
      setMembers,
      markSeen: (ids) => setSeen((s) => ({ ...s, ...Object.fromEntries([].concat(ids).map((i) => [i, true])) })),
      markRead: (id) => patch(id, () => ({ read: true })),
      acknowledge: (id) => {
        const a = list.find((x) => x.id === id);
        if (a && !a.ackedByMe) {
          setActivity((ev) => [{ id: 'ack-' + id, kind: 'Activity', page: 'announcements', title: `${ME.name} acknowledged “${a.title}”`, meta: `${ME.region} · just now` }, ...ev]);
        }
        patch(id, (x) => ({ read: true, ackedByMe: true, acked: x.ackedByMe ? x.acked : x.acked + 1 }));
      },
      remind: (id) => patch(id, (a) => ({ reminders: a.reminders + 1, ...(a.toMe && !a.ackedByMe ? { read: false } : {}) })),
      publish: (a) => setList((l) => [{
        id: 'n' + Date.now(), from: 'You', date: 'Just now', acked: 0, read: false, ackedByMe: false, reminders: 0,
        sent: a.audience === 'Everyone' ? 168 : 40, toMe: ME.groups.includes(a.audience), ...a,
      }, ...l]),
    };
  }, [list, seen, activity, members]);

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  return useContext(Ctx);
}

// What needs the member's attention: unread, or important and not yet acknowledged.
export const needsMe = (a) => !a.read || (a.important && !a.ackedByMe);
