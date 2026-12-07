import { useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Row, Stat, Chips, Table } from './ui.jsx';
import { COHORTS, SESSIONS, INITIATION } from './data.js';

export default function Training() {
  const [cohortId, setCohortId] = useState('c1');
  const [roster, setRoster] = useState(INITIATION);
  const cohort = COHORTS.find((c) => c.id === cohortId);
  const ready = roster.filter((r) => r.covenant && r.shirt !== '—' && r.approved).length;

  return (
    <Page title="Training & initiation" eyebrow="Sample data · Entry-level training" actions={<><Button>Trainer rotation</Button><Button variant="primary">New cohort</Button></>}>
      <Row>
        <Stat label="Active cohort" value={COHORTS[0].enrolled} note="Winter 2027 · enrolled" />
        <Stat label="Graduating" value={COHORTS[1].roster.filter((r) => r[1] >= 10).length} note="Fall 2026 · all 10 sessions" />
        <Stat label="Initiation ready" value={`${ready}/${roster.length}`} note="Covenant, shirt size, leadership approval" />
        <Stat label="Trainers in rotation" value="6" note="Session 8 needs a backup" />
      </Row>

      <Card title="Cohort attendance" sub="Each session is offered twice. Attending either (or both) counts as one session credit."
        right={<Chips label="Cohort" value={cohortId} onChange={setCohortId} options={COHORTS.map((c) => [c.id, c.name])} />}>
        <div style={sx('display:flex;flex-wrap:wrap;gap:8px;font-size:13px;color:var(--text-2)')}>
          <Pill tone={cohort.status === 'Active' ? 'green' : 'blue'}>{cohort.status}</Pill>
          <span>Trainer: <b>{cohort.trainer}</b> · Backup: {cohort.backup} · Started {cohort.start}</span>
        </div>
        <div style={sx('overflow-x:auto')}>
          <table style={sx('border-collapse:separate;border-spacing:4px;font-size:13px;min-width:720px;width:100%')}>
            <thead>
              <tr>
                <th style={sx('text-align:left;font-size:12px;color:var(--muted);font-weight:600;padding:4px 8px')}>Trainee</th>
                {SESSIONS.map((s, i) => <th key={s} title={s} style={sx('font-size:12px;color:var(--muted);font-weight:600;padding:4px')}>{i + 1}</th>)}
                <th style={sx('font-size:12px;color:var(--muted);font-weight:600;padding:4px 8px;text-align:right')}>Done</th>
              </tr>
            </thead>
            <tbody>
              {cohort.roster.map(([name, n]) => (
                <tr key={name}>
                  <td style={sx('padding:4px 8px;font-weight:600;white-space:nowrap')}>{name}</td>
                  {SESSIONS.map((s, i) => {
                    const st = i < n ? 'background:#15803D' : i < cohort.session - 1 ? 'background:var(--tint-red)' : 'background:var(--surface-2)';
                    return <td key={s} title={`${s}: ${i < n ? 'attended' : i < cohort.session - 1 ? 'missed' : 'upcoming'}`} style={sx('height:28px;border-radius:6px;' + st)} />;
                  })}
                  <td style={sx('padding:4px 8px;text-align:right;font-weight:700')}>{n}/10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div style={sx('display:flex;gap:16px;font-size:12px;color:var(--muted);flex-wrap:wrap')}>
          <span style={sx('display:flex;align-items:center;gap:6px')}><span style={sx('width:12px;height:12px;border-radius:3px;background:#15803D')} />Attended</span>
          <span style={sx('display:flex;align-items:center;gap:6px')}><span style={sx('width:12px;height:12px;border-radius:3px;background:var(--tint-red)')} />Missed — needs a make-up</span>
          <span style={sx('display:flex;align-items:center;gap:6px')}><span style={sx('width:12px;height:12px;border-radius:3px;background:var(--surface-2)')} />Upcoming</span>
        </div>
      </Card>

      <Row>
        <Card title="Winter initiation roster" sub="Sun Dec 20 · God’s Point. Graduation doesn’t activate membership; initiation does." style="flex:2 1 480px">
          <Table
            rows={roster.map((r, i) => ({ ...r, id: i }))}
            minWidth={520}
            columns={[
              { key: 'name', label: 'Graduate', tdStyle: 'font-weight:600' },
              { key: 'covenant', label: 'Covenant', render: (r) => (r.covenant ? <Pill tone="green">Signed</Pill> : <Pill tone="amber">Not signed</Pill>) },
              { key: 'shirt', label: 'Shirt', render: (r) => (r.shirt === '—' ? <Pill tone="amber">Missing</Pill> : r.shirt) },
              { key: 'approved', label: 'Leadership', render: (r) => (r.approved ? <Pill tone="green">Approved</Pill> : <Pill tone="amber">Pending</Pill>) },
              { key: 'x', label: '', render: (r) => (!r.covenant || r.shirt === '—' || !r.approved
                ? <Button onClick={() => setRoster(roster.map((x) => (x.name === r.name ? { ...x, covenant: true, approved: true, shirt: x.shirt === '—' ? 'M' : x.shirt } : x)))}>Mark complete</Button>
                : <span style={sx('color:var(--green-text);font-weight:600;font-size:13px')}>✓ Ready</span>) },
            ]}
          />
        </Card>
        <Card title="Curriculum" sub="10 unique sessions" style="flex:1 1 280px">
          <ol style={sx('margin:0;padding-left:20px;display:flex;flex-direction:column;gap:8px;font-size:14px')}>
            {SESSIONS.map((s) => <li key={s}>{s}</li>)}
          </ol>
        </Card>
      </Row>
    </Page>
  );
}
