import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { sx } from '../sx.js';

export const H = "font-family:'Plus Jakarta Sans',Inter,sans-serif;";
export const CARD = 'background:var(--surface);border-radius:20px;padding:24px;box-shadow:0 1px 2px rgba(15,19,17,0.04),0 6px 20px rgba(15,19,17,0.04);';
export const MUTED = '#5B635E';

export const TONES = {
  green: 'background:var(--tint-green);color:var(--green-text)',
  amber: 'background:var(--tint-amber);color:var(--amber-text)',
  blue: 'background:var(--tint-blue);color:var(--blue-text)',
  purple: 'background:var(--tint-purple);color:var(--purple-text)',
  red: 'background:var(--tint-red);color:var(--red-text)',
  gray: 'background:var(--surface-2);color:var(--text-2)',
  dark: 'background:var(--chrome);color:#FFFFFF',
};

export function Page({ eyebrow = 'Sample data', title, actions, children }) {
  return (
    <main className="screen-in" style={sx('flex:999 1 560px;min-width:0;padding:32px clamp(16px,3vw,36px) 48px;display:flex;flex-direction:column;gap:24px')}>
      <div style={sx('display:flex;flex-wrap:wrap;align-items:flex-end;gap:12px')}>
        <div style={sx('flex:1;min-width:240px')}>
          <div style={sx('font-size:13px;color:var(--muted);font-weight:500')}>{eyebrow}</div>
          <h1 style={sx(H + 'margin:6px 0 0;font-weight:800;font-size:32px;letter-spacing:-0.6px')}>{title}</h1>
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}

export function Card({ title, sub, right, children, style = '' }) {
  return (
    <section style={sx(CARD + 'display:flex;flex-direction:column;gap:16px;min-width:0;' + style)}>
      {(title || right) && (
        <div style={sx('display:flex;flex-wrap:wrap;align-items:center;gap:12px')}>
          <div style={sx('flex:1;min-width:180px')}>
            {title && <h2 style={sx(H + 'margin:0;font-weight:700;font-size:18px')}>{title}</h2>}
            {sub && <div style={sx('font-size:13px;color:var(--muted);margin-top:4px')}>{sub}</div>}
          </div>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function Row({ children, gap = 20 }) {
  return <div style={sx(`display:flex;flex-wrap:wrap;gap:${gap}px;align-items:stretch`)}>{children}</div>;
}

export function Pill({ tone = 'gray', children }) {
  return <span style={sx('display:inline-flex;align-items:center;font-size:12px;font-weight:600;padding:4px 10px;border-radius:999px;white-space:nowrap;' + TONES[tone])}>{children}</span>;
}

export function Avatar({ initials, size = 32, tone = 'green' }) {
  const c = tone === 'dark' ? 'background:var(--chrome);color:#FFFFFF' : 'background:var(--tint-green);color:var(--green-text)';
  return <span style={sx(`width:${size}px;height:${size}px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;font-size:${Math.round(size * 0.38)}px;font-weight:700;flex-shrink:0;` + c)}>{initials}</span>;
}

export function Button({ children, onClick, variant = 'secondary', type = 'button', ...rest }) {
  const v = {
    primary: 'background:#15803D;color:#FFFFFF;border:none',
    dark: 'background:var(--chrome);color:#FFFFFF;border:none',
    secondary: 'background:var(--surface);color:var(--text);border:1px solid var(--line)',
    danger: 'background:var(--surface);color:var(--red-text);border:1.5px solid #B91C1C',
  }[variant];
  return (
    <button type={type} onClick={onClick} {...rest} style={sx('border-radius:12px;padding:10px 16px;font-size:14px;font-weight:600;min-height:44px;display:inline-flex;align-items:center;gap:8px;' + v)}>
      {children}
    </button>
  );
}

export function Chips({ options, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} style={sx('display:flex;flex-wrap:wrap;gap:6px')}>
      {options.map(([id, name]) => (
        <button key={id} onClick={() => onChange(id)} aria-pressed={value === id}
          style={sx('border-radius:999px;padding:8px 14px;font-size:13px;font-weight:600;min-height:36px;' + (value === id ? 'background:var(--chrome);color:#FFFFFF;border:1px solid var(--chrome)' : 'background:var(--surface);color:var(--text-2);border:1px solid var(--line)'))}>
          {name}
        </button>
      ))}
    </div>
  );
}

export function Search({ value, onChange, placeholder }) {
  return (
    <label style={sx('display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:0 12px;min-height:44px;flex:1 1 240px;max-width:420px;color:var(--muted)')}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      <input aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={sx('flex:1;border:none;outline:none;font-size:14px;background:transparent;color:var(--text);min-width:0')} />
    </label>
  );
}

export function Stat({ label, value, note }) {
  return (
    <div style={sx(CARD + 'padding:20px 22px;flex:1 1 150px;display:flex;flex-direction:column;gap:6px')}>
      <div style={sx('font-size:13px;color:var(--muted);font-weight:500')}>{label}</div>
      <div style={sx(H + 'font-weight:800;font-size:32px;letter-spacing:-1px;line-height:1.1')}>{value}</div>
      {note && <div style={sx('font-size:12px;color:var(--muted)')}>{note}</div>}
    </div>
  );
}

export function Table({ columns, rows, minWidth = 680, onRow, empty = 'Nothing here yet.' }) {
  return (
    <div style={sx('overflow-x:auto')}>
      <table style={sx(`width:100%;border-collapse:collapse;font-size:14px;min-width:${minWidth}px`)}>
        <thead>
          <tr style={sx('text-align:left;color:var(--muted);font-size:12px')}>
            {columns.map((c) => <th key={c.key} style={sx('padding:10px 8px;border-bottom:1px solid var(--line);font-weight:600;' + (c.thStyle || ''))}>{c.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id ?? i} onClick={onRow ? () => onRow(r) : undefined} style={onRow ? { cursor: 'pointer' } : undefined}
              onKeyDown={onRow ? (e) => { if (e.key === 'Enter') onRow(r); } : undefined} tabIndex={onRow ? 0 : undefined}>
              {columns.map((c) => <td key={c.key} style={sx('padding:12px 8px;border-bottom:1px solid var(--line);' + (c.tdStyle || ''))}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length === 0 && <div style={sx('padding:28px;text-align:center;color:var(--muted);font-size:14px')}>{empty}</div>}
    </div>
  );
}

export function Bar({ pct, color = '#15803D', width = 80 }) {
  return (
    <div style={sx(`width:${width}px;height:6px;border-radius:999px;background:var(--surface-2);overflow:hidden;flex-shrink:0`)}>
      <div style={{ height: 6, background: color, width: Math.max(0, Math.min(100, pct)) + '%', transition: 'width 0.3s ease' }} />
    </div>
  );
}

export function Drawer({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div style={sx('position:fixed;inset:0;z-index:50;display:flex;justify-content:flex-end')}>
      <button aria-label="Close" onClick={onClose} style={sx('position:absolute;inset:0;background:rgba(15,19,17,0.35);border:none')} />
      <aside role="dialog" aria-modal="true" aria-label={title} className="screen-in" style={sx('position:relative;width:min(440px,100%);height:100%;background:var(--surface);color:var(--text);font-family:Inter,system-ui,sans-serif;font-weight:400;font-size:14px;line-height:1.4;text-align:left;box-shadow:-12px 0 40px rgba(15,19,17,0.15);display:flex;flex-direction:column')}>
        <div style={sx('display:flex;align-items:center;gap:12px;padding:20px 24px;border-bottom:1px solid var(--line)')}>
          <h2 style={sx(H + 'margin:0;font-weight:700;font-size:18px;flex:1')}>{title}</h2>
          <button aria-label="Close panel" onClick={onClose} style={sx('width:40px;height:40px;border-radius:999px;border:none;background:var(--surface-2);display:flex;align-items:center;justify-content:center')}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
        <div style={sx('flex:1;overflow-y:auto;padding:24px;display:flex;flex-direction:column;gap:18px')}>{children}</div>
      </aside>
    </div>,
    document.body
  );
}

export function Field({ label, children }) {
  return <label style={sx('display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:var(--text-2)')}>{label}{children}</label>;
}

export const INPUT = sx('border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px;font-weight:400;min-height:44px;width:100%;background:var(--surface);color:var(--text)');

export function Toggle({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      style={sx('width:44px;height:26px;border-radius:999px;border:none;padding:3px;display:flex;flex-shrink:0;transition:background 0.2s ease;' + (checked ? 'background:#15803D;justify-content:flex-end' : 'background:var(--line-strong);justify-content:flex-start'))}>
      <span style={sx('width:20px;height:20px;border-radius:999px;background:white;box-shadow:0 1px 2px rgba(0,0,0,0.2)')} />
    </button>
  );
}

export function KV({ k, v }) {
  return (
    <div style={sx('display:flex;justify-content:space-between;gap:12px;font-size:14px;padding:8px 0;border-bottom:1px solid var(--line)')}>
      <span style={sx('color:var(--muted)')}>{k}</span><span style={sx('font-weight:600;text-align:right')}>{v}</span>
    </div>
  );
}
