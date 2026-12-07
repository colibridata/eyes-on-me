// Sample data for the clickable demo. Each array maps to a future Supabase table.
export const REGIONS = [
  { id: 'east', name: 'East Houston', leader: 'R. Alvarez', members: 64, w: 0.40 },
  { id: 'sw', name: 'Southwest', leader: 'T. Moore', members: 41, w: 0.27 },
  { id: 'el', name: 'El Paso', leader: 'M. Ortiz', members: 17, w: 0.18 },
  { id: 'bk', name: 'Brookshire', leader: 'L. Garza', members: 22, w: 0.15 },
];
export const REGION_NAME = Object.fromEntries(REGIONS.map((r) => [r.id, r.name]));

export const ROLES = ['DTS', 'LDTS', 'Recon', 'Trainer', 'Regional leader', 'Executive / Admin'];

// What each role can see. Members and Pauls share the member roles; being a Paul is a pairing, not a role.
export const ROLE_INFO = {
  DTS: 'Member app only.',
  LDTS: 'Member app only.',
  Recon: 'Member app, plus Recon accountability.',
  Trainer: 'Member app, plus the dashboard’s Training, Events and Announcements pages.',
  'Regional leader': 'Member app, plus the whole dashboard except Settings, limited to the region they lead.',
  'Executive / Admin': 'Everything, in every region, including Settings and changing anyone’s role.',
};

export const MEMBERS = [
  { id: 1, name: 'Marcus Ramirez', initials: 'MR', region: 'east', role: 'DTS', status: 'Active', lang: 'EN', initiated: 'Mar 2026', paul: 'Andre Williams', timothys: 2, shares: 48, training: 10, lastActive: 2, phone: '(713) 555-0118', zip: '77020', shirt: 'L', covenant: 'v2 signed' },
  { id: 2, name: 'Andre Williams', initials: 'AW', region: 'east', role: 'Recon', status: 'Active', lang: 'EN', initiated: 'Jun 2025', paul: 'Rosa Alvarez', timothys: 4, shares: 61, training: 10, lastActive: 1, phone: '(713) 555-0144', zip: '77011', shirt: 'XL', covenant: 'v2 signed' },
  { id: 3, name: 'Jordan Reyes', initials: 'JR', region: 'east', role: 'DTS', status: 'In training', lang: 'EN', initiated: '—', paul: 'Marcus Ramirez', timothys: 0, shares: 22, training: 4, lastActive: 3, phone: '(713) 555-0172', zip: '77012', shirt: 'M', covenant: 'Not yet' },
  { id: 4, name: 'Tasha Moore', initials: 'TM', region: 'sw', role: 'Regional leader', status: 'Active', lang: 'EN', initiated: 'Sep 2024', paul: '—', timothys: 3, shares: 55, training: 10, lastActive: 2, phone: '(832) 555-0109', zip: '77036', shirt: 'M', covenant: 'v2 signed' },
  { id: 5, name: 'Kevin Tran', initials: 'KT', region: 'sw', role: 'DTS', status: 'Active', lang: 'EN', initiated: 'Dec 2025', paul: 'Tasha Moore', timothys: 1, shares: 30, training: 10, lastActive: 5, phone: '(832) 555-0161', zip: '77074', shirt: 'L', covenant: 'v1 signed' },
  { id: 6, name: 'Luis Garza', initials: 'LG', region: 'bk', role: 'Trainer', status: 'Active', lang: 'ES', initiated: 'Mar 2025', paul: '—', timothys: 3, shares: 39, training: 10, lastActive: 1, phone: '(281) 555-0127', zip: '77423', shirt: 'L', covenant: 'v2 signed' },
  { id: 7, name: 'Daniel Ortiz', initials: 'DO', region: 'el', role: 'DTS', status: 'Active', lang: 'ES', initiated: 'Jun 2026', paul: 'M. Ortiz', timothys: 2, shares: 44, training: 10, lastActive: 4, phone: '(915) 555-0133', zip: '79901', shirt: 'M', covenant: 'v2 signed' },
  { id: 8, name: 'Brianna Lopez', initials: 'BL', region: 'el', role: 'DTS', status: 'Inactive', lang: 'ES', initiated: 'Sep 2026', paul: 'Daniel Ortiz', timothys: 1, shares: 18, training: 10, lastActive: 34, phone: '(915) 555-0190', zip: '79905', shirt: 'S', covenant: 'v2 signed' },
  { id: 9, name: 'Chris Hall', initials: 'CH', region: 'sw', role: 'DTS', status: 'Inactive', lang: 'EN', initiated: 'Mar 2026', paul: 'Kevin Tran', timothys: 0, shares: 9, training: 10, lastActive: 41, phone: '(832) 555-0115', zip: '77099', shirt: 'XL', covenant: 'v1 signed' },
  { id: 10, name: 'Rosa Alvarez', initials: 'RA', region: 'east', role: 'Regional leader', status: 'Active', lang: 'ES', initiated: 'Mar 2024', paul: '—', timothys: 5, shares: 52, training: 10, lastActive: 1, phone: '(713) 555-0101', zip: '77020', shirt: 'M', covenant: 'v2 signed' },
  { id: 11, name: 'Marta Ortiz', initials: 'MO', region: 'el', role: 'Regional leader', status: 'Active', lang: 'ES', initiated: 'Sep 2024', paul: '—', timothys: 3, shares: 47, training: 10, lastActive: 2, phone: '(915) 555-0102', zip: '79901', shirt: 'M', covenant: 'v2 signed' },
  { id: 12, name: 'Daniel Okafor', initials: 'DK', region: 'east', role: 'DTS', status: 'Applicant', lang: 'EN', initiated: '—', paul: '—', timothys: 0, shares: 0, training: 0, lastActive: 2, phone: '(713) 555-0186', zip: '77029', shirt: '—', covenant: 'Not yet' },
  { id: 13, name: 'Tre Nine', initials: 'T9', region: 'east', role: 'Executive / Admin', status: 'Active', lang: 'EN', initiated: 'Founder', paul: '—', timothys: 6, shares: 70, training: 10, lastActive: 1, phone: '(713) 555-0100', zip: '77020', shirt: 'L', covenant: 'v2 signed' },
];

