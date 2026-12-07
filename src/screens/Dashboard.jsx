import { useMemo, useState } from 'react';
import { sx } from '../sx.js';

const H = "font-family:'Plus Jakarta Sans',Inter,sans-serif;";
const CARD = 'background:#FFFFFF;border-radius:20px;padding:24px;box-shadow:0 1px 2px rgba(15,19,17,0.04),0 6px 20px rgba(15,19,17,0.04);';
const H2 = H + 'margin:0;font-weight:700;font-size:18px';
const SUB = 'font-size:13px;color:#5B635E;margin-top:4px';

const NAV = ['Reports', 'Members', 'Outreach', 'Discipleship', 'Training & initiation', 'Events', 'Announcements', 'Settings'];

const REGIONS = [
  { id: 'east', name: 'East Houston', leader: 'R. Alvarez', members: 64, w: 0.40 },
  { id: 'sw', name: 'Southwest', leader: 'T. Moore', members: 41, w: 0.27 },
  { id: 'el', name: 'El Paso', leader: 'M. Ortiz', members: 17, w: 0.18 },
  { id: 'bk', name: 'Brookshire', leader: 'L. Garza', members: 22, w: 0.15 },
];
const REGION_NAME = Object.fromEntries(REGIONS.map((r) => [r.id, r.name]));

const PERIODS = {
  d30: { label: 'Last 30 days', n: 30, base: 7, short: '30 days', vs: 'vs prior 30 days', note: 'Daily totals', scale: 1 / 12 },
  qtr: { label: 'This quarter', n: 13, base: 16, short: 'Quarter', vs: 'vs last quarter', note: 'Weekly totals', scale: 1 / 4 },
  year: { label: 'Last 12 months', n: 12, base: 68, short: '12 months', vs: 'vs prior year', note: 'Monthly totals', scale: 1 },
};

const OUTCOMES = [
  { label: 'Profession of faith', color: '#15803D', f: 0.19 },
  { label: 'Interested', color: '#F59E0B', f: 0.35 },
  { label: 'Already a Christian', color: '#2563EB', f: 0.27 },
  { label: 'Declined', color: '#B91C1C', f: 0.13 },
  { label: 'Undisclosed', color: '#9CA3AF', f: 0.06 },
];

const ZIPS = [
  ['77020', 'Denver Harbor', 'east', 1.0], ['77011', 'Magnolia Park', 'east', 0.82], ['77012', 'Harrisburg', 'east', 0.55], ['77029', 'Galena Park', 'east', 0.31],
  ['77036', 'Sharpstown', 'sw', 0.74], ['77074', 'Braeburn', 'sw', 0.48], ['77081', 'Gulfton', 'sw', 0.66], ['77099', 'Alief', 'sw', 0.22],
  ['79901', 'Downtown EP', 'el', 0.58], ['79905', 'Segundo Barrio', 'el', 0.44], ['77423', 'Brookshire', 'bk', 0.5], ['77494', 'Katy', 'bk', 0.18],
];
const RAMP = [['#ECFDF3', '#166534'], ['#A7E3BC', '#14532D'], ['#4CB97A', '#FFFFFF'], ['#166534', '#FFFFFF']];

const PEOPLE = [
  ['Marcus Ramirez', 'MR', 'east', 48, 2, 6, 2], ['Andre Williams', 'AW', 'east', 61, 4, 10, 1], ['Jordan Reyes', 'JR', 'east', 22, 0, 4, 3],
  ['Tasha Moore', 'TM', 'sw', 55, 3, 10, 2], ['Kevin Tran', 'KT', 'sw', 30, 1, 8, 5], ['Luis Garza', 'LG', 'bk', 39, 3, 10, 1],
  ['Daniel Ortiz', 'DO', 'el', 44, 2, 7, 4], ['Brianna Lopez', 'BL', 'el', 18, 1, 3, 34], ['Chris Hall', 'CH', 'sw', 9, 0, 2, 41],
  ['Rosa Alvarez', 'RA', 'east', 52, 5, 10, 1],
];

const TAGS = {
  App: 'background:#DBEAFE;color:#1E40AF', Grad: 'background:#DCFCE7;color:#166534', Init: 'background:#EDE9FE;color:#5B21B6',
  Care: 'background:#FEF3C7;color:#92400E', Train: 'background:#E7E9E6;color:#3F4642',
};

