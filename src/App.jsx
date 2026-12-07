import { useEffect, useState } from 'react';
import MemberApp from './screens/MemberApp.jsx';
import Chat from './screens/Chat.jsx';
import AdminShell from './admin/AdminShell.jsx';
import { useTheme } from './theme.js';
import { ROLES, useRole } from './role.jsx';

const VIEWS = [
  { id: 'member', label: 'Member app', hash: '#/' },
  { id: 'chat', label: 'Chat', hash: '#/chat' },
  { id: 'admin', label: 'Leadership dashboard', short: 'Dashboard', hash: '#/admin' },
];

function parseHash() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'chat') return { view: 'chat' };
  if (parts[0] === 'admin') return { view: 'admin', sub: parts[1] || '' };
  return { view: 'member' };
}

const THEME_LABEL = { system: 'Auto', light: 'Light', dark: 'Dark' };

function ThemeIcon({ mode }) {
  const p = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  if (mode === 'light') return <svg {...p}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>;
  if (mode === 'dark') return <svg {...p}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>;
  return <svg {...p}><rect x="3" y="4" width="18" height="13" rx="2" /><path d="M8 21h8M12 17v4" /></svg>;
}

export default function App() {
  const [route, setRoute] = useState(parseHash);
  const theme = useTheme();
  const { role, setRole } = useRole();

  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="shell">
      <nav className="switcher" aria-label="Demo screens">
        {VIEWS.map((v) => (
          <a key={v.id} href={v.hash} aria-current={route.view === v.id ? 'page' : undefined}>
            {v.short ? <><span className="long">{v.label}</span><span className="short">{v.short}</span></> : v.label}
          </a>
        ))}
        <label className="role-pick" title="Demo only: see the app as each type of user">
          <span>View as</span>
          <select value={role.id} onChange={(e) => setRole(e.target.value)} aria-label="View the demo as">
            {ROLES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
          </select>
        </label>
        <button className="theme-btn" onClick={theme.cycle} aria-label={`Theme: ${THEME_LABEL[theme.mode]}. Change theme`} title="Switch between Auto, Light and Dark">
          <ThemeIcon mode={theme.mode} /><span className="long">{THEME_LABEL[theme.mode]}</span>
        </button>
      </nav>
      {route.view === 'admin' ? (
        <AdminShell slug={route.sub} />
      ) : (
        <div className="phone-stage">
          <div className="phone">{route.view === 'chat' ? <Chat /> : <MemberApp />}</div>
        </div>
      )}
    </div>
  );
}