export const SHARES = [
  { id: 's1', date: 'Dec 6', time: '2:14 PM', by: ['Marcus Ramirez', 'Andre Williams'], outcome: 'Profession of faith', contact: 'Jordan P.', zip: '77020', region: 'east', followUp: 'Opted in', status: 'Assigned to Marcus' },
  { id: 's2', date: 'Dec 6', time: '1:40 PM', by: ['Tasha Moore'], outcome: 'Interested', contact: 'Anonymous', zip: '77036', region: 'sw', followUp: '—', status: '—' },
  { id: 's3', date: 'Dec 5', time: '6:05 PM', by: ['Daniel Ortiz'], outcome: 'Profession of faith', contact: 'Luis M.', zip: '79901', region: 'el', followUp: 'Opted in', status: 'Needs follow-up' },
  { id: 's4', date: 'Dec 5', time: '11:20 AM', by: ['Luis Garza'], outcome: 'Already a Christian', contact: 'Anonymous', zip: '77423', region: 'bk', followUp: '—', status: '—' },
  { id: 's5', date: 'Dec 4', time: '4:52 PM', by: ['Rosa Alvarez', 'Marcus Ramirez'], outcome: 'Interested', contact: 'Keisha W.', zip: '77011', region: 'east', followUp: 'Opted in', status: 'Needs follow-up' },
  { id: 's6', date: 'Dec 4', time: '3:10 PM', by: ['Kevin Tran'], outcome: 'Declined', contact: 'Anonymous', zip: '77074', region: 'sw', followUp: '—', status: '—' },
  { id: 's7', date: 'Dec 3', time: '7:30 PM', by: ['Marta Ortiz'], outcome: 'Profession of faith', contact: 'Ana R.', zip: '79905', region: 'el', followUp: 'Opted in', status: 'Connected to church' },
  { id: 's8', date: 'Dec 3', time: '12:15 PM', by: ['Andre Williams'], outcome: 'Undisclosed', contact: 'Anonymous', zip: '77012', region: 'east', followUp: '—', status: '—' },
  { id: 's9', date: 'Dec 2', time: '5:45 PM', by: ['Tasha Moore', 'Chris Hall'], outcome: 'Interested', contact: 'Devon K.', zip: '77081', region: 'sw', followUp: 'Opted in', status: 'Assigned to Tasha' },
  { id: 's10', date: 'Dec 1', time: '10:02 AM', by: ['Daniel Ortiz'], outcome: 'Already a Christian', contact: 'Anonymous', zip: '79901', region: 'el', followUp: '—', status: '—' },
];

export const OUTCOME_TONE = { 'Profession of faith': 'green', Interested: 'amber', 'Already a Christian': 'blue', Declined: 'red', Undisclosed: 'gray' };

export const PAIRS = [
  { id: 'p1', paul: 'Andre Williams', timothy: 'Marcus Ramirez', region: 'east', week: 15, meetings: 19, thisWeek: true, started: 'Aug 2026' },
  { id: 'p2', paul: 'Marcus Ramirez', timothy: 'Jordan Reyes', region: 'east', week: 4, meetings: 5, thisWeek: false, started: 'Nov 2026' },
  { id: 'p3', paul: 'Marcus Ramirez', timothy: 'Kevin T.', region: 'east', week: 9, meetings: 11, thisWeek: true, started: 'Oct 2026' },
  { id: 'p4', paul: 'Tasha Moore', timothy: 'Kevin Tran', region: 'sw', week: 12, meetings: 14, thisWeek: true, started: 'Sep 2026' },
  { id: 'p5', paul: 'Kevin Tran', timothy: 'Chris Hall', region: 'sw', week: 6, meetings: 6, thisWeek: false, started: 'Oct 2026' },
  { id: 'p6', paul: 'Daniel Ortiz', timothy: 'Brianna Lopez', region: 'el', week: 7, meetings: 8, thisWeek: false, started: 'Oct 2026' },
  { id: 'p7', paul: 'Luis Garza', timothy: 'Sam B.', region: 'bk', week: 3, meetings: 3, thisWeek: true, started: 'Nov 2026' },
  { id: 'p8', paul: 'Rosa Alvarez', timothy: 'Andre Williams', region: 'east', week: 15, meetings: 22, thisWeek: true, started: 'Jul 2026' },
];