const MONTHS = ['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];

// Sample data generator — replaced by Supabase queries when the backend is wired in.
function buildData(period, region, sort) {
  const pd = PERIODS[period];
  const rw = region === 'all' ? 1 : REGIONS.find((r) => r.id === region).w;
  const wave = (i, seed) => 0.78 + 0.22 * Math.sin(i * 0.9 + seed) + 0.12 * Math.cos(i * 2.3 + seed * 2) + i * 0.025;
  const cur = Array.from({ length: pd.n }, (_, i) => Math.max(1, Math.round(pd.base * rw * wave(i, 1.3))));
  const prev = Array.from({ length: pd.n }, (_, i) => Math.max(1, Math.round(pd.base * rw * 0.84 * wave(i, 2.1))));
  const top = Math.ceil(Math.max(...cur, ...prev) / 10) * 10 || 10;
  const xy = (arr) => arr.map((v, i) => [(i / (pd.n - 1)) * 600, 200 - (v / top) * 190]);
  const cp = xy(cur);
  const pts = (p) => p.map(([x, y]) => x.toFixed(1) + ',' + y.toFixed(1)).join(' ');
  const xLabels = period === 'year' ? MONTHS.filter((_, i) => i % 2 === 0)
    : period === 'qtr' ? ['Wk 1', 'Wk 4', 'Wk 7', 'Wk 10', 'Wk 13']
    : ['Nov 7', 'Nov 14', 'Nov 21', 'Nov 28', 'Dec 6'];

  const total = cur.reduce((a, b) => a + b, 0);
  const prevTotal = prev.reduce((a, b) => a + b, 0);
  const pct = (a, b) => Math.round(((a - b) / b) * 100);
  const prof = Math.round(total * 0.19);
  const grads = Math.max(1, Math.round(41 * rw * (period === 'year' ? 1 : period === 'qtr' ? 0.27 : 0.1)));
  const kpis = [
    ['Gospel shares', total.toLocaleString(), pct(total, prevTotal)],
    ['Professions of faith', prof, pct(prof, Math.round(prevTotal * 0.18))],
    ['Active Paul/Timothy pairs', Math.max(2, Math.round(73 * rw)), 9],
    ['Training graduates', grads, 14],
  ];

  const yearTotal = Math.round(total / rw);
  const rb = REGIONS.map((r) => ({ ...r, n: Math.round(yearTotal * r.w) })).sort((a, b) => b.n - a.n);

  const zips = ZIPS.map(([zip, area, rid, f]) => {
    const on = region === 'all' || region === rid;
    const b = f > 0.75 ? 3 : f > 0.5 ? 2 : f > 0.3 ? 1 : 0;
    return { zip, area, on, n: Math.round(total * 0.16 * f * (region === 'all' ? 1 : 2.2)), colors: on ? RAMP[b] : ['#F3F4F2', '#9AA39D'] };
  });

  const key = { shares: 'shares', disc: 'timothys', train: 'training' }[sort];
  const people = PEOPLE.filter((p) => region === 'all' || p[2] === region)
    .map(([name, initials, rid, sh, tim, tr, days]) => ({ name, initials, region: REGION_NAME[rid], shares: Math.round(sh * pd.scale), timothys: tim, training: tr, days }))
    .sort((a, b) => b[key] - a[key]);

  return { pd, curPts: pts(cp), prevPts: pts(xy(prev)), areaD: 'M0,200 ' + cp.map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`).join(' ') + ' L600,200 Z', top, xLabels, total, kpis, rb, zips, people };
}

export default function Dashboard() {
  const [period, setPeriod] = useState('year');
  const [region, setRegion] = useState('all');
  const [sort, setSort] = useState('shares');
  const [done, setDone] = useState({});
  const d = useMemo(() => buildData(period, region, sort), [period, region, sort]);
  const periodLabel = d.pd.label + (region === 'all' ? ' · All regions' : ' · ' + REGION_NAME[region]);
  const inactive = d.people.filter((p) => p.days >= 30).length;
  const rmax = d.rb[0].n;

  const actions = [
    { id: 1, tag: 'App', title: 'Training registration — Daniel O.', meta: 'Public site · East Houston · 2 days ago', cta: 'Approve' },
    { id: 2, tag: 'Grad', title: 'Fall cohort: 11 graduates ready', meta: 'All 10 unique sessions complete', cta: 'Approve' },
    { id: 3, tag: 'Init', title: 'Winter initiation roster — 9 graduates', meta: 'Covenant signed · shirt sizes 7 of 9', cta: 'Review' },
    { id: 4, tag: 'Care', title: (inactive || 2) + ((inactive || 2) === 1 ? ' member' : ' members') + ' inactive 30+ days', meta: 'Regional leaders notified', cta: 'Assign' },
    { id: 5, tag: 'Train', title: 'Session 8 needs a backup trainer', meta: 'Thu Jan 21 · rotation pool: 6 eligible', cta: 'Assign' },
  ].filter((a) => !done[a.id]);

  const th = (k) => sx('background:' + (sort === k ? '#ECFDF3' : 'transparent') + ';color:' + (sort === k ? '#166534' : '#5B635E') + ';border:none;border-radius:8px;padding:8px;font-size:12px;font-weight:600;min-height:36px;text-align:left');
  const TD = 'padding:12px 8px;border-bottom:1px solid #F0F2EE';
  const THC = 'padding:10px 8px;border-bottom:1px solid #E3E6E1;font-weight:600';

  return (
    <div style={sx('display:flex;flex-wrap:wrap;background:#F5F6F3;color:#0F1311;flex:1')}>
      <nav aria-label="Leadership" style={sx('flex:1 1 220px;max-width:248px;background:#0F1311;color:#FFFFFF;padding:28px 16px;display:flex;flex-direction:column;gap:4px')}>
        <div style={sx('display:flex;align-items:center;gap:12px;padding:0 8px 28px')}>
          <img src="/crest.png" alt="Disciple the Streets crest" style={sx('width:40px;height:40px;border-radius:12px;object-fit:cover;flex-shrink:0')} />
          <div style={sx(H + 'font-weight:700;font-size:15px;line-height:1.2')}>Disciple the Streets<br /><span style={sx('font-weight:500;color:#A3ABA6;font-size:13px')}>Leadership</span></div>
        </div>
        {NAV.map((l, i) => (
          <a key={l} href="#/admin" onClick={(e) => e.preventDefault()} aria-current={i === 0 ? 'page' : undefined} style={sx('display:block;text-decoration:none;padding:11px 12px;border-radius:12px;font-size:14px;font-weight:500;' + (i === 0 ? 'background:#1F2A24;color:#86EFAC;font-weight:600' : 'color:#C9CFCB'))}>{l}</a>
        ))}
        <div style={sx('margin-top:auto;padding:16px 10px 0;display:flex;align-items:center;gap:10px')}>
          <div style={sx('width:36px;height:36px;border-radius:999px;background:#1F2A24;color:#86EFAC;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px')}>JC</div>
          <div style={sx('font-size:13px;line-height:1.35')}><div style={sx('font-weight:600')}>Executive</div><div style={sx('color:#A3ABA6')}>All regions</div></div>
        </div>
      </nav>

      <main style={sx('flex:999 1 560px;min-width:0;padding:32px clamp(16px,3vw,36px) 48px;display:flex;flex-direction:column;gap:24px')}>
        <div style={sx('display:flex;flex-wrap:wrap;align-items:flex-end;gap:16px')}>
          <div style={sx('flex:1;min-width:240px')}>
            <div style={sx('font-size:13px;color:#5B635E;font-weight:500')}>Sample data · {periodLabel}</div>
            <h1 style={sx(H + 'margin:6px 0 0;font-weight:800;font-size:32px;letter-spacing:-0.6px')}>Ministry reports</h1>
          </div>
          <button style={sx('background:#FFFFFF;color:#0F1311;border:1px solid #DDE1DC;border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;min-height:44px;display:flex;align-items:center;gap:8px')}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 21h14" /></svg>Export PDF
          </button>
          <button style={sx('background:#15803D;color:#FFFFFF;border:none;border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;min-height:44px')}>Schedule monthly report</button>
        </div>

        {/* Filter bar */}
        <div style={sx('background:#FFFFFF;border-radius:18px;padding:10px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;box-shadow:0 1px 2px rgba(15,19,17,0.04),0 6px 20px rgba(15,19,17,0.04)')}>
          <div role="group" aria-label="Date range" style={sx('display:flex;gap:4px;background:#F1F3EF;border-radius:12px;padding:4px')}>
            {Object.entries(PERIODS).map(([id, p]) => (
              <button key={id} onClick={() => setPeriod(id)} aria-pressed={period === id} style={sx('border:none;border-radius:9px;padding:8px 14px;font-size:13px;font-weight:600;min-height:36px;' + (period === id ? 'background:#FFFFFF;color:#0F1311;box-shadow:0 1px 3px rgba(15,19,17,0.12)' : 'background:transparent;color:#5B635E'))}>{p.short}</button>
            ))}
          </div>
          <div style={sx('width:1px;height:28px;background:#E3E6E1')} />
          <div role="group" aria-label="Region" style={sx('display:flex;flex-wrap:wrap;gap:6px')}>
            {[{ id: 'all', name: 'All regions' }, ...REGIONS].map((r) => (
              <button key={r.id} onClick={() => setRegion(r.id)} aria-pressed={region === r.id} style={sx('border-radius:999px;padding:8px 14px;font-size:13px;font-weight:600;min-height:36px;' + (region === r.id ? 'background:#0F1311;color:#FFFFFF;border:1px solid #0F1311' : 'background:#FFFFFF;color:#3F4642;border:1px solid #DDE1DC'))}>{r.name}</button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div style={sx('display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:16px')}>
          {d.kpis.map(([label, value, delta]) => (
            <div key={label} style={sx(CARD + 'padding:20px 22px;display:flex;flex-direction:column;gap:6px')}>
              <div style={sx('font-size:13px;color:#5B635E;font-weight:500')}>{label}</div>
              <div style={sx(H + 'font-weight:800;font-size:36px;letter-spacing:-1px;line-height:1.1')}>{value}</div>
              <div style={sx('display:flex;align-items:center;gap:6px;font-size:12px;color:#5B635E')}>
                <span style={sx('font-weight:700;padding:2px 8px;border-radius:999px;' + (delta >= 0 ? 'background:#DCFCE7;color:#166534' : 'background:#FEE2E2;color:#991B1B'))}>{(delta >= 0 ? '↑ ' : '↓ ') + Math.abs(delta) + '%'}</span>{d.pd.vs}
              </div>
            </div>
          ))}
        </div>

        {/* Over time + outcomes */}
        <div style={sx('display:flex;flex-wrap:wrap;gap:20px;align-items:stretch')}>
          <section style={sx(CARD + 'flex:2 1 520px;min-width:0;display:flex;flex-direction:column;gap:16px')}>
            <div style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px')}>
              <div style={sx('flex:1;min-width:200px')}>
                <h2 style={sx(H2)}>Gospel shares over time</h2>
                <div style={sx(SUB)}>{d.pd.note} · {d.total.toLocaleString()} shares</div>
              </div>
              <div style={sx('display:flex;gap:16px;font-size:12px;color:#3F4642;font-weight:500')}>
                <span style={sx('display:flex;align-items:center;gap:6px')}><span style={sx('width:16px;height:3px;border-radius:2px;background:#15803D')} />This period</span>
                <span style={sx('display:flex;align-items:center;gap:6px')}><span style={sx('width:16px;height:0;border-top:2px dashed #9AA39D')} />Previous</span>
              </div>
            </div>
            <div style={sx('display:flex;gap:10px')}>
              <div style={sx('display:flex;flex-direction:column;justify-content:space-between;font-size:11px;color:#6B736E;height:220px;text-align:right;min-width:28px')}>
                <span>{d.top}</span><span>{Math.round(d.top / 2)}</span><span>0</span>
              </div>
              <div style={sx('flex:1;min-width:0;display:flex;flex-direction:column;gap:8px')}>
                <svg viewBox="0 0 600 200" preserveAspectRatio="none" role="img" aria-label="Line chart of gospel shares this period compared with the previous period" style={sx('width:100%;height:220px;display:block')}>
                  {[0, 100].map((y) => <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#EEF0EC" strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
                  <line x1="0" y1="199" x2="600" y2="199" stroke="#DDE1DC" strokeWidth="1" vectorEffect="non-scaling-stroke" />
                  <path d={d.areaD} fill="#15803D" fillOpacity="0.08" />
                  <polyline points={d.prevPts} fill="none" stroke="#9AA39D" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
                  <polyline points={d.curPts} fill="none" stroke="#15803D" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                </svg>
                <div style={sx('display:flex;justify-content:space-between;font-size:11px;color:#6B736E')}>
                  {d.xLabels.map((x) => <span key={x}>{x}</span>)}
                </div>
              </div>
            </div>
          </section>

          <section style={sx(CARD + 'flex:1 1 300px;min-width:0;display:flex;flex-direction:column;gap:16px')}>
            <div>
              <h2 style={sx(H2)}>Share outcomes</h2>
              <div style={sx(SUB)}>Shared encounters counted once</div>
            </div>
            <div style={sx('display:flex;height:14px;border-radius:999px;overflow:hidden;gap:2px')}>
              {OUTCOMES.map((o) => <div key={o.label} style={{ background: o.color, width: o.f * 100 + '%' }} />)}
            </div>
            <div style={sx('display:flex;flex-direction:column;gap:12px')}>
              {OUTCOMES.map((o) => (
                <div key={o.label} style={sx('display:flex;align-items:center;gap:10px;font-size:14px')}>
                  <span style={{ ...sx('width:10px;height:10px;border-radius:3px;flex-shrink:0'), background: o.color }} />
                  <span style={sx('flex:1;color:#3F4642')}>{o.label}</span>
                  <span style={sx('font-weight:700')}>{Math.round(d.total * o.f)}</span>
                  <span style={sx('font-size:12px;color:#6B736E;width:40px;text-align:right')}>{Math.round(o.f * 100)}%</span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* By region */}
        <div style={sx('display:flex;flex-wrap:wrap;gap:20px;align-items:stretch')}>
          <section style={sx(CARD + 'flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:18px')}>
            <div>
              <h2 style={sx(H2)}>Shares by region</h2>
              <div style={sx(SUB)}>Ranked · {periodLabel}</div>
            </div>
            {d.rb.map((r) => {
              const on = region === 'all' || region === r.id;
              return (
                <div key={r.id} style={sx('display:flex;flex-direction:column;gap:6px')}>
                  <div style={sx('display:flex;justify-content:space-between;font-size:14px')}>
                    <span style={sx('font-weight:600;color:' + (on ? '#0F1311' : '#6B736E'))}>{r.name}</span><span style={sx('font-weight:700')}>{r.n}</span>
                  </div>
                  <div style={sx('height:10px;border-radius:999px;background:#EEF0EC;overflow:hidden')}>
                    <div style={{ ...sx('height:10px;border-radius:999px;transition:width 0.4s ease'), background: on ? '#15803D' : '#C9D2CC', width: Math.round((r.n / rmax) * 100) + '%' }} />
                  </div>
                  <div style={sx('font-size:12px;color:#6B736E')}>{r.leader} · {r.members} members · {Math.round((r.n / r.members) * 10) / 10} per member</div>
                </div>
              );
            })}
          </section>

          <section style={sx(CARD + 'flex:1 1 380px;min-width:0;display:flex;flex-direction:column;gap:16px')}>
            <div style={sx('display:flex;flex-wrap:wrap;align-items:flex-start;gap:10px')}>
              <div style={sx('flex:1;min-width:180px')}>
                <h2 style={sx(H2)}>ZIP code heat map</h2>
                <div style={sx(SUB)}>Where encounters happened</div>
              </div>
              <div style={sx('display:flex;align-items:center;gap:6px;font-size:11px;color:#6B736E')}>
                Fewer{RAMP.map(([bg]) => <span key={bg} style={{ ...sx('width:14px;height:14px;border-radius:4px'), background: bg }} />)}More
              </div>
            </div>
            <div style={sx('display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px')}>
              {d.zips.map((z) => (
                <div key={z.zip} style={{ ...sx('border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:2px;min-height:76px;transition:background 0.3s ease'), background: z.colors[0], color: z.colors[1] }}>
                  <div style={sx('font-size:12px;font-weight:600')}>{z.zip}</div>
                  <div style={sx(H + 'font-weight:800;font-size:20px')}>{z.on ? z.n : '–'}</div>
                  <div style={sx('font-size:11px')}>{z.area}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* By person */}
        <section style={sx(CARD + 'display:flex;flex-direction:column;gap:14px')}>
          <div style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px')}>
            <div style={sx('flex:1;min-width:200px')}>
              <h2 style={sx(H2)}>Member leaderboard</h2>
              <div style={sx(SUB)}>Tap a column to sort · regional leaders only see their own region</div>
            </div>
            <span style={sx('background:#FEF3C7;color:#92400E;border-radius:999px;padding:6px 12px;font-size:12px;font-weight:600')}>{inactive} inactive 30+ days</span>
          </div>
          <div style={sx('overflow-x:auto')}>
            <table style={sx('width:100%;border-collapse:collapse;font-size:14px;min-width:680px')}>
              <thead>
                <tr style={sx('text-align:left;color:#6B736E;font-size:12px')}>
                  <th style={sx(THC + ';width:36px')}>#</th>
                  <th style={sx(THC)}>Member</th>
                  <th style={sx(THC)}>Region</th>
                  <th style={sx('padding:4px;border-bottom:1px solid #E3E6E1')}><button onClick={() => setSort('shares')} style={th('shares')}>Shares {sort === 'shares' ? '↓' : ''}</button></th>
                  <th style={sx('padding:4px;border-bottom:1px solid #E3E6E1')}><button onClick={() => setSort('disc')} style={th('disc')}>Timothys {sort === 'disc' ? '↓' : ''}</button></th>
                  <th style={sx('padding:4px;border-bottom:1px solid #E3E6E1')}><button onClick={() => setSort('train')} style={th('train')}>Training {sort === 'train' ? '↓' : ''}</button></th>
                  <th style={sx(THC)}>Last active</th>
                </tr>
              </thead>
              <tbody>
                {d.people.map((p, i) => (
                  <tr key={p.name}>
                    <td style={sx(TD + ';color:#6B736E;font-weight:600')}>{i + 1}</td>
                    <td style={sx(TD)}>
                      <div style={sx('display:flex;align-items:center;gap:10px')}>
                        <span style={sx('width:32px;height:32px;border-radius:999px;background:#ECFDF3;color:#166534;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0')}>{p.initials}</span>
                        <span style={sx('font-weight:600')}>{p.name}</span>
                      </div>
                    </td>
                    <td style={sx(TD + ';color:#3F4642')}>{p.region}</td>
                    <td style={sx(TD + ';font-weight:700')}>{p.shares}</td>
                    <td style={sx(TD)}>{p.timothys}</td>
                    <td style={sx(TD)}>
                      <div style={sx('display:flex;align-items:center;gap:8px')}>
                        <div style={sx('width:64px;height:6px;border-radius:999px;background:#EEF0EC;overflow:hidden')}><div style={{ ...sx('height:6px;background:#15803D'), width: p.training * 10 + '%' }} /></div>
                        <span style={sx('font-size:12px;color:#3F4642')}>{p.training}/10</span>
                      </div>
                    </td>
                    <td style={sx(TD)}>
                      <span style={sx(p.days >= 30 ? 'background:#FEF3C7;color:#92400E;font-weight:600;padding:4px 10px;border-radius:999px;font-size:12px' : 'color:#3F4642;font-size:13px')}>
                        {p.days === 1 ? 'Today' : p.days + ' days ago'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Action required */}
        <section style={sx(CARD + 'display:flex;flex-direction:column;gap:12px')}>
          <div style={sx('display:flex;align-items:center;gap:10px')}>
            <h2 style={sx(H2 + ';flex:1')}>Action required</h2>
            <span style={sx('background:#0F1311;color:#FFFFFF;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:700')}>{actions.length}</span>
          </div>
          {actions.map((a) => (
            <div key={a.id} style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px;padding:14px;background:#F8F9F7;border-radius:14px')}>
              <span style={sx('font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;flex-shrink:0;' + TAGS[a.tag])}>{a.tag}</span>
              <div style={sx('flex:1;min-width:200px')}>
                <div style={sx('font-weight:600;font-size:14px')}>{a.title}</div>
                <div style={sx('font-size:12px;color:#5B635E;margin-top:2px')}>{a.meta}</div>
              </div>
              <button onClick={() => setDone({ ...done, [a.id]: true })} style={sx('background:#0F1311;color:#FFFFFF;border:none;border-radius:10px;padding:9px 16px;font-size:13px;font-weight:600;min-height:40px')}>{a.cta}</button>
            </div>
          ))}
          {actions.length === 0 && (
            <div style={sx('padding:24px;text-align:center;color:#3F4642;font-size:14px;background:#F8F9F7;border-radius:14px')}>All caught up. New applications and approvals will appear here.</div>
          )}
        </section>
      </main>
    </div>
  );
}
