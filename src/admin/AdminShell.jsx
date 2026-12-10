import { useEffect } from 'react';
import Reports from './Reports.jsx';
import Members from './Members.jsx';
import Outreach from './Outreach.jsx';
import Discipleship from './Discipleship.jsx';
import Training from './Training.jsx';
import Events from './Events.jsx';
import Announcements from './Announcements.jsx';
import Settings from './Settings.jsx';
import AlertsBell from './Alerts.jsx';
import { usePref } from '../theme.js';
import { useRole } from '../role.jsx';
import { REGION_NAME } from './data.js';

const I = {
  reports: <><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 6-6" /></>,
  members: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6.5 6.5-6.5s6.5 2.9 6.5 6.5" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 13.7c2 .8 3.5 3 3.5 5.3" /></>,
  outreach: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />,
  discipleship: <><circle cx="8" cy="7" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M2 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 20c0-2.2 1.3-4 3-4s3 1.8 3 4" /></>,
  training: <><path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z" /><path d="M18 8h2v12" /></>,
  events: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  announcements: <><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></>,
};

export const ADMIN_PAGES = [
  { slug: '', label: 'Reports', icon: I.reports, C: Reports },
  { slug: 'members', label: 'Members', icon: I.members, C: Members },
  { slug: 'outreach', label: 'Outreach', icon: I.outreach, C: Outreach },
  { slug: 'discipleship', label: 'Discipleship', icon: I.discipleship, C: Discipleship },
  { slug: 'training', label: 'Training & initiation', icon: I.training, C: Training },
  { slug: 'events', label: 'Events', icon: I.events, C: Events },
  { slug: 'announcements', label: 'Announcements', icon: I.announcements, C: Announcements },
  { slug: 'settings', label: 'Settings', icon: I.settings, C: Settings },
];

const svgProps = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export default function AdminShell({ slug }) {
  const [collapsed, setCollapsed] = usePref('dts-nav-collapsed', false);
  // The menu is pinned to the screen; measure the demo bar above it so they don't overlap.
  useEffect(() => {
    const bar = document.querySelector('.switcher');
    if (!bar) return;
    const set = () => document.documentElement.style.setProperty('--switcher-h', bar.offsetHeight + 'px');
    set();
    const ro = new ResizeObserver(set); ro.observe(bar);
    return () => ro.disconnect();
  }, []);
  const { role } = useRole();
  const pages = ADMIN_PAGES.filter((p) => role.dashboard.includes(p.slug));
  if (pages.length === 0) return <NoAccess role={role} />;
  const page = pages.find((p) => p.slug === slug) || pages[0];
  const Current = page.C;
  const scopeLabel = role.lockedRegion ? REGION_NAME[role.lockedRegion] : role.id === 'trainer' ? 'Training & events' : 'All regions';

  return (
    <div className={'admin' + (collapsed ? ' is-collapsed' : '')}>
      <nav aria-label="Leadership" className="admin-nav">
        <div className="admin-brand">
          <img src="/crest.png" alt="Disciple the Streets crest" />
          <div>Disciple the Streets<span>Leadership</span></div>
          <AlertsBell />
        </div>
        <button className="admin-collapse" onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}
            aria-label={collapsed ? 'Expand menu' : 'Collapse menu'} title={collapsed ? 'Expand menu' : 'Collapse menu'}>
            <svg {...svgProps}><path d="M15 6l-6 6 6 6" /><path d="M20 4v16" /></svg>
            <span className="label">Collapse menu</span>
          </button>
        <div className="admin-links">
          {pages.map((p) => (
            <a key={p.slug} href={'#/admin' + (p.slug ? '/' + p.slug : '')} aria-current={p === page ? 'page' : undefined}
              title={collapsed ? p.label : undefined} aria-label={collapsed ? p.label : undefined}>
              <svg {...svgProps}>{p.icon}</svg>
              <span className="label">{p.label}</span>
            </a>
          ))}
        </div>
        <div className="admin-foot">
          <div className="admin-user">
            <span>{role.initials}</span>
            <div><b>{role.label}</b>{scopeLabel}</div>
          </div>
        </div>
      </nav>
      <Current key={page.slug + role.id} />
    </div>
  );
}

function NoAccess({ role }) {
  return (
    <div className="admin" style={{ alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="screen-in" style={{ maxWidth: 440, background: 'var(--surface)', borderRadius: 20, padding: 28, boxShadow: '0 6px 20px var(--shadow)', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--green-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
        <h1 style={{ margin: 0, fontFamily: "'Plus Jakarta Sans', Inter, sans-serif", fontWeight: 800, fontSize: 24 }}>The leadership dashboard isn’t available to a {role.label}</h1>
        <p style={{ margin: 0, color: 'var(--muted)', lineHeight: 1.5, fontSize: 14 }}>
          Members and Pauls use the member app. Trainers, regional leaders and executives get the dashboard, each limited to what their role needs. Switch “View as” in the top bar to see each one.
        </p>
        <a href="#/" style={{ alignSelf: 'flex-start', background: 'var(--chrome)', color: '#FFFFFF', textDecoration: 'none', borderRadius: 12, padding: '10px 16px', fontWeight: 600, fontSize: 14 }}>Open the member app</a>
      </div>
    </div>
  );
}
