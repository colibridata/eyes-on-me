import { useMemo, useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Avatar, Button, Chips, Search, Table, Drawer, KV, Bar, Row, Stat } from './ui.jsx';
import { MEMBERS, REGIONS, REGION_NAME } from './data.js';

const STATUS_TONE = { Active: 'green', Inactive: 'amber', 'In training': 'blue', Applicant: 'purple' };

export default function Members() {
  const [q, setQ] = useState('');
  const [region, setRegion] = useState('all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null);
  const [approved, setApproved] = useState({});

  const rows = useMemo(() => MEMBERS
    .map((m) => (approved[m.id] ? { ...m, status: 'In training' } : m))
    .filter((m) => (region === 'all' || m.region === region) && (status === 'all' || m.status === status) && m.name.toLowerCase().includes(q.toLowerCase())),
  [q, region, status, approved]);

  const counts = (s) => MEMBERS.filter((m) => m.status === s).length;
  const sel = open && rows.find((m) => m.id === open.id);

  return (
    <Page title="Members" actions={<><Button>Import from GroupMe</Button><Button variant="primary">Add member</Button></>}>
      <Row>
        <Stat label="Active members" value={counts('Active')} note="DTS + LDTS, initiated" />
        <Stat label="In training" value={counts('In training') + Object.keys(approved).length} note="Not yet initiated" />
        <Stat label="Applicants" value={counts('Applicant') - Object.keys(approved).length} note="Waiting for approval" />
        <Stat label="Inactive 30+ days" value={counts('Inactive')} note="Regional leaders notified" />
      </Row>
      <Card>
        <div style={sx('display:flex;flex-wrap:wrap;gap:12px;align-items:center')}>
          <Search value={q} onChange={setQ} placeholder="Search members" />
          <Chips label="Region" value={region} onChange={setRegion} options={[['all', 'All regions'], ...REGIONS.map((r) => [r.id, r.name])]} />
        </div>
        <Chips label="Status" value={status} onChange={setStatus} options={[['all', 'Any status'], ['Active', 'Active'], ['In training', 'In training'], ['Applicant', 'Applicants'], ['Inactive', 'Inactive']]} />
        <Table
          onRow={setOpen}
          rows={rows}
          empty="No members match these filters."
          columns={[
            { key: 'name', label: 'Member', render: (m) => <div style={sx('display:flex;align-items:center;gap:10px')}><Avatar initials={m.initials} /><div><div style={sx('font-weight:600')}>{m.name}</div><div style={sx('font-size:12px;color:var(--muted)')}>{m.phone}</div></div></div> },
            { key: 'role', label: 'Role' },
            { key: 'region', label: 'Region', render: (m) => REGION_NAME[m.region] },
            { key: 'status', label: 'Status', render: (m) => <Pill tone={STATUS_TONE[m.status]}>{m.status}</Pill> },
            { key: 'lang', label: 'Lang' },
            { key: 'shares', label: 'Shares (12 mo)', tdStyle: 'font-weight:700' },
            { key: 'last', label: 'Last active', render: (m) => (m.lastActive >= 30 ? <Pill tone="amber">{m.lastActive} days ago</Pill> : m.lastActive === 1 ? 'Today' : m.lastActive + ' days ago') },
          ]}
        />
      </Card>

      <Drawer open={!!sel} onClose={() => setOpen(null)} title="Member profile">
        {sel && (
          <>
            <div style={sx('display:flex;align-items:center;gap:14px')}>
              <Avatar initials={sel.initials} size={56} />
              <div>
                <div style={sx("font-family:'Plus Jakarta Sans',Inter,sans-serif;font-weight:800;font-size:20px")}>{sel.name}</div>
                <div style={sx('display:flex;gap:6px;margin-top:6px;flex-wrap:wrap')}><Pill tone={STATUS_TONE[sel.status]}>{sel.status}</Pill><Pill>{sel.role}</Pill><Pill>{sel.lang === 'ES' ? 'Español' : 'English'}</Pill></div>
              </div>
            </div>
            {sel.status === 'Applicant' && (
              <div style={sx('background:var(--tint-purple);border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:10px')}>
                <div style={sx('font-size:14px')}>Applied through the public site for the Winter 2027 training cohort.</div>
                <div style={sx('display:flex;gap:8px')}><Button variant="primary" onClick={() => { setApproved({ ...approved, [sel.id]: true }); }}>Approve for training</Button><Button>Decline</Button></div>
              </div>
            )}
            <div>
              <KV k="Region" v={REGION_NAME[sel.region]} />
              <KV k="Home ZIP" v={sel.zip} />
              <KV k="Phone" v={sel.phone} />
              <KV k="Initiated" v={sel.initiated} />
              <KV k="Covenant" v={sel.covenant} />
              <KV k="Shirt size" v={sel.shirt} />
            </div>
            <div style={sx('display:flex;flex-direction:column;gap:10px')}>
              <div style={sx('font-weight:700')}>Ministry</div>
              <KV k="Paul" v={sel.paul} />
              <KV k="Timothys" v={sel.timothys} />
              <KV k="Gospel shares (12 mo)" v={sel.shares} />
              <div style={sx('display:flex;align-items:center;justify-content:space-between;font-size:14px;padding:8px 0')}>
                <span style={sx('color:var(--muted)')}>Entry-level training</span>
                <span style={sx('display:flex;align-items:center;gap:8px;font-weight:600')}><Bar pct={sel.training * 10} />{sel.training}/10</span>
              </div>
            </div>
            <div style={sx('display:flex;gap:8px;flex-wrap:wrap')}><Button>Message</Button><Button>Change role</Button><Button>Move region</Button></div>
          </>
        )}
      </Drawer>
    </Page>
  );
}
