import { useState } from 'react';
import { sx, HEAD } from '../sx.js';

const SHADOW = 'box-shadow:0 1px 2px rgba(15,19,17,0.05),0 6px 18px rgba(15,19,17,0.05);';

const CHATS = [
  { id: 'general', kind: 'g', name: 'DTS & LDTS General', initials: 'DT', count: 144, time: '8:12 PM', tag: 'AUTO', rule: 'Every initiated DTS and LDTS member is added at initiation.', preview: 'Tre9: Proud of this family. Keep going.' },
  { id: 'east', kind: 'g', name: 'East Houston Region', initials: 'EH', count: 38, time: '7:54 PM', tag: 'AUTO', rule: 'Members whose home region is East Houston. Moving regions moves you to the new group.', preview: 'Andre: @Marcus can you bring the cards?', pin: 'Prayer Walk Sat 9 AM, Denver Harbor park pavilion' },
  { id: 'covenant', kind: 'g', name: 'Covenant', initials: 'CV', count: 144, time: '6:30 PM', tag: 'ADMIN', locked: true, rule: 'All initiated members. Only leadership can post.', preview: 'Updated covenant v2 ready to sign in the app.' },
  { id: 'trainers', kind: 'g', name: 'Trainers', initials: 'TR', count: 12, time: 'Thu', tag: 'AUTO', rule: 'Added when you join the trainer rotation; removed when your rotation ends.', preview: 'Luis: Session 8 slides are in Resources.' },
  { id: 'espanol', kind: 'g', name: 'DTS Español', initials: 'ES', count: 27, time: 'Wed', tag: 'AUTO', rule: 'Members who chose Spanish as their language.', preview: 'Marta: Gracias a todos por el sábado.' },
  { id: 'andre', kind: 'd', name: 'Andre W.', initials: 'AW', count: 2, time: '5:02 PM', tag: 'PAUL', rule: 'Direct message.', preview: 'See you Thursday for check-in.' },
  { id: 'luis', kind: 'd', name: 'Luis G.', initials: 'LG', count: 2, time: 'Mon', tag: '', rule: 'Direct message.', preview: 'You: Thanks for covering session 6!' },
];

const BASE = {
  east: [
    { id: 'm1', who: 'Luis G.', i: 'LG', type: 'text', text: 'Who is coming out Saturday? Need a headcount for water.', likes: 4 },
    { id: 'm2', who: 'Luis G.', i: 'LG', type: 'event', title: 'Prayer Walk — Denver Harbor', when: 'Sat Dec 12 · 9:00 AM · 14 going', likes: 6 },
    { id: 'm3', who: 'Tasha M.', i: 'TM', type: 'text', text: 'Had a great conversation at the bus stop on Navigation today. He prayed with us before his bus came.', likes: 11 },
    { id: 'm4', who: 'Tasha M.', i: 'TM', type: 'image', caption: 'Gospel Blitz crew — Ferrum Park', likes: 9 },
    { id: 'm5', who: 'R. Alvarez', i: 'RA', type: 'poll', question: 'Next Gospel Blitz location?', opts: [['a', 'Ferrum Park', 8], ['b', 'Denver Harbor', 5], ['c', 'Brookshire', 2]], likes: 2 },
    { id: 'm6', who: 'Andre W.', i: 'AW', type: 'text', pre: '', mention: '@Marcus', post: ' can you bring the Three Circles cards?', likes: 1 },
  ],
  general: [{ id: 'g1', who: 'Tre9', i: 'T9', type: 'text', text: '38 professions of faith this month across every region. Proud of this family. Keep going.', likes: 52 }],
  covenant: [{ id: 'c1', who: 'DTS Leadership', i: 'DL', type: 'text', text: 'The updated covenant (v2) is ready to review and sign in the app under Agreements. Your previously signed version stays on file.', likes: 18 }],
  trainers: [{ id: 't1', who: 'Luis G.', i: 'LG', type: 'text', text: 'Session 8 slides and the refresher video are in Resources.', likes: 3 }],
  espanol: [{ id: 'e1', who: 'Marta O.', i: 'MO', type: 'text', text: 'Gracias a todos por el sábado. Dios es fiel.', likes: 7 }],
  andre: [{ id: 'a1', who: 'Andre W.', i: 'AW', type: 'text', text: 'See you Thursday for check-in. How did the week go with Jordan?', likes: 0 }],
  luis: [{ id: 'l1', who: 'You', i: 'MR', mine: true, type: 'text', text: 'Thanks for covering session 6!', likes: 1 }],
};

