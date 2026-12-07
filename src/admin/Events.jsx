import { useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Row, Stat, Chips, Table, Drawer, Field, INPUT, KV } from './ui.jsx';
import { EVENTS, REGIONS, REGION_NAME } from './data.js';
import { useScope } from '../role.jsx';

const regionLabel = (id) => (id === 'all' ? 'All regions' : REGION_NAME[id]);

export default function Events() {
  const [tab, setTab] = useState('Upcoming');
  const [events, setEvents] = useState(EVENTS);
  const [open, setOpen] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ name: '', type: 'Gospel blitz', date: '', region: 'east' });

  const locked = useScope();
  const rows = events.filter((e) => e.status === tab && (!locked || e.region === locked || e.region === 'all'));
  const done = events.filter((e) => e.status === 'Done');
  const hours = done.reduce((a, e) => a + e.checkedIn * e.hours, 0);

  const create = () => {
    if (!form.name.trim()) return;
    setEvents([{ id: 'n' + Date.now(), ...form, date: form.date || 'TBD', time: '10:00 AM', place: 'TBD', rsvp: 0, checkedIn: 0, hours: 2, status: 'Upcoming' }, ...events]);
    setCreating(false);
    setTab('Upcoming');
    setForm({ name: '', type: 'Gospel blitz', date: '', region: 'east' });
  };

  return (
    <Page title="Events" eyebrow="Sample data · QR check-in and service hours" actions={<Button variant="primary" onClick={() => setCreating(true)}>Create event</Button>}>
      <Row>
        <Stat label="Upcoming" value={events.filter((e) => e.status === 'Upcoming').length} note="Next 30 days" />
        <Stat label="Check-ins (last 30 days)" value={done.reduce((a, e) => a + e.checkedIn, 0)} note="Duplicates are ignored" />
        <Stat label="Service hours" value={hours} note="Credited automatically at check-in" />
        <Stat label="Show-up rate" value={Math.round((done.reduce((a, e) => a + e.checkedIn, 0) / done.reduce((a, e) => a + e.rsvp, 0)) * 100) + '%'} note="Checked in ÷ RSVP" />
      </Row>
      <Card right={<Chips label="Show" value={tab} onChange={setTab} options={[['Upcoming', 'Upcoming'], ['Done', 'Past']]} />} title={tab === 'Upcoming' ? 'Upcoming events' : 'Past events'}>
        <Table
          rows={rows}
          onRow={setOpen}
          minWidth={760}
          columns={[
            { key: 'name', label: 'Event', render: (e) => <div><div style={sx('font-weight:600')}>{e.name}</div><div style={sx('font-size:12px;color:var(--muted)')}>{e.place}</div></div> },
            { key: 'type', label: 'Type', render: (e) => <Pill>{e.type}</Pill> },
            { key: 'date', label: 'When', render: (e) => <div>{e.date}<div style={sx('font-size:12px;color:var(--muted)')}>{e.time}</div></div> },
            { key: 'region', label: 'Region', render: (e) => regionLabel(e.region) },
            { key: 'rsvp', label: tab === 'Upcoming' ? 'RSVPs' : 'Checked in', render: (e) => (tab === 'Upcoming' ? e.rsvp : `${e.checkedIn} of ${e.rsvp}`), tdStyle: 'font-weight:700' },
            { key: 'hours', label: 'Hours each', render: (e) => (e.hours ? e.hours + ' hrs' : '—') },
          ]}
        />
      </Card>

      <Drawer open={!!open} onClose={() => setOpen(null)} title="Event details">
        {open && (
          <>
            <div style={sx("font-family:'Plus Jakarta Sans',Inter,sans-serif;font-weight:800;font-size:20px")}>{open.name}</div>
            <div>
              <KV k="Type" v={open.type} />
              <KV k="When" v={`${open.date} · ${open.time}`} />
              <KV k="Where" v={open.place} />
              <KV k="Region" v={regionLabel(open.region)} />
              <KV k="Service hours per person" v={open.hours || '—'} />
              <KV k="RSVPs" v={open.rsvp} />
              <KV k="Checked in" v={open.checkedIn} />
            </div>
            <div style={sx('background:var(--surface-2);border-radius:16px;padding:20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center')}>
              <QrPlaceholder />
              <div style={sx('font-size:13px;color:var(--muted);line-height:1.5')}>Members scan this at the event to check in. Scanning twice doesn’t double-count attendance or hours.</div>
              <Button>Download QR poster</Button>
            </div>
          </>
        )}
      </Drawer>

      <Drawer open={creating} onClose={() => setCreating(false)} title="Create event">
        <Field label="Event name"><input style={INPUT} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Gospel Blitz — Ferrum Park" /></Field>
        <Field label="Type">
          <select style={INPUT} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
            {['Gospel blitz', 'Prayer walk', 'Outreach', 'Training', 'Initiation'].map((t) => <option key={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Date"><input style={INPUT} value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} placeholder="Sat Jan 9" /></Field>
        <Field label="Region">
          <select style={INPUT} value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
            <option value="all">All regions</option>
            {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </Field>
        <div style={sx('font-size:13px;color:var(--muted);line-height:1.5')}>The event goes to that region’s chat with an RSVP button, and a QR code for check-in is made for it.</div>
        <Button variant="primary" onClick={create}>Create event</Button>
      </Drawer>
    </Page>
  );
}

function QrPlaceholder() {
  // Decorative stand-in for a real QR code.
  const cells = Array.from({ length: 21 * 21 }, (_, i) => {
    const x = i % 21; const y = Math.floor(i / 21);
    const finder = (cx, cy) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7 && (x === cx || x === cx + 6 || y === cy || y === cy + 6 || (x >= cx + 2 && x <= cx + 4 && y >= cy + 2 && y <= cy + 4));
    if (finder(0, 0) || finder(14, 0) || finder(0, 14)) return true;
    if ((x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12)) return false;
    return ((x * 7 + y * 13 + x * y) % 5) < 2;
  });
  return (
    <svg width="168" height="168" viewBox="0 0 21 21" role="img" aria-label="Check-in QR code" shapeRendering="crispEdges" style={{ background: '#FFFFFF', padding: 8, borderRadius: 12 }}>
      {cells.map((on, i) => (on ? <rect key={i} x={i % 21} y={Math.floor(i / 21)} width="1" height="1" fill="#0F1311" /> : null))}
    </svg>
  );
}
