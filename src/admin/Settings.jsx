import { useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Button, Row, Toggle, Table, Avatar } from './ui.jsx';
import { REGIONS, REGION_NAME } from './data.js';
import { useStore } from '../store.jsx';

const PERMS = [
  ['Log gospel shares', [1, 1, 1, 1, 1, 1]],
  ['See own region’s reports', [0, 0, 0, 0, 1, 1]],
  ['See all regions’ reports', [0, 0, 0, 0, 0, 1]],
  ['Approve applicants', [0, 0, 0, 0, 1, 1]],
  ['Run training sessions', [0, 0, 0, 1, 1, 1]],
  ['Post announcements', [0, 0, 0, 1, 1, 1]],
  ['Post in Covenant channel', [0, 0, 0, 0, 0, 1]],
  ['Manage roles and settings', [0, 0, 0, 0, 0, 1]],
];
const ROLE_COLS = ['DTS', 'LDTS', 'Recon', 'Trainer', 'Regional leader', 'Executive'];

const GROUP_RULES = [
  ['DTS & LDTS General', 'Every initiated DTS and LDTS member'],
  ['<Region> Region', 'Members whose home region matches; moving regions moves them'],
  ['Covenant', 'All initiated members · leadership-only posting'],
  ['Trainers', 'Members in the trainer rotation'],
  ['DTS Español', 'Members who chose Spanish'],
];

export default function Settings() {
  const [perms, setPerms] = useState(PERMS.map(([, v]) => v.map(Boolean)));
  const [ints, setInts] = useState({ nexus: false, sms: true, email: true });
  const [saved, setSaved] = useState(false);

  const flip = (r, c) => { setPerms(perms.map((row, i) => (i !== r ? row : row.map((v, j) => (j === c ? !v : v))))); setSaved(false); };

  return (
    <Page title="Settings" eyebrow="Sample data · Organization">
      <Row>
        <Card title="Regions" sub="Members get a home region from their ZIP code" style="flex:1 1 360px" right={<Button>Add region</Button>}>
          <Table
            rows={REGIONS}
            minWidth={380}
            columns={[
              { key: 'name', label: 'Region', tdStyle: 'font-weight:600' },
              { key: 'leader', label: 'Leader' },
              { key: 'members', label: 'Members' },
            ]}
          />
        </Card>
        <Card title="Integrations" style="flex:1 1 320px">
          {[
            ['nexus', 'Nexus CRM', 'Pending discovery with Rod: exact product, access and what syncs'],
            ['sms', 'SMS follow-up', 'Texts people who opt in after a share'],
            ['email', 'Monthly report email', 'Sends the PDF to leadership on the 1st'],
          ].map(([k, l, n]) => (
            <div key={k} style={sx('display:flex;align-items:center;gap:12px;padding:6px 0')}>
              <div style={sx('flex:1')}><div style={sx('font-size:14px;font-weight:600')}>{l}</div><div style={sx('font-size:12px;color:var(--muted)')}>{n}</div></div>
              <Toggle checked={ints[k]} onChange={(v) => setInts({ ...ints, [k]: v })} label={l} />
            </div>
          ))}
        </Card>
      </Row>

      <TeamRoles />

      <Card title="Roles & permissions" sub="Enforced by database security rules, so each person only ever sees what their role allows"
        right={<><Button variant="primary" onClick={() => setSaved(true)}>Save changes</Button>{saved && <span role="status" style={sx('font-size:13px;color:var(--green-text);font-weight:600')}>✓ Saved</span>}</>}>
        <div style={sx('overflow-x:auto')}>
          <table style={sx('width:100%;border-collapse:collapse;font-size:14px;min-width:720px')}>
            <thead>
              <tr style={sx('text-align:left;color:var(--muted);font-size:12px')}>
                <th style={sx('padding:10px 8px;border-bottom:1px solid var(--line);font-weight:600')}>Permission</th>
                {ROLE_COLS.map((r) => <th key={r} style={sx('padding:10px 8px;border-bottom:1px solid var(--line);font-weight:600;text-align:center')}>{r}</th>)}
              </tr>
            </thead>
            <tbody>
              {PERMS.map(([label], r) => (
                <tr key={label}>
                  <td style={sx('padding:10px 8px;border-bottom:1px solid var(--line);font-weight:500')}>{label}</td>
                  {ROLE_COLS.map((role, c) => (
                    <td key={role} style={sx('padding:10px 8px;border-bottom:1px solid var(--line);text-align:center')}>
                      <input type="checkbox" aria-label={`${role}: ${label}`} checked={perms[r][c]} onChange={() => flip(r, c)} style={sx('width:20px;height:20px;accent-color:#15803D')} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Automatic chat groups" sub="People are added and removed automatically. Nobody has to manage member lists.">
        {GROUP_RULES.map(([g, rule]) => (
          <div key={g} style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:12px;background:var(--surface-2);border-radius:14px')}>
            <Pill tone="green">AUTO</Pill>
            <div style={sx('flex:1;min-width:200px')}><div style={sx('font-weight:600;font-size:14px')}>{g}</div><div style={sx('font-size:12px;color:var(--muted)')}>{rule}</div></div>
            <Button>Edit rule</Button>
          </div>
        ))}
      </Card>
    </Page>
  );
}

function TeamRoles() {
  const { members } = useStore();
  const staff = members.filter((m) => ['Trainer', 'Regional leader', 'Executive / Admin'].includes(m.role));
  const order = { 'Executive / Admin': 0, 'Regional leader': 1, Trainer: 2 };
  staff.sort((a, b) => order[a.role] - order[b.role] || a.name.localeCompare(b.name));
  return (
    <Card title="Team & roles" sub="Everyone with leadership access. To add someone or change a role, open them on the Members page."
      right={<a href="#/admin/members" style={sx('text-decoration:none;background:var(--chrome);color:#FFFFFF;border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;min-height:44px;display:inline-flex;align-items:center')}>Add or change roles</a>}>
      <Table
        rows={staff}
        minWidth={560}
        columns={[
          { key: 'name', label: 'Person', render: (m) => <div style={sx('display:flex;align-items:center;gap:10px')}><Avatar initials={m.initials} /><span style={sx('font-weight:600')}>{m.name}</span></div> },
          { key: 'role', label: 'Role', render: (m) => <Pill tone={m.role === 'Trainer' ? 'blue' : 'dark'}>{m.role}</Pill> },
          { key: 'scope', label: 'Access', render: (m) => (m.role === 'Executive / Admin' ? 'All regions' : m.role === 'Regional leader' ? REGION_NAME[m.leads || m.region] : m.rotation ? 'Trainer rotation' : 'Not in rotation') },
          { key: 'last', label: 'Last change', render: (m) => <span style={sx('font-size:12px;color:var(--muted)')}>{(m.history || [])[0] || '—'}</span> },
        ]}
      />
    </Card>
  );
}
