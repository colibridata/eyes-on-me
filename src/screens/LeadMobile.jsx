import { useState } from 'react';
import { sx, HEAD, CARD_SHADOW } from '../sx.js';
import { useStore } from '../store.jsx';
import { REGIONS, REGION_NAME, SHARES, PAIRS } from '../admin/data.js';

// Leadership on the phone: the few numbers and decisions a leader acts on between
// outreach and meetings. The full dashboard stays the place for tables and reports.

const L = {
  en: {
    lead: 'Lead', allRegions: 'All regions', training: 'Training', thisMonth: 'This month',
    shares: 'Gospel shares', professions: 'Professions of faith', pairsMet: 'Pairs met this week', followUps: 'Waiting for follow-up',
    enrolled: 'In the active cohort', nextSession: 'Next session', makeups: 'Need a make-up', backups: 'Sessions without a backup',
    needsYou: 'Needs you', allCaught: 'All caught up. New approvals and follow-ups will show up here.',
    applicant: 'Applicant', followUp: 'Follow-up', announcement: 'Announcement', care: 'Care', discipleship: 'Discipleship', trainingTag: 'Training',
    approve: 'Approve', later: 'Later', call: 'Call', assignMe: 'I’ll take it', remind: 'Remind', text: 'Text', contacted: 'Contacted', nudge: 'Nudge', cover: 'I can cover',
    snapshot: 'Region snapshot', topZips: 'Top ZIP codes this month',
    quick: 'Quick actions', sendAnn: 'Send announcement', fullDash: 'Open the full dashboard',
    annTitle: 'Title', annTo: 'Send to', important: 'Important (members must acknowledge)', send: 'Send', cancel: 'Cancel',
    sent: 'Sent. It’s in their inbox now.', done: 'Done',
  },
  es: {
    lead: 'Liderar', allRegions: 'Todas las regiones', training: 'Capacitación', thisMonth: 'Este mes',
    shares: 'Evangelismos', professions: 'Profesiones de fe', pairsMet: 'Parejas que se reunieron', followUps: 'Esperando seguimiento',
    enrolled: 'En la cohorte activa', nextSession: 'Próxima sesión', makeups: 'Necesitan reponer', backups: 'Sesiones sin suplente',
    needsYou: 'Te necesitan', allCaught: 'Estás al día. Las aprobaciones y seguimientos nuevos aparecerán aquí.',
    applicant: 'Solicitante', followUp: 'Seguimiento', announcement: 'Anuncio', care: 'Cuidado', discipleship: 'Discipulado', trainingTag: 'Capacitación',
    approve: 'Aprobar', later: 'Después', call: 'Llamar', assignMe: 'Yo lo hago', remind: 'Recordar', text: 'Mensaje', contacted: 'Contactado', nudge: 'Recordar', cover: 'Yo cubro',
    snapshot: 'Resumen de la región', topZips: 'Códigos postales con más actividad',
    quick: 'Acciones rápidas', sendAnn: 'Enviar anuncio', fullDash: 'Abrir el panel completo',
    annTitle: 'Título', annTo: 'Enviar a', important: 'Importante (deben confirmar)', send: 'Enviar', cancel: 'Cancelar',
    sent: 'Enviado. Ya está en su bandeja.', done: 'Listo',
  },
};

const TAG = {
  applicant: 'background:var(--tint-purple);color:var(--purple-text)',
  followUp: 'background:var(--tint-amber);color:var(--amber-text)',
  announcement: 'background:var(--tint-amber);color:var(--amber-text)',
  care: 'background:var(--tint-amber);color:var(--amber-text)',
  discipleship: 'background:var(--tint-blue);color:var(--blue-text)',
  trainingTag: 'background:var(--surface-2);color:var(--text-2)',
};

const ZIP_ACTIVITY = { east: [['77020', 'Denver Harbor', 32], ['77011', 'Magnolia Park', 26], ['77012', 'Harrisburg', 18]], sw: [['77036', 'Sharpstown', 24], ['77081', 'Gulfton', 21], ['77074', 'Braeburn', 15]], el: [['79901', 'Downtown EP', 16], ['79905', 'Segundo Barrio', 12]], bk: [['77423', 'Brookshire', 14], ['77494', 'Katy', 5]] };

