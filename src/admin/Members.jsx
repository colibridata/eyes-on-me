import { useMemo, useState } from 'react';
import { sx } from '../sx.js';
import { Page, Card, Pill, Avatar, Button, Chips, Search, Table, Drawer, KV, Bar, Row, Stat, Field, INPUT } from './ui.jsx';
import { MEMBERS, REGIONS, REGION_NAME } from './data.js';
import { useScope } from '../role.jsx';

const STATUS_TONE = { Active: 'green', Inactive: 'amber', 'In training': 'blue', Applicant: 'purple' };

// Demo rule: home region comes from the ZIP code. In the real build this is a zip_regions table.
function regionFromZip(zip) {
  if (/^799/.test(zip)) return 'el';
  if (['77423', '77494', '77441', '77493'].includes(zip)) return 'bk';
  if (['77036', '77074', '77081', '77099', '77031', '77072', '77057'].includes(zip)) return 'sw';
  if (/^77\d{3}$/.test(zip)) return 'east';
  return '';
}

const BLANK = { first: '', last: '', phone: '', email: '', zip: '', region: '', role: 'DTS', status: 'Applicant', lang: 'EN', shirt: '', paul: '' };

function formatPhone(v) {
  const d = v.replace(/\D/g, '').slice(0, 10);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
}

