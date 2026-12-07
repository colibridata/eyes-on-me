import { useMemo, useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Chips, Table, Row, Stat } from './ui.jsx';
import { SHARES, OUTCOME_TONE, REGIONS, REGION_NAME } from './data.js';
import { useScope } from '../role.jsx';

const FOLLOW_TONE = { 'Needs follow-up': 'amber', 'Connected to church': 'green' };

export default function Outreach() {
  const locked = useScope();
  const [region, setRegion] = useState(locked || 'all');
  const [outcome, setOutcome] = useState('all');
  const [assigned, setAssigned] = useState({});

  const rows = useMemo(() => SHARES
    .map((s) => (assigned[s.id] ? { ...s, status: 'Assigned to ' + REGIONS.find((r) => r.id === s.region).leader } : s))
    .filter((s) => (region === 'all' || s.region === region) && (outcome === 'all' || s.outcome === outcome)), [region, outcome, assigned]);
  const queue = rows.filter((s) => s.status === 'Needs follow-up');

  return (
    <Page title="Outreach" eyebrow="Sample data · Gospel share log" actions={<Button>Export CSV</Button>}>
      <Row>
        <Stat label="Shares this week" value="31" note="Shared encounters counted once" />
        <Stat label="Professions of faith" value="6" note="This week" />
        <Stat label="Opted in to follow-up" value="9" note="SMS consent recorded" />
        <Stat label="Waiting for follow-up" value={SHARES.filter((s) => s.status === 'Needs follow-up').length - Object.keys(assigned).length} note="Over 48 hours gets flagged" />
      </Row>

      {queue.length > 0 && (
        <Card title="Follow-up queue" sub="People who opted in and haven't been contacted yet" right={<Pill tone="amber">{queue.length} waiting</Pill>}>
          {queue.map((s) => (
            <div key={s.id} style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:14px;background:var(--surface-2);border-radius:14px')}>
              <Pill tone={OUTCOME_TONE[s.outcome]}>{s.outcome}</Pill>
              <div style={sx('flex:1;min-width:200px')}>
                <div style={sx('font-weight:600;font-size:14px')}>{s.contact} · ZIP {s.zip}</div>
                <div style={sx('font-size:12px;color:var(--muted);margin-top:2px')}>Shared by {s.by.join(' & ')} · {s.date}, {s.time}</div>
              </div>
              <Button variant="dark" onClick={() => setAssigned({ ...assigned, [s.id]: true })}>Assign to regional leader</Button>
            </div>
          ))}
        </Card>
      )}

      <Card title="Share log" sub="Every logged encounter. Anonymous shares still count; no personal details are stored.">
        <div style={sx('display:flex;flex-direction:column;gap:10px')}>
          <Chips label="Region" value={region} onChange={setRegion} options={locked ? [[locked, REGION_NAME[locked] + ' (your region)']] : [['all', 'All regions'], ...REGIONS.map((r) => [r.id, r.name])]} />
          <Chips label="Outcome" value={outcome} onChange={setOutcome} options={[['all', 'Any outcome'], ...Object.keys(OUTCOME_TONE).map((o) => [o, o])]} />
        </div>
        <Table
          rows={rows}
          minWidth={820}
          empty="No shares match these filters."
          columns={[
            { key: 'date', label: 'When', render: (s) => <div><div style={sx('font-weight:600')}>{s.date}</div><div style={sx('font-size:12px;color:var(--muted)')}>{s.time}</div></div> },
            { key: 'by', label: 'Shared by', render: (s) => <div>{s.by.join(' & ')}{s.by.length > 1 && <div style={sx('font-size:12px;color:var(--muted)')}>Counted once · credits both</div>}</div> },
            { key: 'outcome', label: 'Outcome', render: (s) => <Pill tone={OUTCOME_TONE[s.outcome]}>{s.outcome}</Pill> },
            { key: 'contact', label: 'Contact' },
            { key: 'zip', label: 'ZIP', render: (s) => <div>{s.zip}<div style={sx('font-size:12px;color:var(--muted)')}>{REGION_NAME[s.region]}</div></div> },
            { key: 'status', label: 'Follow-up', render: (s) => (s.status === '—' ? <span style={sx('color:var(--muted)')}>—</span> : <Pill tone={FOLLOW_TONE[s.status] || 'blue'}>{s.status}</Pill>) },
          ]}
        />
      </Card>
    </Page>
  );
}
