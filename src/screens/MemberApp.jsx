import { useState } from 'react';
import { sx, HEAD, CARD_SHADOW } from '../sx.js';
import { useStore, needsMe } from '../store.jsx';
import { useRole } from '../role.jsx';
import LeadMobile from './LeadMobile.jsx';

const CARD = 'background:var(--surface);border-radius:20px;padding:16px;' + CARD_SHADOW;
const EYEBROW = 'font-size:11px;font-weight:600;letter-spacing:1px;color:#6FD39A;text-transform:uppercase';

const T = {
  es: {
    title: 'Discipula las Calles', welcome: 'Bienvenido, Marcus', sharesMonth: 'Evangelismos este mes', timothys: 'Timoteos', training: 'Capacitación',
    logShare: 'Registrar evangelismo', daily: 'Ánimo diario', important: 'Importante', ack: 'Confirmar lectura', acked: 'Confirmado',
    upNext: 'Próximo', outcome: 'Resultado', identified: 'Con contacto', anonymous: 'Anónimo', first: 'Nombre', last: 'Apellido',
    phone: 'Teléfono', homeZip: 'Código postal (casa)', anonNote: 'Se cuenta el encuentro sin guardar datos personales.',
    with: '¿Quién compartió?', followUp: 'Aceptó seguimiento por SMS', save: 'Guardar', logged: '¡Registrado!', done: 'Listo',
    discipleship: 'Discipulado', yourPaul: 'Tu Pablo', paulCadence: 'Reunión semanal · jueves', yourTimothys: 'Tus Timoteos',
    logCheckin: 'Registrar reunión', weekRule: 'Dos reuniones en una semana cuentan como dos reuniones pero una semana completada.',
    entryTraining: 'Capacitación inicial', trainers: 'Instructor', active: 'Activo', of10: 'de 10 sesiones únicas completadas',
    nextSession: 'Próxima sesión', eitherDay: 'Lun 11 ene o jue 14 ene, 7 PM. Asistir a cualquiera cuenta como una sesión.',
    gradRule: 'La graduación no activa la membresía. La iniciación trimestral sí.', events: 'Eventos',
    home: 'Inicio', share: 'Compartir', disciple: 'Discipular', trainingTab: 'Clases',
    noTimothys: 'Todavía no tienes Timoteos', noTimothysBody: 'Después de completar tus 15 semanas con tu Pablo, un líder puede emparejarte con tu primer Timoteo.', dashboard: 'Liderazgo: lo que te necesita hoy', lead: 'Liderar', inbox: 'Anuncios', notifications: 'Notificaciones', bannerOne: 'anuncio importante necesita tu respuesta', bannerMany: 'anuncios importantes necesitan tu respuesta', open: 'Abrir', allCaught: 'Estás al día. Los nuevos anuncios aparecerán aquí.', reminder: 'Recordatorio', newLabel: 'Nuevo', markRead: 'Marcar como leído', seeAll: 'Ver todos',
  },
  en: {
    title: 'Disciple the Streets', welcome: 'Welcome back, Marcus', sharesMonth: 'Gospel shares this month', timothys: 'Timothys', training: 'Training',
    logShare: 'Log a gospel share', daily: 'Daily encouragement', important: 'Important', ack: 'Acknowledge', acked: 'Acknowledged',
    upNext: 'Up next', outcome: 'Outcome', identified: 'With contact', anonymous: 'Anonymous', first: 'First name', last: 'Last name',
    phone: 'Phone', homeZip: 'Home ZIP', anonNote: 'The encounter still counts — no personal details are stored.',
    with: 'Who shared?', followUp: 'Opted in to SMS follow-up', save: 'Save share', logged: 'Logged!', done: 'Done',
    discipleship: 'Discipleship', yourPaul: 'Your Paul', paulCadence: 'Weekly check-in · Thursdays', yourTimothys: 'Your Timothys',
    logCheckin: 'Log check-in', weekRule: 'Two meetings in one week count as two meetings but one completed week.',
    entryTraining: 'Entry-Level Training', trainers: 'Trainer', active: 'Active', of10: 'of 10 unique sessions complete',
    nextSession: 'Next session', eitherDay: 'Mon Jan 11 or Thu Jan 14, 7 PM. Attending either (or both) is one session credit.',
    gradRule: 'Graduation does not activate membership. The quarterly initiation does.', events: 'Events',
    home: 'Home', share: 'Share', disciple: 'Disciple', trainingTab: 'Training',
    noTimothys: 'No Timothys yet', noTimothysBody: 'After you finish your own 15 weeks with your Paul, a leader can pair you with your first Timothy.', dashboard: 'Leadership: what needs you today', lead: 'Lead', inbox: 'Announcements', notifications: 'Notifications', bannerOne: 'important announcement needs your response', bannerMany: 'important announcements need your response', open: 'Open', allCaught: 'You’re all caught up. New announcements will show up here.', reminder: 'Reminder', newLabel: 'New', markRead: 'Mark as read', seeAll: 'See all',
  },
};

