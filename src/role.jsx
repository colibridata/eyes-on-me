import { createContext, useContext } from 'react';
import { usePref } from './theme.js';

// Demo-only "view as" switch. In the real build the role comes from the signed-in
// user's profile, and Supabase row-level security enforces the same limits.
export const ROLES = [
  {
    id: 'member', label: 'Member', short: 'DTS',
    who: 'Initiated DTS member', initials: 'MR', person: 'Marcus R.',
    dashboard: [], lockedRegion: null, disciples: false,
  },
  {
    id: 'paul', label: 'Paul', short: 'DTS · Paul',
    who: 'Member discipling Timothys', initials: 'MR', person: 'Marcus R.',
    dashboard: [], lockedRegion: null, disciples: true,
  },
  {
    id: 'trainer', label: 'Trainer', short: 'Trainer',
    who: 'In the trainer rotation', initials: 'LG', person: 'Luis G.',
    dashboard: ['training', 'events', 'announcements'], lockedRegion: null, disciples: true,
  },
  {
    id: 'leader', label: 'Regional leader', short: 'Regional leader',
    who: 'East Houston only', initials: 'RA', person: 'Rosa A.',
    dashboard: ['', 'members', 'outreach', 'discipleship', 'training', 'events', 'announcements'], lockedRegion: 'east', disciples: true,
  },
  {
    id: 'exec', label: 'Executive / Admin', short: 'Executive',
    who: 'All regions, all settings', initials: 'JC', person: 'Executive',
    dashboard: ['', 'members', 'outreach', 'discipleship', 'training', 'events', 'announcements', 'settings'], lockedRegion: null, disciples: true,
  },
];

const Ctx = createContext(null);

export function RoleProvider({ children }) {
  const [id, setId] = usePref('dts-role', 'exec');
  const role = ROLES.find((r) => r.id === id) || ROLES[4];
  return <Ctx.Provider value={{ role, setRole: setId }}>{children}</Ctx.Provider>;
}

export function useRole() {
  return useContext(Ctx);
}

// Region a page should be limited to (regional leaders), or null for all regions.
export function useScope() {
  return useContext(Ctx).role.lockedRegion;
}