const MEMBERS = [
  { i: 'RA', n: 'R. Alvarez', r: 'Regional leader' },
  { i: 'AW', n: 'Andre W.', r: 'Recon' },
  { i: 'LG', n: 'Luis G.', r: 'Trainer' },
  { i: 'TM', n: 'Tasha M.', r: 'DTS' },
  { i: 'MR', n: 'Marcus R. (you)', r: 'DTS' },
];

const colorFor = (id) => ({ general: '#15803D', east: '#0B0B0B', covenant: '#3F3F46', trainers: '#166534', espanol: '#1D4ED8', andre: '#525252', luis: '#525252' }[id] || '#0B0B0B');
const TAG = { AUTO: 'background:var(--tint-green);color:var(--green-text)', ADMIN: 'background:var(--surface-2);color:var(--text-2)', PAUL: 'background:var(--tint-amber);color:var(--amber-text)' };
const ICON_BTN = 'width:40px;height:40px;background:none;border:none;color:#FFFFFF;display:flex;align-items:center;justify-content:center';
const BackIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
);

export default function Chat() {
  const [screen, setScreen] = useState('list');
  const [tab, setTab] = useState('groups');
  const [chatId, setChatId] = useState('east');
  const [draft, setDraft] = useState('');
  const [reported, setReported] = useState(false);
  const [liked, setLiked] = useState({});
  const [votes, setVotes] = useState({ m5: 'a' });
  const [going, setGoing] = useState(false);
  const [unread, setUnread] = useState({ general: 12, east: 4, trainers: 0, covenant: 1, espanol: 3, andre: 1, luis: 0 });
  const [muted, setMuted] = useState({ general: true });
  const [extra, setExtra] = useState({});

  const open = (id) => { setScreen('chat'); setChatId(id); setUnread({ ...unread, [id]: 0 }); setReported(false); };
  const cur = CHATS.find((x) => x.id === chatId) || CHATS[1];
  const curSub = cur.kind === 'g' ? cur.count + ' members' : 'Direct message';
  const raw = (BASE[cur.id] || []).concat(extra[cur.id] || []);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setExtra({ ...extra, [chatId]: (extra[chatId] || []).concat([{ id: 'x' + Date.now(), who: 'You', i: 'MR', mine: true, type: 'text', text, likes: 0 }]) });
    setDraft('');
  };

  const tabStyle = (on) => sx('border-radius:999px;padding:8px 16px;font-size:13px;font-weight:600;min-height:36px;' + (on ? 'background:white;color:#111111;border:none' : 'background:transparent;color:#BDBDBD;border:1px solid #3A3A3A'));
  const avatar = (c, size, radius) => sx(`width:${size}px;height:${size}px;border-radius:${c.kind === 'g' ? radius : '999px'};background:${colorFor(c.id)};color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:${size > 40 ? 15 : 13}px;flex-shrink:0`);

  return (
    <div style={sx('flex:1;display:flex;flex-direction:column;min-height:0;background:var(--bg)')}>
      {screen === 'list' && (
        <div className="screen-in" style={sx('flex:1;display:flex;flex-direction:column;min-height:0')}>
          <div style={sx('background:var(--chrome);color:#FFFFFF;padding:18px 20px 14px;display:flex;flex-direction:column;gap:14px')}>
            <div style={sx('display:flex;align-items:center;gap:12px')}>
              <img src="/crest.png" alt="Disciple the Streets crest" style={sx('width:44px;height:44px;border-radius:10px;object-fit:cover;border:1px solid #2A2A2A;flex-shrink:0')} />
              <div style={sx(HEAD + 'flex:1;font-size:22px')}>Chats</div>
              <button aria-label="New message" onClick={() => setTab('direct')} style={sx('width:40px;height:40px;border-radius:999px;background:#15803D;border:none;color:#FFFFFF;display:flex;align-items:center;justify-content:center')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
            </div>
            <label style={sx('display:flex;align-items:center;gap:8px;background:#1F1F1F;border-radius:10px;padding:10px 12px;color:#BDBDBD;font-size:14px')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
              <input aria-label="Search messages" placeholder="Search chats and messages" style={sx('flex:1;background:transparent;border:none;color:#FFFFFF;font-size:14px;outline:none')} />
            </label>
            <div style={sx('display:flex;gap:8px')}>
              <button onClick={() => setTab('groups')} style={tabStyle(tab === 'groups')}>Groups</button>
              <button onClick={() => setTab('direct')} style={tabStyle(tab === 'direct')}>Direct</button>
            </div>
          </div>
          <div style={sx('flex:1;overflow-y:auto;padding:8px 0')}>
            {CHATS.filter((c) => (tab === 'groups' ? c.kind === 'g' : c.kind === 'd')).map((c) => {
              const u = unread[c.id] || 0;
              const ex = extra[c.id] || [];
              const preview = ex.length ? 'You: ' + ex[ex.length - 1].text : c.preview;
              return (
                <button key={c.id} onClick={() => open(c.id)} style={sx('width:100%;background:none;border:none;border-bottom:1px solid var(--line);padding:14px 18px;display:flex;align-items:center;gap:12px;text-align:left;color:var(--text)')}>
                  <div style={avatar(c, 48, '14px')}>{c.initials}</div>
                  <div style={sx('flex:1;min-width:0')}>
                    <div style={sx('display:flex;align-items:center;gap:6px')}>
                      <span style={sx('font-weight:600;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}>{c.name}</span>
                      {c.tag && <span style={sx('font-size:10px;font-weight:700;letter-spacing:0.5px;padding:2px 6px;border-radius:999px;flex-shrink:0;' + TAG[c.tag])}>{c.tag}</span>}
                    </div>
                    <div style={sx('font-size:13px;color:var(--muted);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}>{preview}</div>
                  </div>
                  <div style={sx('display:flex;flex-direction:column;align-items:flex-end;gap:6px')}>
                    <span style={sx('font-size:11px;color:var(--muted)')}>{c.time}</span>
                    {u > 0 && (
                      <span style={sx('min-width:20px;height:20px;padding:0 6px;border-radius:999px;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;' + (muted[c.id] ? 'background:var(--line-strong);color:var(--text-2)' : 'background:#15803D;color:#FFFFFF'))}>{u}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {screen === 'chat' && (
        <div className="screen-in" style={sx('flex:1;display:flex;flex-direction:column;min-height:0')}>
          <div style={sx('background:var(--chrome);color:#FFFFFF;padding:16px 12px 12px;display:flex;align-items:center;gap:10px')}>
            <button aria-label="Back to chats" onClick={() => setScreen('list')} style={sx(ICON_BTN)}><BackIcon /></button>
            <div style={avatar(cur, 38, '11px')}>{cur.initials}</div>
            <div style={sx('flex:1;min-width:0')}>
              <div style={sx('font-weight:600;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis')}>{cur.name}</div>
              <div style={sx('font-size:12px;color:#BDBDBD')}>{curSub}</div>
            </div>
            <button aria-label="Group info" onClick={() => setScreen('info')} style={sx(ICON_BTN)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></svg>
            </button>
          </div>

          {cur.pin && (
            <div style={sx('background:var(--tint-green);border-bottom:1px solid var(--line);padding:10px 16px;display:flex;gap:10px;align-items:center;font-size:13px')}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 4 3H6l4-3z" /><path d="M12 13v7" /></svg>
              <span style={sx('flex:1;color:var(--text)')}><b>Pinned:</b> {cur.pin}</span>
            </div>
          )}

          <div style={sx('flex:1;overflow-y:auto;padding:14px 12px;display:flex;flex-direction:column;gap:10px')}>
            <div style={sx('align-self:center;font-size:11px;color:var(--muted);background:var(--surface-2);border-radius:999px;padding:4px 10px')}>Today</div>
            {raw.map((m, idx) => (
              <Message key={m.id} m={m} firstOfRun={!raw[idx - 1] || raw[idx - 1].who !== m.who}
                liked={!!liked[m.id]} onLike={() => setLiked({ ...liked, [m.id]: !liked[m.id] })}
                vote={votes[m.id]} onVote={(k) => setVotes({ ...votes, [m.id]: k })}
                going={going} onRsvp={() => setGoing(!going)} />
            ))}
          </div>

          {cur.locked ? (
            <div style={sx('background:var(--surface);border-top:1px solid var(--line);padding:14px 16px 22px;display:flex;gap:10px;align-items:center;font-size:13px;color:var(--text-2)')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
              Only DTS leadership can post in this channel.
            </div>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); send(); }} style={sx('background:var(--surface);box-shadow:0 -4px 20px rgba(15,19,17,0.06);padding:10px 10px calc(20px + env(safe-area-inset-bottom));display:flex;gap:8px;align-items:center')}>
              <button type="button" aria-label="Attach photo" style={sx('width:40px;height:40px;border-radius:999px;background:var(--surface-2);border:none;color:var(--text-2);display:flex;align-items:center;justify-content:center;flex-shrink:0')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              </button>
              <input aria-label="Message" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message" style={sx('flex:1;min-width:0;border:1px solid var(--line);border-radius:999px;padding:11px 16px;font-size:16px;outline:none')} />
              <button type="submit" aria-label="Send" style={sx('width:44px;height:44px;border-radius:999px;background:#15803D;border:none;color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex-shrink:0')}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12l16-8-6 16-2-7z" /></svg>
              </button>
            </form>
          )}
        </div>
      )}

      {screen === 'info' && (
        <div className="screen-in" style={sx('flex:1;display:flex;flex-direction:column;min-height:0')}>
          <div style={sx('background:var(--chrome);color:#FFFFFF;padding:16px 12px 12px;display:flex;align-items:center;gap:10px')}>
            <button aria-label="Back to conversation" onClick={() => setScreen('chat')} style={sx(ICON_BTN)}><BackIcon /></button>
            <div style={sx('font-weight:600;font-size:16px')}>Group info</div>
          </div>
          <div style={sx('flex:1;overflow-y:auto;padding:18px 16px;display:flex;flex-direction:column;gap:14px')}>
            <div style={sx('display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center')}>
              <div style={sx(HEAD + 'width:72px;height:72px;border-radius:20px;background:#15803D;color:#FFFFFF;display:flex;align-items:center;justify-content:center;font-size:24px')}>{cur.initials}</div>
              <div style={sx(HEAD + 'font-size:20px')}>{cur.name}</div>
              <div style={sx('font-size:13px;color:var(--muted)')}>{curSub}</div>
            </div>
            <div style={sx('background:var(--tint-green);border:1px solid var(--line);border-radius:14px;padding:14px;display:flex;gap:10px')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" /><path d="M18 3v4h-4M6 21v-4h4" /></svg>
              <div style={sx('font-size:13px;color:var(--text);line-height:1.45')}><b>Automatic membership.</b> {cur.rule}</div>
            </div>
            <div style={sx('background:var(--surface);border-radius:20px;overflow:hidden;' + SHADOW)}>
              <label style={sx('display:flex;align-items:center;gap:12px;padding:14px;min-height:48px;font-size:15px;border-bottom:1px solid var(--line)')}>
                <span style={sx('flex:1')}>Mute notifications</span>
                <input type="checkbox" checked={!!muted[cur.id]} onChange={() => setMuted({ ...muted, [cur.id]: !muted[cur.id] })} style={sx('width:22px;height:22px;accent-color:#0B0B0B')} />
              </label>
              <div style={sx('padding:12px 14px;font-size:13px;color:var(--muted)')}>Members · {cur.count}</div>
              {MEMBERS.map((p) => (
                <div key={p.i} style={sx('display:flex;align-items:center;gap:12px;padding:10px 14px;border-top:1px solid var(--line)')}>
                  <div style={sx('width:36px;height:36px;border-radius:999px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600')}>{p.i}</div>
                  <div style={sx('flex:1;font-size:14px')}>{p.n}</div>
                  <span style={sx('font-size:11px;color:var(--muted)')}>{p.r}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setReported(true)} style={sx('background:var(--surface);border:1.5px solid #B91C1C;color:var(--red-text);border-radius:12px;padding:12px;font-size:14px;font-weight:600;min-height:48px')}>Report a concern to moderators</button>
            {reported && <div style={sx('font-size:13px;color:var(--text);background:var(--surface-2);border-radius:10px;padding:10px 12px')}>Sent privately to the moderation team. Thank you.</div>}
          </div>
        </div>
      )}
    </div>
  );
}

function Message({ m, firstOfRun, liked, onLike, vote, onVote, going, onRsvp }) {
  const mine = !!m.mine;
  const likes = (m.likes || 0) + (liked ? 1 : 0);
  return (
    <div style={sx('display:flex;gap:8px;' + (mine ? 'justify-content:flex-end' : 'justify-content:flex-start'))}>
      {!mine && (
        <div style={sx('width:32px;height:32px;border-radius:999px;background:var(--surface-2);color:var(--text-2);font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;align-self:flex-start;margin-top:' + (firstOfRun ? '18px' : '0') + ';visibility:' + (firstOfRun ? 'visible' : 'hidden'))}>{m.i}</div>
      )}
      <div style={sx('display:flex;flex-direction:column;gap:4px;max-width:80%;' + (mine ? 'align-items:flex-end' : 'align-items:flex-start'))}>
        {!mine && firstOfRun && <div style={sx('font-size:12px;font-weight:600;color:var(--text-2);padding:0 4px')}>{m.who}</div>}

        {m.type === 'text' && (
          <div style={sx('padding:10px 14px;font-size:15px;line-height:1.4;border-radius:18px;' + (mine ? 'background:#15803D;color:#FFFFFF;border-bottom-right-radius:6px' : 'background:var(--surface);color:var(--text);box-shadow:0 1px 2px rgba(15,19,17,0.05),0 4px 12px rgba(15,19,17,0.04);border-bottom-left-radius:6px'))}>
            {m.pre !== undefined ? m.pre : m.text}
            {m.mention && <span style={sx('background:var(--tint-green);color:var(--green-text);font-weight:600;border-radius:4px;padding:0 2px')}>{m.mention}</span>}
            {m.post}
          </div>
        )}

        {m.type === 'image' && (
          <div style={sx('width:230px;border-radius:20px;overflow:hidden;background:var(--surface);' + SHADOW)}>
            <div style={sx('height:150px;background:#1F1F1F;display:flex;align-items:center;justify-content:center;color:#BDBDBD;font-size:12px;flex-direction:column;gap:6px')}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="M21 16l-5-5-8 8" /></svg>
              [Photo]
            </div>
            <div style={sx('padding:8px 10px;font-size:13px')}>{m.caption}</div>
          </div>
        )}

        {m.type === 'poll' && (() => {
          const counts = m.opts.map(([k, , n]) => n + (vote === k ? 1 : 0));
          const total = counts.reduce((a, b) => a + b, 0);
          return (
            <div style={sx('width:250px;background:var(--surface);border-radius:20px;padding:12px;display:flex;flex-direction:column;gap:8px;' + SHADOW)}>
              <div style={sx('font-size:11px;font-weight:700;color:var(--green-text);letter-spacing:0.8px')}>POLL</div>
              <div style={sx('font-weight:600;font-size:14px')}>{m.question}</div>
              {m.opts.map(([k, label], j) => (
                <button key={k} onClick={() => onVote(k)} aria-pressed={vote === k} style={sx('position:relative;overflow:hidden;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;font-size:14px;min-height:42px;color:var(--text);background:var(--bg);' + (vote === k ? 'border:1.5px solid #15803D' : 'border:1px solid var(--line)'))}>
                  <span style={{ ...sx('position:absolute;left:0;top:0;bottom:0;transition:width 0.3s ease;background:' + (vote === k ? '#CDEBD6' : '#E7E7E7')), width: Math.round((counts[j] / total) * 100) + '%' }} />
                  <span style={sx('position:relative;flex:1;text-align:left')}>{label} {vote === k ? '✓' : ''}</span>
                  <span style={sx('position:relative;font-weight:700')}>{counts[j]}</span>
                </button>
              ))}
              <div style={sx('font-size:11px;color:var(--muted)')}>{total} votes · tap to change your vote</div>
            </div>
          );
        })()}

        {m.type === 'event' && (
          <div style={sx('width:250px;background:var(--chrome);color:#FFFFFF;border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:8px')}>
            <div style={sx('font-size:11px;font-weight:700;color:#6FD39A;letter-spacing:0.8px')}>EVENT</div>
            <div style={sx('font-weight:600;font-size:15px')}>{m.title}</div>
            <div style={sx('font-size:12px;color:#BDBDBD')}>{going ? m.when.replace('14 going', '15 going') : m.when}</div>
            <button onClick={onRsvp} style={sx('border-radius:10px;padding:10px;font-size:14px;font-weight:600;min-height:42px;' + (going ? 'background:#15803D;color:#FFFFFF;border:2px solid #15803D' : 'background:transparent;color:#FFFFFF;border:1.5px solid var(--surface)'))}>
              {going ? '✓ You are going' : 'RSVP — I am going'}
            </button>
          </div>
        )}

        <button onClick={onLike} aria-label="Like message" aria-pressed={liked} style={sx('display:flex;align-items:center;gap:4px;background:none;border:none;padding:2px 4px;font-size:12px;color:var(--muted);min-height:24px')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill={liked ? '#DC2626' : 'none'} stroke={liked ? '#DC2626' : '#8A8A8A'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" /></svg>
          <span>{likes || ''}</span>
        </button>
      </div>
    </div>
  );
}
