import { useEffect, useState } from 'react';
import MemberApp from './screens/MemberApp.jsx';
import Chat from './screens/Chat.jsx';
import Dashboard from './screens/Dashboard.jsx';

const VIEWS = [
  { id: 'member', label: 'Member app', hash: '#/' },
  { id: 'chat', label: 'Chat', hash: '#/chat' },
  { id: 'admin', label: 'Leadership dashboard', hash: '#/admin' },
];

function viewFromHash() {
  const h = window.location.hash;
  if (h.startsWith('#/chat')) return 'chat';
  if (h.startsWith('#/admin')) return 'admin';
  return 'member';
}

export default function App() {
  const [view, setView] = useState(viewFromHash);

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  return (
    <div className="shell">
      <nav className="switcher" aria-label="Demo screens">
        {VIEWS.map((v) => (
          <a key={v.id} href={v.hash} aria-current={view === v.id ? 'page' : undefined}>
            {v.label}
          </a>
        ))}
      </nav>
      {view === 'admin' ? (
        <Dashboard />
      ) : (
        <div className="phone-stage">
          <div className="phone">{view === 'chat' ? <Chat /> : <MemberApp />}</div>
        </div>
      )}
    </div>
  );
}