export default function LeadMobile({ lang, role }) {
  const t = L[lang];
  const store = useStore();
  const scope = role.lockedRegion;
  const can = (page) => role.dashboard.includes(page);
  const inScope = (r) => !scope || r === scope;
  const [handled, setHandled] = useState({});
  const [sheet, setSheet] = useState(false);
  const [ann, setAnn] = useState({ title: '', audience: scope ? REGION_NAME[scope] : 'Everyone', important: false });
  const [toast, setToast] = useState('');

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 3500); };
  const done = (id, msg) => { setHandled((h) => ({ ...h, [id]: true })); if (msg) flash(msg); };

  // Numbers for this month (sample data, scoped to the leader's region).
  const w = scope ? REGIONS.find((r) => r.id === scope).w : 1;
  const shares = Math.round(68 * w);
  const pairs = PAIRS.filter((p) => inScope(p.region) && p.week < 15);
  const met = pairs.length ? Math.round((pairs.filter((p) => p.thisWeek).length / pairs.length) * 100) : 0;
  const waiting = SHARES.filter((s) => s.status === 'Needs follow-up' && inScope(s.region) && !handled['fu-' + s.id]).length;

  const kpis = role.id === 'trainer'
    ? [[t.enrolled, 14], [t.nextSession, 'S7'], [t.makeups, 4], [t.backups, handled['tr-backup'] ? 0 : 1]]
    : [[t.shares, shares], [t.professions, Math.round(shares * 0.19)], [t.pairsMet, met + '%'], [t.followUps, waiting]];

  // Decisions waiting on this leader, limited to what their role can act on.
  const items = [];
  if (can('members')) {
    store.members.filter((m) => m.status === 'Applicant' && inScope(m.region)).forEach((m) => items.push({
      id: 'app-' + m.id, tag: 'applicant', title: m.name, meta: `${REGION_NAME[m.region]} · Winter 2027 cohort`,
      actions: [
        { label: t.approve, primary: true, run: () => { store.setMembers(store.members.map((x) => (x.id === m.id ? { ...x, status: 'In training' } : x))); flash(`${m.name}: ${t.approve} ✓`); } },
        { label: t.later, run: () => done('app-' + m.id) },
      ],
    }));
  }
  if (can('outreach')) {
    SHARES.filter((s) => s.status === 'Needs follow-up' && inScope(s.region)).forEach((s) => items.push({
      id: 'fu-' + s.id, tag: 'followUp', title: `${s.contact} · ${s.outcome}`, meta: `${s.date} · ZIP ${s.zip} · ${s.by.join(' & ')}`,
      actions: [
        { label: t.call, href: 'tel:+17135550100' },
        { label: t.assignMe, primary: true, run: () => done('fu-' + s.id, `${s.contact}: ${t.assignMe} ✓`) },
      ],
    }));
  }
  if (can('announcements')) {
    store.list.filter((a) => a.important && a.sent - a.acked > 0 && a.reminders === 0).forEach((a) => items.push({
      id: 'ann-' + a.id, tag: 'announcement', title: a.title, meta: `${a.sent - a.acked} / ${a.sent} · ${a.audience}`,
      actions: [{ label: `${t.remind} ${a.sent - a.acked}`, primary: true, run: () => { store.remind(a.id); flash(`${t.remind} ✓`); } }],
    }));
  }
  if (can('members')) {
    store.members.filter((m) => m.status === 'Inactive' && inScope(m.region)).forEach((m) => items.push({
      id: 'care-' + m.id, tag: 'care', title: m.name, meta: `${m.lastActive} days · ${REGION_NAME[m.region]}`,
      actions: [
        { label: t.text, href: `sms:${m.phone.replace(/\D/g, '')}` },
        { label: t.contacted, primary: true, run: () => done('care-' + m.id, `${m.name}: ${t.contacted} ✓`) },
      ],
    }));
  }
  if (can('discipleship')) {
    pairs.filter((p) => !p.thisWeek).forEach((p) => items.push({
      id: 'pair-' + p.id, tag: 'discipleship', title: `${p.paul} → ${p.timothy}`, meta: `Week ${p.week + 1} of 15`,
      actions: [{ label: t.nudge, primary: true, run: () => done('pair-' + p.id, `${t.nudge} ✓`) }],
    }));
  }
  if (can('training')) {
    items.push({
      id: 'tr-backup', tag: 'trainingTag', title: 'Session 8 needs a backup trainer', meta: 'Thu Jan 21 · 7 PM',
      actions: [{ label: t.cover, primary: true, run: () => done('tr-backup', `${t.cover} ✓`) }],
    });
  }
  const open = items.filter((i) => !handled[i.id]);

  const sendAnn = () => {
    if (!ann.title.trim()) return;
    store.publish({ title: ann.title.trim(), body: '', audience: ann.audience, important: ann.important, lang: 'EN + ES' });
    setSheet(false);
    setAnn({ ...ann, title: '', important: false });
    flash(t.sent);
  };

  const scopeLabel = scope ? REGION_NAME[scope] : role.id === 'trainer' ? t.training : t.allRegions;
  const btn = (primary) => sx('border-radius:10px;padding:9px 12px;font-size:13px;font-weight:600;min-height:40px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;' + (primary ? 'background:var(--chrome);color:#FFFFFF;border:none' : 'background:var(--surface);color:var(--text);border:1px solid var(--line)'));

  return (
    <>
      <div style={sx('display:flex;align-items:center;gap:10px')}>
        <div style={sx(HEAD + 'font-size:22px;flex:1')}>{t.lead}</div>
        <span style={sx('background:var(--tint-green);color:var(--green-text);font-size:12px;font-weight:700;padding:5px 10px;border-radius:999px')}>{role.label} · {scopeLabel}</span>
      </div>

      {toast && <div role="status" className="screen-in" style={sx('background:var(--tint-green);color:var(--green-text);border-radius:12px;padding:10px 12px;font-size:13px;font-weight:600')}>{toast}</div>}

      <div>
        <div style={sx('font-size:12px;color:var(--muted);font-weight:600;margin-bottom:8px')}>{t.thisMonth}</div>
        <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px')}>
          {kpis.map(([label, value]) => (
            <div key={label} style={sx('background:var(--surface);border-radius:16px;padding:14px;' + CARD_SHADOW)}>
              <div style={sx(HEAD + 'font-size:26px')}>{value}</div>
              <div style={sx('font-size:12px;color:var(--text-2);margin-top:2px;line-height:1.3')}>{label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={sx('display:flex;align-items:center;gap:8px;margin-top:4px')}>
        <div style={sx(HEAD + 'font-size:16px;flex:1')}>{t.needsYou}</div>
        {open.length > 0 && <span style={sx('background:#DC2626;color:#FFFFFF;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700')}>{open.length}</span>}
      </div>
      {open.length === 0 && <div style={sx('background:var(--surface);border-radius:16px;padding:18px;font-size:14px;color:var(--text-2);text-align:center;' + CARD_SHADOW)}>{t.allCaught}</div>}
      {open.map((i) => (
        <div key={i.id} className="screen-in" style={sx('background:var(--surface);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px;' + CARD_SHADOW)}>
          <div style={sx('display:flex;align-items:center;gap:8px')}>
            <span style={sx('font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;' + TAG[i.tag])}>{t[i.tag]}</span>
          </div>
          <div>
            <div style={sx('font-weight:600;font-size:15px;line-height:1.3')}>{i.title}</div>
            <div style={sx('font-size:12px;color:var(--muted);margin-top:3px')}>{i.meta}</div>
          </div>
          <div style={sx('display:flex;gap:8px')}>
            {i.actions.map((a) => (a.href
              ? <a key={a.label} href={a.href} style={{ ...btn(false), flex: 1 }}>{a.label}</a>
              : <button key={a.label} onClick={a.run} style={{ ...btn(a.primary), flex: 1 }}>{a.label}</button>))}
          </div>
        </div>
      ))}

      {can('') && (
        <>
          <div style={sx(HEAD + 'font-size:16px;margin-top:4px')}>{scope ? t.topZips : t.snapshot}</div>
          <div style={sx('background:var(--surface);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px;' + CARD_SHADOW)}>
            {(scope
              ? ZIP_ACTIVITY[scope].map(([zip, area, n]) => ({ k: zip, name: `${zip} · ${area}`, n, max: ZIP_ACTIVITY[scope][0][2] }))
              : REGIONS.map((r) => ({ k: r.id, name: r.name, n: Math.round(68 * r.w), max: Math.round(68 * REGIONS[0].w) }))
            ).map((r) => (
              <div key={r.k} style={sx('display:flex;flex-direction:column;gap:5px')}>
                <div style={sx('display:flex;justify-content:space-between;font-size:13px')}><span style={sx('font-weight:600')}>{r.name}</span><span style={sx('font-weight:700')}>{r.n}</span></div>
                <div style={sx('height:8px;border-radius:999px;background:var(--surface-2);overflow:hidden')}><div style={{ height: 8, borderRadius: 999, background: '#15803D', width: Math.round((r.n / r.max) * 100) + '%' }} /></div>
              </div>
            ))}
          </div>
        </>
      )}

      <div style={sx(HEAD + 'font-size:16px;margin-top:4px')}>{t.quick}</div>
      <div style={sx('display:flex;flex-direction:column;gap:8px')}>
        {can('announcements') && (
          <button onClick={() => setSheet(true)} style={sx('background:#15803D;color:#FFFFFF;border:none;border-radius:14px;padding:14px;font-size:15px;font-weight:600;min-height:50px')}>{t.sendAnn}</button>
        )}
        <a href="#/admin" style={sx('text-align:center;text-decoration:none;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:14px;padding:13px;font-size:14px;font-weight:600')}>{t.fullDash}</a>
      </div>

      {sheet && (
        <div style={sx('position:absolute;inset:0;z-index:20;background:rgba(15,19,17,0.45);display:flex;align-items:flex-end')}>
          <button aria-label={t.cancel} onClick={() => setSheet(false)} style={sx('position:absolute;inset:0;background:none;border:none')} />
          <div role="dialog" aria-label={t.sendAnn} className="screen-in" style={sx('position:relative;width:100%;background:var(--surface);color:var(--text);border-radius:22px 22px 0 0;padding:20px 18px 28px;display:flex;flex-direction:column;gap:12px')}>
            <div style={sx(HEAD + 'font-size:18px')}>{t.sendAnn}</div>
            <label style={sx('display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600')}>{t.annTitle}
              <input autoFocus value={ann.title} onChange={(e) => setAnn({ ...ann, title: e.target.value })} placeholder="Prayer walk moved to 10 AM" style={sx('border:1px solid var(--line);border-radius:10px;padding:11px;font-size:16px;font-weight:400')} />
            </label>
            <label style={sx('display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600')}>{t.annTo}
              <select value={ann.audience} onChange={(e) => setAnn({ ...ann, audience: e.target.value })} style={sx('border:1px solid var(--line);border-radius:10px;padding:11px;font-size:15px;font-weight:400')}>
                {(scope ? [REGION_NAME[scope]] : ['Everyone', 'All initiated members', ...REGIONS.map((r) => r.name), 'Trainers', 'Regional leaders']).map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
            <label style={sx('display:flex;align-items:center;gap:10px;font-size:14px;min-height:40px')}>
              <input type="checkbox" checked={ann.important} onChange={(e) => setAnn({ ...ann, important: e.target.checked })} style={sx('width:20px;height:20px;accent-color:#15803D')} />{t.important}
            </label>
            <div style={sx('display:flex;gap:8px')}>
              <button onClick={sendAnn} style={{ ...btn(true), flex: 1, background: '#15803D' }}>{t.send}</button>
              <button onClick={() => setSheet(false)} style={{ ...btn(false), flex: 1 }}>{t.cancel}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