export const COHORTS = [
  { id: 'c1', name: 'Winter 2027', trainer: 'Luis Garza', backup: 'Tasha Moore', start: 'Jan 4', status: 'Active', session: 7, enrolled: 14,
    roster: [['Jordan Reyes', 6], ['Sam B.', 7], ['Daniel Okafor', 0], ['Keisha W.', 5], ['Devon K.', 6], ['Ana R.', 7], ['Luis M.', 3]] },
  { id: 'c2', name: 'Fall 2026', trainer: 'Tasha Moore', backup: 'Luis Garza', start: 'Sep 7', status: 'Graduating', session: 10, enrolled: 11,
    roster: [['Brianna Lopez', 10], ['Chris Hall', 10], ['Marco P.', 10], ['Tina R.', 10], ['Jay S.', 9]] },
];

export const SESSIONS = ['Why we go', 'Your story', 'The Three Circles', 'Prayer walking', 'Hard questions', 'Follow-up', 'Paul & Timothy', 'Street safety', 'Spirit-led', 'Commissioning'];

export const INITIATION = [
  { name: 'Brianna Lopez', covenant: true, shirt: 'S', approved: true },
  { name: 'Chris Hall', covenant: true, shirt: 'XL', approved: true },
  { name: 'Marco P.', covenant: true, shirt: 'M', approved: false },
  { name: 'Tina R.', covenant: true, shirt: '—', approved: true },
  { name: 'Jay S.', covenant: false, shirt: 'L', approved: false },
];

export const EVENTS = [
  { id: 'e1', name: 'Prayer Walk — Denver Harbor', type: 'Prayer walk', date: 'Sat Dec 12', time: '9:00 AM', region: 'east', place: 'Denver Harbor Park pavilion', rsvp: 15, checkedIn: 0, hours: 2, status: 'Upcoming' },
  { id: 'e2', name: 'Gospel Blitz — Ferrum Park', type: 'Gospel blitz', date: 'Sat Dec 19', time: '10:00 AM', region: 'east', place: 'Ferrum Park', rsvp: 22, checkedIn: 0, hours: 3, status: 'Upcoming' },
  { id: 'e3', name: 'Winter Initiation Ceremony', type: 'Initiation', date: 'Sun Dec 20', time: '4:00 PM', region: 'all', place: 'God’s Point', rsvp: 96, checkedIn: 0, hours: 0, status: 'Upcoming' },
  { id: 'e4', name: 'Southwest Night Outreach', type: 'Outreach', date: 'Fri Dec 4', time: '7:00 PM', region: 'sw', place: 'Bellaire & Hillcroft', rsvp: 12, checkedIn: 11, hours: 2, status: 'Done' },
  { id: 'e5', name: 'El Paso Gospel Blitz', type: 'Gospel blitz', date: 'Sat Nov 28', time: '10:00 AM', region: 'el', place: 'San Jacinto Plaza', rsvp: 14, checkedIn: 13, hours: 3, status: 'Done' },
  { id: 'e6', name: 'Brookshire Prayer Walk', type: 'Prayer walk', date: 'Sat Nov 21', time: '8:30 AM', region: 'bk', place: 'Brookshire City Park', rsvp: 8, checkedIn: 8, hours: 2, status: 'Done' },
];

export const ANNOUNCEMENTS = [
  { id: 'a1', title: 'Winter initiation: white shirt sizes due Friday', audience: 'Fall 2026 graduates', from: 'Regional leaders', date: 'Nov 28', important: true, sent: 11, acked: 7, lang: 'EN + ES' },
  { id: 'a2', title: 'Updated covenant (v2) ready to sign', audience: 'All initiated members', from: 'DTS Leadership', date: 'Nov 20', important: true, sent: 144, acked: 118, lang: 'EN + ES' },
  { id: 'a3', title: 'Session 8 slides are in Resources', audience: 'Trainers', from: 'Luis Garza', date: 'Nov 19', important: false, sent: 12, acked: 10, lang: 'EN' },
  { id: 'a4', title: 'Thanksgiving outreach recap — 38 professions of faith', audience: 'Everyone', from: 'Tre Nine', date: 'Nov 30', important: false, sent: 168, acked: 131, lang: 'EN + ES' },
];
