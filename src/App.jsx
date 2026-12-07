import { useEffect, useState } from 'react';
import MemberApp from './screens/MemberApp.jsx';
import Chat from './screens/Chat.jsx';
import AdminShell from './admin/AdminShell.jsx';

const VIEWS = [
  { id: 'member', label: 'Member app', hash: '#/' },
  { id: 'chat', label: 'Chat', hash: '#/chat' },
  { id: 'admin', label: 'Leadership dashboard', hash: '#/admin' },
];

function parseHash() {
  const parts = window.location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'chat') return { view: 'chat' };
  if (parts[0] === 'admin') return { view: 'admin', sub: parts[1] || '' };
  return { view: 'member' };
}

export default function App() {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="shell">
      <nav className="switcher" aria-label="Demo screens">
        {VIEWS.map((v) => (
          <a key={v.id} href={v.hash} aria-current={route.view === v.id ? 'page' : undefined}>{v.label}</a>
        ))}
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
