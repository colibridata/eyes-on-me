// Turns a CSS declaration string ("display:flex;gap:8px") into a React style object.
// Lets the mockup's styles carry over as-is; swap for real components/tokens as screens become real.
const cache = new Map();

export function sx(str) {
  if (!str) return undefined;
  if (cache.has(str)) return cache.get(str);
  const out = {};
  str.split(';').forEach((decl) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    const prop = decl.slice(0, i).trim();
    const val = decl.slice(i + 1).trim();
    if (!prop) return;
    const key = prop.startsWith('--') ? prop : prop.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    out[key] = val;
  });
  cache.set(str, out);
  return out;
}

export const HEAD = "font-family:'Plus Jakarta Sans',Inter,sans-serif;font-weight:800;letter-spacing:-0.4px;";
export const CARD_SHADOW = 'box-shadow:0 1px 2px rgba(15,19,17,0.04),0 6px 18px rgba(15,19,17,0.05);';
