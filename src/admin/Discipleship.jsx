import { useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Chips, Table, Row, Stat, Bar, Avatar, Drawer, Field, INPUT } from './ui.jsx';
import { PAIRS, REGIONS, REGION_NAME } from './data.js';
import { useScope } from '../role.jsx';

const UNPAIRED = [
  { name: 'Daniel Okafor', region: 'east', note: 'Starts training Jan 4' },
  { name: 'Keisha W.', region: 'east', note: 'Profession of faith Dec 4' },
  { name: 'Devon K.', region: 'sw', note: 'Profession of faith Dec 2' },
];

export default function Discipleship() {
  const locked = useScope();
  const [region, setRegion] = useState(locked || 'all');
  const [pairs, setPairs] = useState(PAIRS);
  const [pairing, setPairing] = useState(null);
  const [paul, setPaul] = useState('Marcus Ramirez');
  const [done, setDone] = useState({});

  const rows = pairs.filter((p) => region === 'all' || p.region === region);
  const behind = rows.filter((p) => !p.thisWeek && p.week < 15);
  const unpaired = UNPAIRED.filter((u) => !done[u.name] && (region === 'all' || u.region === region));

  const savePair = () => {
    setPairs([{ id: 'n' + Date.now(), paul, timothy: pairing.name, region: pairing.region, week: 0, meetings: 0, thisWeek: false, started: 'Dec 2026' }, ...pairs]);
    setDone({ ...done, [pairing.name]: true });
    setPairing(null);
  };

  return (
    <Page title="Discipleship" eyebrow="Sample data · Paul & Timothy pairs" actions={<Button variant="primary" onClick={() => unpaired[0] && setPairing(unpaired[0])}>New pairing</Button>}>
      <Row>
        <Stat label="Active pairs" value={pairs.filter((p) => p.week < 15).length} note="15-week journey" />
        <Stat label="Checked in this week" value={Math.round((pairs.filter((p) => p.thisWeek).length / pairs.length) * 100) + '%'} note="At least one meeting logged" />
        <Stat label="Completed 15 weeks" value={pairs.filter((p) => p.week >= 15).length} note="Ready to become a Paul" />
        <Stat label="Waiting for a Paul" value={unpaired.length} note="New believers and trainees" />
      </Row>
      <Chips label="Region" value={region} onChange={setRegion} options={locked ? [[locked, REGION_NAME[locked] + ' (your region)']] : [['all', 'All regions'], ...REGIONS.map((r) => [r.id, r.name])]} />

      <Row>
        <Card title="Needs a nudge" sub="No meeting logged this week" style="flex:1 1 340px" right={<Pill tone="amber">{behind.length}</Pill>}>
          {behind.length === 0 && <div style={sx('color:var(--muted);font-size:14px')}>Every pair has met this week.</div>}
          {behind.map((p) => (
            <div key={p.id} style={sx('display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface-2);border-radius:14px')}>
              <div style={sx('flex:1;font-size:14px')}><b>{p.paul}</b> → {p.timothy}<div style={sx('font-size:12px;color:var(--muted)')}>Week {p.week + 1} of 15 · {REGION_NAME[p.region]}</div></div>
              <Button>Send reminder</Button>
            </div>
          ))}
        </Card>
        <Card title="Waiting for a Paul" sub="Pair them with a member who has finished their own 15 weeks" style="flex:1 1 340px">
          {unpaired.length === 0 && <div style={sx('color:var(--muted);font-size:14px')}>Everyone has a Paul.</div>}
          {unpaired.map((u) => (
            <div key={u.name} style={sx('display:flex;align-items:center;gap:10px;padding:12px;background:var(--surface-2);border-radius:14px')}>
              <Avatar initials={u.name.split(' ').map((w) => w[0]).join('').slice(0, 2)} />
              <div style={sx('flex:1;font-size:14px')}><b>{u.name}</b><div style={sx('font-size:12px;color:var(--muted)')}>{u.note} · {REGION_NAME[u.region]}</div></div>
              <Button variant="dark" onClick={() => setPairing(u)}>Pair</Button>
            </div>
          ))}
        </Card>
      </Row>

      <Card title="All pairs" sub="Two meetings in one week count as two meetings but one completed week">
        <Table
          rows={rows}
          minWidth={760}
          columns={[
            { key: 'paul', label: 'Paul', tdStyle: 'font-weight:600' },
            { key: 'timothy', label: 'Timothy' },
            { key: 'region', label: 'Region', render: (p) => REGION_NAME[p.region] },
            { key: 'week', label: 'Progress', render: (p) => <div style={sx('display:flex;align-items:center;gap:8px')}><Bar pct={(Math.min(p.week, 15) / 15) * 100} /><span style={sx('font-size:12px')}>{Math.min(p.week, 15)}/15 weeks</span></div> },
            { key: 'meetings', label: 'Meetings' },
            { key: 'thisWeek', label: 'This week', render: (p) => (p.week >= 15 ? <Pill tone="blue">Completed</Pill> : p.thisWeek ? <Pill tone="green">Met</Pill> : <Pill tone="amber">Not yet</Pill>) },
            { key: 'started', label: 'Started' },
          ]}
        />
      </Card>

      <Drawer open={!!pairing} onClose={() => setPairing(null)} title="New pairing">
        {pairing && (
          <>
            <div style={sx('font-size:14px')}>Timothy: <b>{pairing.name}</b> · {REGION_NAME[pairing.region]}</div>
            <Field label="Paul">
              <select value={paul} onChange={(e) => setPaul(e.target.value)} style={INPUT}>
                {['Marcus Ramirez', 'Andre Williams', 'Rosa Alvarez', 'Tasha Moore', 'Luis Garza', 'Daniel Ortiz'].map((n) => <option key={n}>{n}</option>)}
              </select>
            </Field>
            <Field label="Weekly check-in day">
              <select style={INPUT} defaultValue="Thursday">{['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((d) => <option key={d}>{d}</option>)}</select>
            </Field>
            <div style={sx('font-size:13px;color:var(--muted);line-height:1.5')}>Both people get a notification, and the pair shows up on their Discipleship tab.</div>
            <Button variant="primary" onClick={savePair}>Create pairing</Button>
          </>
        )}
      </Drawer>
    </Page>
  );
}
