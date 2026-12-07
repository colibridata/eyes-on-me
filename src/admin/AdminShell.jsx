import Reports from './Reports.jsx';
import Members from './Members.jsx';
import Outreach from './Outreach.jsx';
import Discipleship from './Discipleship.jsx';
import Training from './Training.jsx';
import Events from './Events.jsx';
import Announcements from './Announcements.jsx';
import Settings from './Settings.jsx';
import AlertsBell from './Alerts.jsx';

export const ADMIN_PAGES = [
  { slug: '', label: 'Reports', C: Reports },
  { slug: 'members', label: 'Members', C: Members },
  { slug: 'outreach', label: 'Outreach', C: Outreach },
  { slug: 'discipleship', label: 'Discipleship', C: Discipleship },
  { slug: 'training', label: 'Training & initiation', C: Training },
  { slug: 'events', label: 'Events', C: Events },
  { slug: 'announcements', label: 'Announcements', C: Announcements },
  { slug: 'settings', label: 'Settings', C: Settings },
];

export default function AdminShell({ slug }) {
  const page = ADMIN_PAGES.find((p) => p.slug === slug) || ADMIN_PAGES[0];
  const Current = page.C;
  return (
    <div className="admin">
      <nav aria-label="Leadership" className="admin-nav">
        <div className="admin-brand">
          <img src="/crest.png" alt="Disciple the Streets crest" />
          <div>Disciple the Streets<span>Leadership</span></div>
          <AlertsBell />
        </div>
        <div className="admin-links">
          {ADMIN_PAGES.map((p) => (
            <a key={p.slug} href={'#/admin' + (p.slug ? '/' + p.slug : '')} aria-current={p === page ? 'page' : undefined}>{p.label}</a>
          ))}
        </div>
        <div className="admin-user">
          <span>JC</span>
          <div><b>Executive</b>All regions</div>
        </div>
      </nav>
      <Current key={page.slug} />
    </div>
  );
}