export default function Members() {
  const [q, setQ] = useState('');
  const locked = useScope();
  const [region, setRegion] = useState(locked || 'all');
  const [status, setStatus] = useState('all');
  const [open, setOpen] = useState(null);
  const [members, setMembers] = useState(MEMBERS);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(BLANK);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState('');

  const rows = useMemo(() => members
    .filter((m) => (region === 'all' || m.region === region) && (status === 'all' || m.status === status) && m.name.toLowerCase().includes(q.toLowerCase())),
  [members, q, region, status]);

  const counts = (s) => members.filter((m) => m.status === s).length;
  const sel = open && members.find((m) => m.id === open.id);

  const set = (k) => (e) => {
    let v = e.target.value;
    if (k === 'phone') v = formatPhone(v);
    const next = { ...form, [k]: v };
    if (k === 'zip') { v = v.replace(/\D/g, '').slice(0, 5); next.zip = v; if (v.length === 5) next.region = regionFromZip(v) || next.region; }
    setForm(next);
    if (errors[k] || (next.region && errors.region)) setErrors({ ...errors, [k]: undefined, ...(next.region ? { region: undefined } : {}) });
  };

  const save = (e) => {
    e.preventDefault();
    const err = {};
    if (!form.first.trim()) err.first = 'Required';
    if (!form.last.trim()) err.last = 'Required';
    if (form.phone.replace(/\D/g, '').length !== 10) err.phone = 'Enter a 10-digit phone number';
    if (form.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) err.email = 'Check the email address';
    if (!/^\d{5}$/.test(form.zip)) err.zip = 'Enter a 5-digit ZIP';
    if (!form.region) err.region = 'Pick a region';
    if (Object.keys(err).length) { setErrors(err); return; }
    const name = `${form.first.trim()} ${form.last.trim()}`;
    const m = {
      id: Date.now(), name, initials: (form.first[0] + form.last[0]).toUpperCase(), region: form.region, role: form.role, status: form.status,
      lang: form.lang, initiated: form.status === 'Active' ? 'Dec 2026' : '—', paul: form.paul || '—', timothys: 0, shares: 0,
      training: form.status === 'Active' ? 10 : 0, lastActive: 1, phone: form.phone, zip: form.zip, shirt: form.shirt || '—',
      covenant: form.status === 'Active' ? 'v2 signed' : 'Not yet', email: form.email,
    };
    setMembers([m, ...members]);
    setAdding(false);
    setForm(BLANK);
    setErrors({});
    setRegion('all'); setStatus('all'); setQ('');
    setToast(`${name} added to ${REGION_NAME[form.region]}. They’ll get a text invite to set up their account.`);
    setTimeout(() => setToast(''), 5000);
  };

  const approve = (id) => setMembers(members.map((m) => (m.id === id ? { ...m, status: 'In training' } : m)));

  return (
    <Page title="Members" actions={<Button variant="primary" onClick={() => setAdding(true)}>Add member</Button>}>
      {toast && <div role="status" className="screen-in" style={sx('background:var(--tint-green);color:var(--green-text);border-radius:14px;padding:12px 16px;font-size:14px;font-weight:600')}>✓ {toast}</div>}
      <Row>
        <Stat label="Active members" value={counts('Active')} note="DTS + LDTS, initiated" />
        <Stat label="In training" value={counts('In training')} note="Not yet initiated" />
        <Stat label="Applicants" value={counts('Applicant')} note="Waiting for approval" />
        <Stat label="Inactive 30+ days" value={counts('Inactive')} note="Regional leaders notified" />
      </Row>
      <Card>
        <div style={sx('display:flex;flex-wrap:wrap;gap:12px;align-items:center')}>
          <Search value={q} onChange={setQ} placeholder="Search members" />
          <Chips label="Region" value={region} onChange={setRegion} options={locked ? [[locked, REGION_NAME[locked] + ' (your region)']] : [['all', 'All regions'], ...REGIONS.map((r) => [r.id, r.name])]} />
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
                <div style={sx('display:flex;gap:8px')}><Button variant="primary" onClick={() => approve(sel.id)}>Approve for training</Button><Button>Decline</Button></div>
              </div>
            )}
            <div>
              <KV k="Region" v={REGION_NAME[sel.region]} />
              <KV k="Home ZIP" v={sel.zip} />
              <KV k="Phone" v={sel.phone} />
              {sel.email && <KV k="Email" v={sel.email} />}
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

      <Drawer open={adding} onClose={() => { setAdding(false); setErrors({}); }} title="Add member">
        <form onSubmit={save} noValidate style={sx('display:flex;flex-direction:column;gap:16px')}>
          <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}>
            <F label="First name" err={errors.first}><input autoFocus style={INPUT} value={form.first} onChange={set('first')} autoComplete="given-name" /></F>
            <F label="Last name" err={errors.last}><input style={INPUT} value={form.last} onChange={set('last')} autoComplete="family-name" /></F>
          </div>
          <F label="Mobile phone" err={errors.phone} hint="Used for sign-in and the text invite"><input style={INPUT} inputMode="tel" value={form.phone} onChange={set('phone')} placeholder="(713) 555-0100" /></F>
          <F label="Email (optional)" err={errors.email}><input style={INPUT} type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" /></F>
          <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}>
            <F label="Home ZIP" err={errors.zip}><input style={INPUT} inputMode="numeric" value={form.zip} onChange={set('zip')} placeholder="77020" /></F>
            <F label="Region" err={errors.region} hint={form.zip.length === 5 && regionFromZip(form.zip) ? 'Set from ZIP' : undefined}>
              <select style={INPUT} value={form.region} onChange={set('region')}>
                <option value="">Choose…</option>
                {REGIONS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </F>
          </div>
          <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}>
            <F label="Status">
              <select style={INPUT} value={form.status} onChange={set('status')}>
                {['Applicant', 'In training', 'Active'].map((v) => <option key={v}>{v}</option>)}
              </select>
            </F>
            <F label="Role">
              <select style={INPUT} value={form.role} onChange={set('role')}>
                {['DTS', 'LDTS', 'Recon', 'Trainer', 'Regional leader'].map((v) => <option key={v}>{v}</option>)}
              </select>
            </F>
          </div>
          <div style={sx('display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px')}>
            <F label="Language">
              <select style={INPUT} value={form.lang} onChange={set('lang')}><option value="EN">English</option><option value="ES">Español</option></select>
            </F>
            <F label="Shirt size">
              <select style={INPUT} value={form.shirt} onChange={set('shirt')}><option value="">Not yet</option>{['S', 'M', 'L', 'XL', '2XL'].map((v) => <option key={v}>{v}</option>)}</select>
            </F>
          </div>
          <F label="Paul (optional)" hint="Can be assigned later on the Discipleship page">
            <select style={INPUT} value={form.paul} onChange={set('paul')}>
              <option value="">No Paul yet</option>
              {members.filter((m) => m.status === 'Active').map((m) => <option key={m.id}>{m.name}</option>)}
            </select>
          </F>
          <div style={sx('font-size:13px;color:var(--muted);line-height:1.5')}>
            Status and role decide what they can see. Applicants and people in training don’t get member chat groups until they’re initiated.
          </div>
          <div style={sx('display:flex;gap:8px;flex-wrap:wrap')}>
            <Button type="submit" variant="primary">Add member</Button>
            <Button onClick={() => { setAdding(false); setErrors({}); }}>Cancel</Button>
          </div>
        </form>
      </Drawer>
    </Page>
  );
}

function F({ label, err, hint, children }) {
  return (
    <Field label={label}>
      {children}
      {err ? <span role="alert" style={sx('font-size:12px;font-weight:600;color:var(--red-text)')}>{err}</span>
        : hint ? <span style={sx('font-size:12px;font-weight:400;color:var(--muted)')}>{hint}</span> : null}
    </Field>
  );
}