const OUTCOMES = [
  { id: 'red', color: '#DC2626', en: 'Declined', es: 'Rechazó' },
  { id: 'yellow', color: '#EAB308', en: 'Interested', es: 'Interesado' },
  { id: 'green', color: '#16A34A', en: 'Profession of faith', es: 'Profesión de fe' },
  { id: 'blue', color: '#2563EB', en: 'Already a Christian', es: 'Ya es cristiano' },
  { id: 'gray', color: '#9CA3AF', en: 'Undisclosed', es: 'No reveló' },
];

const INPUT = 'border:1px solid var(--line);border-radius:10px;padding:10px;font-size:14px;width:100%';
const LABEL = 'font-size:12px;color:var(--text-2);display:flex;flex-direction:column;gap:4px';

export default function MemberApp() {
  const [screen, setScreen] = useState('home');
  const [lang, setLang] = useState('en');
  const [shares, setShares] = useState(7);
  const [outcome, setOutcome] = useState('green');
  const [anon, setAnon] = useState(false);
  const [partner, setPartner] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const store = useStore();
  const { role } = useRole();
  const [checked, setChecked] = useState({});
  const [tims, setTims] = useState([
    { id: 1, name: 'Jordan Reyes', initials: 'JR', weeks: 4, meetings: 5, done: false },
    { id: 2, name: 'Kevin T.', initials: 'KT', weeks: 9, meetings: 11, done: true },
  ]);

  const es = lang === 'es';
  const isLeader = role.dashboard.length > 0;
  if (screen === 'lead' && !isLeader) setScreen('home');
  const mine = store.mine;
  const unreadCount = mine.filter(needsMe).length;
  const pending = mine.filter((a) => a.important && !a.ackedByMe);
  const featured = pending[0] || mine[0];
  const t = T[lang];
  const go = (s) => () => { setScreen(s); setSubmitted(false); };
  const navColor = (id) => (screen === id ? '#15803D' : '#767676');
  const seg = (on) => sx('flex:1;border:none;border-radius:8px;padding:10px;font-size:13px;font-weight:600;min-height:40px;' +
    (on ? 'background:var(--surface);color:var(--text);box-shadow:0 1px 2px rgba(0,0,0,0.12)' : 'background:transparent;color:var(--muted)'));

  const events = [
    { id: 'pw', dow: es ? 'SÁB' : 'SAT', day: 5, name: 'Prayer Walk — Denver Harbor', meta: '9:00 AM · 2 hrs service' },
    { id: 'gb', dow: es ? 'SÁB' : 'SAT', day: 12, name: 'Gospel Blitz — Ferrum Park', meta: '10:00 AM · 3 hrs service' },
    { id: 'in', dow: es ? 'DOM' : 'SUN', day: 20, name: 'Winter Initiation Ceremony', meta: '4:00 PM · God’s Point' },
  ];

  const logCheckin = (id) => setTims((list) => list.map((x) => (x.id !== id ? x : { ...x, meetings: x.meetings + 1, weeks: x.done ? x.weeks : x.weeks + 1, done: true })));

  return (
    <div style={sx('position:relative;flex:1;display:flex;flex-direction:column;min-height:0;background:var(--bg)')}>
      {/* Header */}
      <div style={sx('background:var(--chrome);color:#FFFFFF;padding:18px 20px 14px;display:flex;align-items:center;gap:12px')}>
        <img src="/crest.png" alt="Disciple the Streets crest" style={sx('width:44px;height:44px;border-radius:10px;object-fit:cover;border:1px solid #2A2A2A;flex-shrink:0')} />
        <div style={sx('flex:1;min-width:0')}>
          <div style={sx(HEAD + 'font-size:18px;line-height:1.1')}>{t.title}</div>
          <div style={sx('font-size:12px;color:#BDBDBD;margin-top:2px')}>Marcus R. · {role.short} · East Houston</div>
        </div>
        <button onClick={go('inbox')} aria-label={`${t.notifications}${unreadCount ? ` (${unreadCount})` : ''}`} style={sx('position:relative;width:40px;height:40px;border-radius:999px;background:#1F1F1F;border:1px solid #3A3A3A;color:#FFFFFF;display:flex;align-items:center;justify-content:center;flex-shrink:0')}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></svg>
          {unreadCount > 0 && <span key={unreadCount} className="pop" style={sx('position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;padding:0 5px;border-radius:999px;background:#DC2626;color:#FFFFFF;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;border:2px solid var(--text)')}>{unreadCount}</span>}
        </button>
        <button onClick={() => setLang(es ? 'en' : 'es')} aria-label="Switch language" style={sx('background:#1F1F1F;color:#FFFFFF;border:1px solid #3A3A3A;border-radius:999px;padding:8px 12px;font-size:12px;font-weight:600;min-height:36px')}>
          {es ? 'ES · EN' : 'EN · ES'}
        </button>
      </div>

      {pending.length > 0 && screen !== 'inbox' && (
        <button onClick={go('inbox')} style={sx('display:flex;align-items:center;gap:10px;background:var(--tint-amber);color:var(--amber-text);border:none;border-bottom:1px solid var(--line);padding:12px 16px;text-align:left;font-size:13px;font-weight:600;min-height:48px')}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}><path d="M12 9v4M12 17h.01" /><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /></svg>
          <span style={sx('flex:1')}>{pending.length} {pending.length === 1 ? t.bannerOne : t.bannerMany}</span>
          <span style={sx('text-decoration:underline')}>{t.open}</span>
        </button>
      )}

      {/* Scroll area */}
      <div key={screen + String(submitted)} className="screen-in" style={sx('flex:1;overflow-y:auto;padding:16px 16px 24px;display:flex;flex-direction:column;gap:14px')}>
        {screen === 'home' && (
          <>
            <div style={sx('background:#000000;border-radius:20px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:6px')}>
              <img src="/crest-full.png" alt="Disciple the Streets crest" style={sx('width:220px;height:auto')} />
              <div style={sx(HEAD + 'color:#FFFFFF;font-size:18px')}>{t.welcome}</div>
            </div>
            <div style={sx('display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px')}>
              {[[shares, t.sharesMonth, '#15803D'], [role.disciples ? 2 : 0, t.timothys], ['6/10', t.training]].map(([v, l, c], i) => (
                <div key={i} style={sx('background:var(--surface);border-radius:14px;padding:14px 12px;' + CARD_SHADOW)}>
                  <div style={sx(HEAD + 'font-size:26px;' + (c ? 'color:' + c : ''))}>{v}</div>
                  <div style={sx('font-size:11px;color:var(--text-2);margin-top:2px;line-height:1.3')}>{l}</div>
                </div>
              ))}
            </div>
            <button onClick={go('share')} style={sx('background:#15803D;color:#FFFFFF;border:none;border-radius:14px;padding:16px;font-size:16px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px;min-height:54px')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
              {t.logShare}
            </button>
            {role.dashboard.length > 0 && (
              <a href="#/" onClick={(e) => { e.preventDefault(); setScreen('lead'); }} style={sx('display:flex;align-items:center;gap:12px;text-decoration:none;color:var(--text);background:var(--surface);border-radius:14px;padding:14px 16px;' + CARD_SHADOW)}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--green-text)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 6-6" /></svg>
                <span style={sx('flex:1;font-weight:600;font-size:14px')}>{t.dashboard}</span>
                <span style={sx('font-size:12px;color:var(--muted)')}>{role.label}</span>
              </a>
            )}
            <div style={sx('background:var(--chrome);color:#FFFFFF;border-radius:20px;padding:18px')}>
              <div style={sx(EYEBROW)}>{t.daily}</div>
              <div style={sx('font-style:italic;font-weight:500;font-size:17px;line-height:1.45;margin-top:8px')}>“Go ye therefore, and teach all nations…”</div>
              <div style={sx('font-size:12px;color:#BDBDBD;margin-top:6px')}>Matthew 28:19 (KJV)</div>
            </div>
            {featured && (
              <div style={sx(CARD + 'display:flex;flex-direction:column;gap:10px')}>
                <div style={sx('display:flex;align-items:center;gap:8px;flex-wrap:wrap')}>
                  {featured.important && <span style={sx('background:var(--tint-amber);color:var(--amber-text);font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px')}>{t.important}</span>}
                  {featured.reminders > 0 && !featured.ackedByMe && <span style={sx('background:var(--tint-red);color:var(--red-text);font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px')}>{t.reminder}</span>}
                  <span style={sx('font-size:12px;color:var(--muted)')}>{featured.from} · {featured.date}</span>
                  <button onClick={go('inbox')} style={sx('margin-left:auto;background:none;border:none;color:var(--green-text);font-size:12px;font-weight:600;min-height:32px')}>{t.seeAll}</button>
                </div>
                <div style={sx('font-weight:600;font-size:15px')}>{featured.title}</div>
                <div style={sx('font-size:13px;color:var(--text-2);line-height:1.45')}>{featured.body}</div>
                <AnnouncementAction a={featured} t={t} store={store} />
              </div>
            )}
            <div style={sx(HEAD + 'font-size:15px;margin-top:4px')}>{t.upNext}</div>
            <a href="#/" onClick={(e) => { e.preventDefault(); setScreen('events'); }} style={sx('text-decoration:none;color:var(--text);background:var(--surface);border-radius:14px;padding:14px;display:flex;gap:12px;align-items:center;' + CARD_SHADOW)}>
              <DateChip dow={es ? 'SÁB' : 'SAT'} day={5} />
              <div style={sx('flex:1')}>
                <div style={sx('font-weight:600;font-size:14px')}>Prayer Walk — Denver Harbor</div>
                <div style={sx('font-size:12px;color:var(--muted);margin-top:2px')}>9:00 AM · 14 going</div>
              </div>
            </a>
          </>
        )}

        {screen === 'share' && !submitted && (
          <>
            <div style={sx(HEAD + 'font-size:22px')}>{t.logShare}</div>
            <div style={sx(CARD + 'display:flex;flex-direction:column;gap:12px')}>
              <div style={sx('font-size:13px;font-weight:600')}>{t.outcome}</div>
              <div style={sx('display:flex;flex-direction:column;gap:8px')}>
                {OUTCOMES.map((o) => {
                  const sel = outcome === o.id;
                  return (
                    <button key={o.id} onClick={() => setOutcome(o.id)} aria-pressed={sel} style={sx('display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;font-size:14px;font-weight:500;min-height:48px;color:var(--text);' + (sel ? 'background:var(--tint-green);border:2px solid #15803D' : 'background:var(--surface);border:1px solid var(--line)'))}>
                      <span style={sx('width:14px;height:14px;border-radius:999px;flex-shrink:0;background:' + o.color)} />
                      <span style={sx('flex:1;text-align:left')}>{es ? o.es : o.en}</span>
                      <span style={sx('font-size:12px;color:var(--green-text);font-weight:700')}>{sel ? '✓' : ''}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            <div style={sx(CARD + 'display:flex;flex-direction:column;gap:12px')}>
              <div style={sx('display:flex;gap:6px;background:var(--surface-2);border-radius:10px;padding:4px')}>
                <button onClick={() => setAnon(false)} style={seg(!anon)}>{t.identified}</button>
                <button onClick={() => setAnon(true)} style={seg(anon)}>{t.anonymous}</button>
              </div>
              {anon ? (
                <div style={sx('font-size:13px;color:var(--text-2);line-height:1.45')}>{t.anonNote}</div>
              ) : (
                <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px')}>
                  <label style={sx(LABEL)}>{t.first}<input placeholder="Jordan" style={sx(INPUT)} /></label>
                  <label style={sx(LABEL)}>{t.last}<input placeholder="Reyes" style={sx(INPUT)} /></label>
                  <label style={sx(LABEL)}>{t.phone}<input placeholder="(713) 555-0142" inputMode="tel" style={sx(INPUT)} /></label>
                  <label style={sx(LABEL)}>{t.homeZip}<input placeholder="77020" inputMode="numeric" style={sx(INPUT)} /></label>
                </div>
              )}
            </div>
            <div style={sx(CARD + 'display:flex;flex-direction:column;gap:10px')}>
              <div style={sx('font-size:13px;font-weight:600')}>{t.with}</div>
              <div style={sx('display:flex;gap:8px;flex-wrap:wrap')}>
                <span style={sx('background:var(--chrome);color:#FFFFFF;border-radius:999px;padding:8px 12px;font-size:13px')}>Marcus R. (you)</span>
                <button onClick={() => setPartner(!partner)} aria-pressed={partner} style={sx('border-radius:999px;padding:8px 12px;font-size:13px;min-height:36px;' + (partner ? 'background:var(--chrome);color:#FFFFFF;border:1px solid var(--text)' : 'background:var(--surface);color:var(--text-2);border:1px dashed var(--line-strong)'))}>Andre W.</button>
              </div>
              <label style={sx('display:flex;align-items:center;gap:10px;font-size:13px;min-height:44px')}>
                <input type="checkbox" defaultChecked style={sx('width:20px;height:20px;accent-color:#0B0B0B')} />{t.followUp}
              </label>
            </div>
            <button onClick={() => { setSubmitted(true); setShares(shares + 1); }} style={sx('background:#15803D;color:#FFFFFF;border:none;border-radius:14px;padding:16px;font-size:16px;font-weight:600;min-height:54px')}>{t.save}</button>
          </>
        )}

        {screen === 'share' && submitted && (
          <div style={sx('background:var(--surface);border-radius:20px;padding:28px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;margin-top:30px;' + CARD_SHADOW)}>
            <div style={sx('width:64px;height:64px;border-radius:999px;background:#15803D;display:flex;align-items:center;justify-content:center')}>
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>
            </div>
            <div style={sx(HEAD + 'font-size:22px')}>{t.logged}</div>
            <div style={sx('font-size:14px;color:var(--text-2);line-height:1.5')}>
              {partner
                ? (es ? 'Cuenta una vez para el ministerio y acredita a Marcus y a Andre.' : 'Counts once for the ministry and credits both you and Andre.')
                : (es ? 'Cuenta una vez y se acredita a ti.' : 'Counts once and is credited to you.')}
            </div>
            <button onClick={go('home')} style={sx('background:var(--chrome);color:#FFFFFF;border:none;border-radius:12px;padding:14px 22px;font-size:15px;font-weight:600;min-height:48px;margin-top:6px')}>{t.done}</button>
          </div>
        )}

        {screen === 'inbox' && (
          <>
            <div style={sx(HEAD + 'font-size:22px')}>{t.inbox}</div>
            {mine.length === 0 && <div style={sx('font-size:14px;color:var(--text-2)')}>{t.allCaught}</div>}
            {[...mine].sort((a, b) => Number(needsMe(b)) - Number(needsMe(a)) || Number(b.important) - Number(a.important)).map((a) => {
              const unread = needsMe(a);
              return (
                <div key={a.id} style={sx(CARD + 'display:flex;flex-direction:column;gap:8px;' + (unread ? 'border-left:0;outline:2px solid ' + (a.important ? '#F59E0B' : '#15803D') + ';outline-offset:-2px' : ''))}>
                  <div style={sx('display:flex;align-items:center;gap:8px;flex-wrap:wrap')}>
                    {unread && <span style={sx('width:8px;height:8px;border-radius:999px;background:#DC2626')} aria-label={t.newLabel} />}
                    {a.important && <span style={sx('background:var(--tint-amber);color:var(--amber-text);font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px')}>{t.important}</span>}
                    {a.reminders > 0 && !a.ackedByMe && <span style={sx('background:var(--tint-red);color:var(--red-text);font-size:11px;font-weight:600;padding:3px 8px;border-radius:999px')}>{t.reminder}</span>}
                    <span style={sx('font-size:12px;color:var(--muted)')}>{a.from} · {a.date}</span>
                  </div>
                  <div style={sx('font-size:15px;' + (unread ? 'font-weight:700' : 'font-weight:500'))}>{a.title}</div>
                  <div style={sx('font-size:13px;color:var(--text-2);line-height:1.45')}>{a.body}</div>
                  <AnnouncementAction a={a} t={t} store={store} />
                </div>
              );
            })}
          </>
        )}

        {screen === 'disciple' && (
          <>
            <div style={sx(HEAD + 'font-size:22px')}>{t.discipleship}</div>
            <div style={sx('background:var(--chrome);color:#FFFFFF;border-radius:20px;padding:16px;display:flex;gap:12px;align-items:center')}>
              <div style={sx('width:44px;height:44px;border-radius:999px;background:#2A2A2A;display:flex;align-items:center;justify-content:center;font-weight:600')}>AW</div>
              <div style={sx('flex:1')}>
                <div style={sx(EYEBROW)}>{t.yourPaul}</div>
                <div style={sx('font-weight:600;font-size:15px;margin-top:2px')}>Andre W.</div>
                <div style={sx('font-size:12px;color:#BDBDBD')}>{t.paulCadence}</div>
              </div>
            </div>
            {role.disciples ? (
              <>
            <div style={sx(HEAD + 'font-size:15px')}>{t.yourTimothys}</div>
            {tims.map((tm) => (
              <div key={tm.id} style={sx(CARD + 'display:flex;flex-direction:column;gap:12px')}>
                <div style={sx('display:flex;align-items:center;gap:12px')}>
                  <div style={sx('width:40px;height:40px;border-radius:999px;background:var(--tint-green);color:var(--green-text);display:flex;align-items:center;justify-content:center;font-weight:600;font-size:13px')}>{tm.initials}</div>
                  <div style={sx('flex:1')}>
                    <div style={sx('font-weight:600;font-size:15px')}>{tm.name}</div>
                    <div style={sx('font-size:12px;color:var(--muted)')}>{(es ? 'Semana ' : 'Week ') + (tm.weeks + 1) + (es ? ' de 15' : ' of 15')}</div>
                  </div>
                  <span style={sx('font-size:11px;font-weight:700;padding:4px 8px;border-radius:999px;' + (tm.done ? 'background:var(--tint-green);color:var(--green-text)' : 'background:var(--tint-amber);color:var(--amber-text)'))}>
                    {tm.done ? (es ? 'Hecho esta semana' : 'Done this week') : (es ? 'Pendiente' : 'Due this week')}
                  </span>
                </div>
                <div style={sx('height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden')}>
                  <div style={{ ...sx('height:8px;background:#15803D;transition:width 0.3s ease'), width: Math.round((tm.weeks / 15) * 100) + '%' }} />
                </div>
                <div style={sx('display:flex;justify-content:space-between;font-size:12px;color:var(--text-2)')}>
                  <span>{tm.weeks + (es ? ' semanas completadas' : ' weeks completed')}</span>
                  <span>{tm.meetings + (es ? ' reuniones' : ' meetings')}</span>
                </div>
                <button onClick={() => logCheckin(tm.id)} style={sx('background:var(--surface);border:1.5px solid #15803D;color:var(--green-text);border-radius:10px;padding:10px;font-size:14px;font-weight:600;min-height:44px')}>{t.logCheckin}</button>
              </div>
            ))}
              </>
            ) : (
              <div style={sx(CARD + 'display:flex;flex-direction:column;gap:8px')}>
                <div style={sx('font-weight:600;font-size:15px')}>{t.noTimothys}</div>
                <div style={sx('font-size:13px;color:var(--text-2);line-height:1.45')}>{t.noTimothysBody}</div>
              </div>
            )}
            <div style={sx('font-size:12px;color:var(--muted);line-height:1.45;padding:0 4px')}>{t.weekRule}</div>
          </>
        )}

        {screen === 'training' && (
          <>
            <div style={sx(HEAD + 'font-size:22px')}>{t.entryTraining}</div>
            <div style={sx(CARD + 'display:flex;flex-direction:column;gap:12px')}>
              <div style={sx('display:flex;justify-content:space-between;align-items:center')}>
                <div>
                  <div style={sx('font-weight:600;font-size:15px')}>Winter 2027 cohort</div>
                  <div style={sx('font-size:12px;color:var(--muted)')}>{t.trainers}: Luis G. · Backup: Tasha M.</div>
                </div>
                <span style={sx('background:var(--tint-green);color:var(--green-text);font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px')}>{t.active}</span>
              </div>
              <div style={sx('display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px')}>
                {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
                  <div key={n} style={sx('height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px;' +
                    (n <= 6 ? 'background:#15803D;color:#FFFFFF;border:1px solid #15803D' : n === 7 ? 'background:var(--surface);color:var(--green-text);border:2px solid #15803D' : 'background:var(--bg);color:var(--muted);border:1px solid var(--line)'))}>{n}</div>
                ))}
              </div>
              <div style={sx('font-size:13px;color:var(--text-2)')}>6 {t.of10}</div>
            </div>
            <div style={sx('background:var(--chrome);color:#FFFFFF;border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:6px')}>
              <div style={sx(EYEBROW)}>{t.nextSession}</div>
              <div style={sx('font-weight:600;font-size:16px')}>Session 7 · The Three Circles</div>
              <div style={sx('font-size:13px;color:#BDBDBD;line-height:1.45')}>{t.eitherDay}</div>
            </div>
            <div style={sx('font-size:12px;color:var(--muted);line-height:1.45;padding:0 4px')}>{t.gradRule}</div>
          </>
        )}

        {screen === 'lead' && isLeader && <LeadMobile lang={lang} role={role} />}

        {screen === 'events' && (
          <>
            <div style={sx(HEAD + 'font-size:22px')}>{t.events}</div>
            {events.map((ev) => {
              const c = checked[ev.id] || 0;
              return (
                <div key={ev.id} style={sx('background:var(--surface);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:10px;' + CARD_SHADOW)}>
                  <div style={sx('display:flex;gap:12px;align-items:center')}>
                    <DateChip dow={ev.dow} day={ev.day} />
                    <div style={sx('flex:1')}>
                      <div style={sx('font-weight:600;font-size:14px')}>{ev.name}</div>
                      <div style={sx('font-size:12px;color:var(--muted);margin-top:2px')}>{ev.meta}</div>
                    </div>
                  </div>
                  <button onClick={() => setChecked({ ...checked, [ev.id]: c + 1 })} style={sx('border-radius:10px;padding:10px;font-size:14px;font-weight:600;min-height:44px;' + (c === 0 ? 'background:var(--chrome);color:#FFFFFF;border:none' : 'background:var(--tint-green);color:var(--green-text);border:1px solid var(--line)'))}>
                    {c === 0 ? (es ? 'Registrar llegada (QR)' : 'Check in (QR)') : (es ? '✓ Registrado' : '✓ Checked in')}
                  </button>
                  {c > 1 && (
                    <div style={sx('font-size:12px;color:var(--amber-text);background:var(--tint-amber);border-radius:8px;padding:8px 10px')}>
                      {es ? 'Ya registrado — la asistencia y las horas no se duplican.' : 'Already checked in — attendance and service hours are not duplicated.'}
                    </div>
                  )}
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Bottom nav */}
      <nav aria-label="App" style={sx('background:var(--surface);box-shadow:0 -4px 20px rgba(15,19,17,0.06);display:grid;grid-template-columns:repeat(' + (isLeader ? 6 : 5) + ',minmax(0,1fr));padding:8px 2px calc(18px + env(safe-area-inset-bottom))')}>
        <NavBtn dot={pending.length > 0} onClick={go('home')} color={navColor('home')} label={t.home} d={<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />} />
        <NavBtn onClick={go('share')} color={navColor('share')} label={t.share} d={<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />} />
        <NavBtn onClick={go('disciple')} color={navColor('disciple')} label={t.disciple} d={<><circle cx="9" cy="7" r="3" /><circle cx="17" cy="10" r="2.5" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M14 20c0-2.2 1.3-4 3-4s3 1.8 3 4" /></>} />
        <NavBtn onClick={go('training')} color={navColor('training')} label={t.trainingTab} d={<><path d="M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z" /><path d="M18 8h2v12" /></>} />
        <NavBtn onClick={go('events')} color={navColor('events')} label={t.events} d={<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>} />
        {isLeader && <NavBtn onClick={go('lead')} color={navColor('lead')} label={t.lead} d={<><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 6-6" /></>} />}
      </nav>
    </div>
  );
}

function DateChip({ dow, day }) {
  return (
    <div style={sx('width:48px;text-align:center;border-radius:10px;background:var(--surface-2);padding:6px 0;flex-shrink:0')}>
      <div style={sx('font-size:10px;font-weight:600;color:var(--text)')}>{dow}</div>
      <div style={sx(HEAD + 'font-size:20px')}>{day}</div>
    </div>
  );
}

function AnnouncementAction({ a, t, store }) {
  if (a.important) {
    return a.ackedByMe
      ? <div style={sx('font-size:13px;color:var(--green-text);font-weight:600')}>✓ {t.acked}</div>
      : <button onClick={() => store.acknowledge(a.id)} style={sx('align-self:flex-start;background:var(--chrome);color:#FFFFFF;border:none;border-radius:10px;padding:10px 14px;font-size:13px;font-weight:600;min-height:44px')}>{t.ack}</button>;
  }
  return a.read ? null : (
    <button onClick={() => store.markRead(a.id)} style={sx('align-self:flex-start;background:var(--surface);border:1.5px solid var(--text);border-radius:10px;padding:10px 14px;font-size:13px;font-weight:600;min-height:44px')}>{t.markRead}</button>
  );
}

function NavBtn({ onClick, color, label, d, dot }) {
  return (
    <button onClick={onClick} aria-label={dot ? label + ' (needs attention)' : undefined} style={{ ...sx('position:relative;background:none;border:none;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;font-weight:600;min-height:48px'), color }}>
      {dot && <span className="pop" style={sx('position:absolute;top:2px;left:calc(50% + 6px);width:10px;height:10px;border-radius:999px;background:#DC2626;border:2px solid var(--surface)')} />}
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>
      {label}
    </button>
  );
}
