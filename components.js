// Kith v2 components. Every function returns an HTML string with inline styles,
// so the same markup runs in the prototype, the static exports and the design canvas.
// Interactions use data-action attributes, handled in app.js.
import { COMPANY, TEAMS, DEPTS, PEOPLE, PERSON_ABOUT, PROJECTS, CHANGELOG, REFS, AROUND, HOME, personAboutFull, QUESTIONS, LLM_TOPICS, LLM_THREADS, LLM_DOCS, LLM_GROUPS, LLM_OWNER, LLM_SHORTCUTS, LLM_APPEARANCE, LLM_BANNER, TODAY, ME, localTime, overlapText, RULES as CO_RULES } from './data.js';

// ---------- tokens (DESIGN.md, light mode) ----------
import THEMES from './themes.json' with { type: 'json' };
import { STOCK_BG, STOCK_AVATAR, STICKERS } from './media.js';
export { STOCK_BG, STOCK_AVATAR, STICKERS };
export { THEMES };
// Colour tokens come from themes.json (built from OKLCH by tools/themes.py, every pair contrast-checked).
// setTheme() swaps them in place, so every component re-renders in light, dark or play.
export const T = {
  ...THEMES.light.colors, theme: 'light', tints: [],
  head: "'Circular Standard','DM Sans',system-ui,sans-serif",
  body: "'Lettera Text','Plus Jakarta Sans','DM Sans',system-ui,sans-serif",
  mono: "'DM Mono',ui-monospace,monospace",
  inset: 'inset 0 1px 3px rgba(17,17,17,0.06)',
};
export const STATUS = {
  'not-started': { label: 'Not started', fill: THEMES.light.colors.stNotFill, dot: THEMES.light.colors.stNotDot, fg: THEMES.light.colors.stNotFg },
  'in-progress': { label: 'In progress', fill: THEMES.light.colors.stProgFill, dot: THEMES.light.colors.stProgDot, fg: THEMES.light.colors.stProgFg },
  'cancelled':   { label: 'Cancelled',   fill: THEMES.light.colors.stCancFill, dot: THEMES.light.colors.stCancDot, fg: THEMES.light.colors.stCancFg },
  'completed':   { label: 'Completed',   fill: THEMES.light.colors.stDoneFill, dot: THEMES.light.colors.stDoneDot, fg: THEMES.light.colors.stDoneFg },
};

// ---------- helpers ----------
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kebab = (k) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
// Spacing scale (DESIGN.md): every padding, margin and gap snaps to these px values.
// Data hues: the light set is the key; dark swaps each to its OKLCH-adjusted twin.
const LIGHT_DATA = THEMES.light.data;
export function setTheme(name = 'light') {
  const th = THEMES[name] || THEMES.light; const prev = T.theme;
  const from = THEMES[prev] ? THEMES[prev].data : LIGHT_DATA;
  Object.assign(T, th.colors, { theme: name, tints: th.tints || [] });
  const remap = (hex) => { const i = from.indexOf(hex); return i >= 0 ? th.data[i] : hex; };
  for (const t of Object.values(TEAMS)) t.hue = remap(t.hue);
  for (const d of Object.values(DEPTS)) d.hue = remap(d.hue);
  Object.assign(STATUS['not-started'], { fill: T.stNotFill, dot: T.stNotDot, fg: T.stNotFg });
  Object.assign(STATUS['in-progress'], { fill: T.stProgFill, dot: T.stProgDot, fg: T.stProgFg });
  Object.assign(STATUS['cancelled'], { fill: T.stCancFill, dot: T.stCancDot, fg: T.stCancFg });
  Object.assign(STATUS['completed'], { fill: T.stDoneFill, dot: T.stDoneDot, fg: T.stDoneFg });
  T.inset = name === 'dark' ? 'none' : 'inset 0 1px 3px rgba(17,17,17,0.06)';
  Object.assign(H, buildH()); disclaimer = buildDisclaimer();
}
export const SPACE = [0, 2, 4, 8, 12, 16, 20, 24, 32, 48, 64];
// Spacing scale tokens. Every gap, padding and margin is a G token (by job) or an SP token (by step on this scale).
export const SP = Object.fromEntries(SPACE.map((n) => ['s' + n, n + 'px']));
// Surfaces: the only card shells in the system. Every card-like container spreads one into its style:
// st({ ...surface('card'), padding: G.cardPad, ... }). Overrides are for state (selected, error, dragging) only.
export const surface = (kind = 'card', o = {}) => ({ ...SURF()[kind], ...o });
const SURF = () => ({
  card:    { background: T.surface, border: '1px solid ' + T.hair, borderRadius: '20px', boxShadow: T.inset },
  tile:    { background: T.surface, border: '1px solid ' + T.hair, borderRadius: '16px', boxShadow: T.inset },
  outline: { background: T.surface, border: '1px solid ' + T.hair, borderRadius: '16px' },
  marked:  { background: T.surface, border: '2px solid ' + T.ink, borderRadius: '20px', boxShadow: `4px 4px 0 ${T.mint}, ${T.inset}` },
  ink:     { background: T.ink, color: T.onInk, border: '1px solid ' + T.ink, borderRadius: '20px', boxShadow: 'none' },
  deep:    { background: T.deep, color: T.onDeep, borderRadius: '20px' },
  dashed:  { background: 'transparent', border: '1.5px dashed ' + T.hair2, borderRadius: '20px' },
  menu:    { background: T.surface, border: '1px solid ' + T.hair, borderRadius: '20px', boxShadow: '0 8px 24px rgba(17,17,17,0.08)' },
  hero:    { borderRadius: '28px', boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.15)' },
  sunken:  { background: T.sunken, borderRadius: '16px' },
  line:    { background: 'transparent', border: '1px solid ' + T.hair, borderRadius: '16px' },
  bubble:  { background: T.surface, border: '1px solid ' + T.hair, boxShadow: T.inset, borderRadius: '6px 20px 20px 20px' },
});
const snap = (n) => { const a = Math.abs(n); let best = SPACE[0]; for (const v of SPACE) if (Math.abs(v - a) < Math.abs(best - a) || (Math.abs(v - a) === Math.abs(best - a) && v > best)) best = v; return n < 0 ? -best : best; };
// Gap and padding tokens. Values change per breakpoint through CSS variables (responsive.css);
// the fallback is the desktop value, so static exports render correctly without the stylesheet.
export const G = {
  text: '2px',                                  // between stacked text lines
  group: '4px',                                 // inside a control group (segmented, zoom)
  inline: '8px',                                // icon to label, pill to pill, chip to chip
  list: '8px',                                  // between rows in a list
  inner: '12px',                                // between blocks inside a card
  cards: 'var(--k-gap-cards, 16px)',            // between cards in the bento grid
  section: 'var(--k-gap-section, 32px)',        // between page sections
  cardPad: 'var(--k-pad-card, 16px)',           // card padding
  page: 'var(--k-pad-page, 20px)',              // panel side padding
  bar: 'var(--k-pad-bar, 24px)',                // top bar side padding
  map: 'var(--k-pad-map, 16px)',                // map pane padding
};
const SPACING_KEY = /^(padding|margin|gap|rowGap|columnGap)/;
const snapVal = (v) => String(v).replace(/(-?\d+(?:\.\d+)?)px/g, (_, n) => snap(parseFloat(n)) + 'px');
export const st = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => `${kebab(k)}: ${SPACING_KEY.test(k) ? snapVal(v) : v}`).join('; ');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const d8 = (s) => new Date(s + 'T12:00:00Z');
export const fmt = (s) => { const d = d8(s); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`; };
export const fmtShort = (s) => { const d = d8(s); return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`; };
const mmddyyyy = (s) => { const d = d8(s); return `${String(d.getUTCMonth() + 1).padStart(2, '0')}/${String(d.getUTCDate()).padStart(2, '0')}/${d.getUTCFullYear()}`; };
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
const first = (id) => PEOPLE[id].name.split(' ')[0];
export const llmName = (id) => first(id) + 'LLM';

// ---------- brand logos (uploaded by Devyani) ----------
// Paths are rewritten by tools/build-static.mjs and tools/to-canvas.py for each target.
export const LOGO = { slack: 'assets/slack.webp', gmail: 'assets/gmail.webp' };
export const logo = (which, s = 16) => `<img src="${LOGO[which]}" alt="" width="${s}" height="${s}" style="width:${s}px;height:${s}px;object-fit:contain;display:block;flex:none">`;

// ---------- icons (outline, currentColor) ----------
const I = (d, s = 20, extra = '') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const icon = {
  search: (s) => I('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>', s),
  settings: (s) => I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>', s),
  arrowUR: (s) => I('<path d="M7 17L17 7"/><path d="M8 7h9v9"/>', s),
  chevR: (s) => I('<path d="M9 6l6 6-6 6"/>', s),
  chevL: (s) => I('<path d="M15 6l-6 6 6 6"/>', s),
  chevD: (s) => I('<path d="M6 9l6 6 6-6"/>', s),
  back: (s) => I('<path d="M19 12H5"/><path d="M11 6l-6 6 6 6"/>', s),
  close: (s) => I('<path d="M6 6l12 12M18 6L6 18"/>', s),
  info: (s) => I('<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>', s),
  send: (s) => I('<path d="M5 12h14"/><path d="M13 6l6 6-6 6"/>', s),
  edit: (s) => I('<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17v3z"/><path d="M14.5 7.5l3 3"/>', s),
  upload: (s) => I('<path d="M12 16V4"/><path d="M7 9l5-5 5 5"/><path d="M5 20h14"/>', s),
  eye: (s) => I('<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', s),
  more: (s) => I('<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>', s),
  slack: (s) => I('<path d="M9 3v18M15 3v18M3 9h18M3 15h18"/>', s),
  mail: (s) => I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', s),
  phone: (s) => I('<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>', s),
  teams: (s) => I('<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M7 10h4M9 10v5"/><circle cx="18.5" cy="8.5" r="2"/><path d="M16 13h5v4a2.5 2.5 0 0 1-5 0"/>', s),
  doc: (s) => I('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>', s),
  link: (s) => I('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', s),
  tree: (s) => I('<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>', s),
  radial: (s) => I('<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9.5"/>', s),
  cube: (s) => I('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', s),
  lock: (s) => I('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', s),
  plus: (s) => I('<path d="M12 5v14M5 12h14"/>', s),
  check: (s) => I('<path d="M5 12l5 5 9-10"/>', s),
  sparkle: (s) => I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>', s),
  alert: (s) => I('<path d="M12 3l10 18H2z"/><path d="M12 10v5"/><path d="M12 18h.01"/>', s),
  refresh: (s) => I('<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>', s),
  orgv: (s) => I('<rect x="8" y="2.5" width="8" height="5" rx="1"/><path d="M12 7.5v13M12 12h4M12 17h4M12 21h4"/><rect x="16" y="10" width="5" height="4" rx="1"/><rect x="16" y="15" width="5" height="4" rx="1"/>', s),
  expand: (s) => I('<path d="M14 4h6v6"/><path d="M10 20H4v-6"/><path d="M20 4l-7 7"/><path d="M4 20l7-7"/>', s),
  collapse: (s) => I('<path d="M20 10h-6V4"/><path d="M4 14h6v6"/><path d="M14 10l7-7"/><path d="M10 14l-7 7"/>', s),
  orbit: (s) => I('<circle cx="12" cy="12" r="2.5"/><circle cx="12" cy="12" r="8.5" stroke-dasharray="2 3"/><circle cx="19" cy="8" r="1.6"/><circle cx="6" cy="17" r="1.6"/>', s),
  play: (s) => I('<path d="M8 5.5v13l10.5-6.5z"/>', s),
  pause: (s) => I('<path d="M8 5v14M16 5v14"/>', s),
  user: (s) => I('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', s),
  sun: (s) => I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>', s),
  shield: (s) => I('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>', s),
  card: (s) => I('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/>', s),
  plug: (s) => I('<path d="M9 2v6M15 2v6"/><path d="M6 8h12v4a6 6 0 0 1-12 0z"/><path d="M12 18v4"/>', s),
  chat: (s) => I('<path d="M4 5h16v11H9l-5 4z"/>', s),
  pin: (s) => I('<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>', s),
  clock: (s) => I('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', s),
  grip: (s) => I('<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>', s),
};

// ---------- type ----------
const buildH = () => ({
  h1: st({ fontFamily: T.head, fontSize: '40px', lineHeight: '44px', fontWeight: 400, letterSpacing: '-1.2px', margin: 0, color: T.ink }),
  h2: st({ fontFamily: T.head, fontSize: '28px', lineHeight: '34px', fontWeight: 400, letterSpacing: '-0.6px', margin: 0, color: T.ink }),
  h3: st({ fontFamily: T.head, fontSize: '20px', lineHeight: '28px', fontWeight: 500, letterSpacing: '-0.2px', margin: 0, color: T.ink }),
  h4: st({ fontFamily: T.head, fontSize: '15px', lineHeight: '20px', fontWeight: 500, margin: 0, color: T.ink }),
  b1: st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', margin: 0, color: T.ink }),
  b2: st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', margin: 0, color: T.ink }),
  b2m: st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', margin: 0, color: T.muted }),
  cap: st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', margin: 0, color: T.dim }),
  capInk: st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', margin: 0, color: T.ink, fontWeight: 500 }),
  num: st({ fontFamily: T.mono, fontSize: '32px', lineHeight: '36px', letterSpacing: '-0.5px', margin: 0 }),
});
const H = buildH();
export { H };

// ---------- primitives ----------
// Button. kinds: primary, secondary, ghost, danger. sizes: md 40px, sm 32px.
// state is only for documenting hover/focus/pressed on the component sheet; the app gets those from CSS.
export const btn = (label, { kind = 'primary', action = '', small = false, iconL = '', iconR = '', disabled = false, aria = '', loading = false, state = '' } = {}) => {
  const base = { height: small ? '32px' : '40px', padding: small ? `0 ${SP.s16}` : `0 ${SP.s20}`, borderRadius: '999px', fontFamily: T.head, fontSize: small ? '13px' : '15px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: G.inline, cursor: disabled || loading ? 'not-allowed' : 'pointer', whiteSpace: 'nowrap', boxSizing: 'border-box' };
  // Primary: ink fill, white text. Secondary: light green fill, dark green text. Tertiary: off-white fill, ink text.
  const k = kind === 'primary' ? { background: T.ink, color: T.onInk, border: '1px solid ' + T.ink }
    : kind === 'secondary' ? { background: T.btnSecBg, color: T.btnSecFg, border: '1px solid ' + T.btnSecBorder }
    : kind === 'tertiary' ? { background: T.btnTerBg, color: T.ink, border: '1px solid ' + T.hair }
    : kind === 'danger' ? { background: T.surface, color: T.critical, border: '1px solid ' + T.critical }
    : { background: 'transparent', color: T.ink, border: '1px solid transparent' };
  // Disabled: one variant for every kind (sunken fill, dim text, hairline), so Call without a phone and pager arrows match.
  if (disabled) Object.assign(k, { background: T.sunken, color: T.dim, border: '1px solid ' + T.hair });
  if (state === 'hover') Object.assign(k, kind === 'primary' ? { background: T.inkPressed, borderColor: T.inkPressed } : kind === 'secondary' ? { background: T.btnSecHover } : kind === 'tertiary' ? { background: T.btnTerHover } : kind === 'danger' ? { background: T.criticalBg } : { background: T.btnTerBg });
  if (state === 'pressed') Object.assign(k, kind === 'primary' ? { background: T.muted, borderColor: T.muted } : kind === 'secondary' ? { background: T.btnSecBorder } : { background: T.hair });
  if (state === 'focus') Object.assign(k, { outline: '2px dashed ' + T.focus, outlineOffset: '2px' });
  if (disabled) Object.assign(k, { opacity: 0.45 });
  const spin = `<span aria-hidden="true" class="k-spin" style="${st({ width: small ? '12px' : '14px', height: small ? '12px' : '14px', borderRadius: '50%', border: '2px solid currentColor', borderRightColor: 'transparent', display: 'inline-block', boxSizing: 'border-box' })}"></span>`;
  return `<button type="button" class="k-btn k-btn-${kind}" ${action ? `data-action="${action}"` : ''} ${disabled ? 'disabled' : ''} ${loading ? 'aria-busy="true"' : ''} ${aria ? `aria-label="${esc(aria)}"` : ''} style="${st({ ...base, ...k })}">${loading ? spin : iconL}${esc(label)}${loading ? '' : iconR}</button>`;
};
export const iconBtn = (ic, aria, { action = '', plain = false, size = 40 } = {}) =>
  `<button type="button" class="k-icon" aria-label="${esc(aria)}" ${action ? `data-action="${action}"` : ''} style="${st({ width: size + 'px', height: size + 'px', borderRadius: '999px', border: plain ? 'none' : '1px solid ' + T.hair, background: plain ? 'transparent' : T.surface, color: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, flex: 'none' })}">${ic}</button>`;
export const chip = (label, { active = false, action = '', tone = '' } = {}) =>
  `<button type="button" ${action ? `data-action="${action}"` : ''} aria-pressed="${active}" class="k-chip" style="${st({ height: '28px', padding: `0 ${SP.s12}`, borderRadius: '999px', border: active ? '1.5px solid ' + T.ink : '1px solid ' + T.hair, background: active ? T.ink : (tone || T.surface), color: active ? T.surface : T.ink, fontFamily: T.body, fontSize: '12px', lineHeight: '16px', fontWeight: active ? 500 : 400, cursor: 'pointer', whiteSpace: 'nowrap' })}">${esc(label)}</button>`;
// ---------- controls (shared components: one definition, used everywhere) ----------
// Segmented control: 2 to 4 options, one active. Icon-only needs a label per option (aria-label + tooltip).
export const segmented = (items, value, { action = '', aria = '', iconOnly = false, size = 'md' } = {}) => {
  const h = size === 'sm' ? 28 : 36, w = iconOnly ? (size === 'sm' ? 32 : 40) : 'auto';
  return `<div role="group" aria-label="${esc(aria)}" class="k-seg" ${action ? `data-seg="${action}"` : ''} style="${st({ position: 'relative', display: 'inline-flex', gap: G.group, padding: G.group, borderRadius: '999px', background: T.surface, border: '1px solid ' + T.hair })}">${items.map((it) => { const on = it.key === value; return `<button type="button" ${action ? `data-action="${action}:${it.key}"` : ''} aria-pressed="${on}" ${iconOnly ? `aria-label="${esc(it.label)}" title="${esc(it.label)}"` : ''} class="k-seg-item" style="${st({ height: h + 'px', width: w === 'auto' ? 'auto' : w + 'px', padding: iconOnly ? 0 : `0 ${SP.s16}`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: G.inline, borderRadius: '999px', border: 'none', background: on ? T.ink : 'transparent', color: on ? T.surface : T.ink, cursor: 'pointer', fontFamily: T.body, fontSize: size === 'sm' ? '12px' : '13px', fontWeight: on ? 500 : 400 })}">${it.icon || ''}${iconOnly ? '' : esc(it.label)}</button>`; }).join('')}</div>`;
};
// Switch: on/off for one setting. The knob can carry an icon (the map's "Center on me").
// On: ink knob on the right, mint track. Off: white knob on the left, sunken track.
export const switchControl = ({ on = false, label = '', action = '', icon: ic = '', size = 'md' } = {}) => {
  const kn = ic ? (size === 'sm' ? 28 : 36) : (size === 'sm' ? 16 : 20), tw = ic ? kn * 2 + 4 : kn * 2 + 4, pad = ic ? 4 : 2;
  return `<button type="button" role="switch" aria-checked="${on}" aria-label="${esc(label)}" title="${esc(label)}" ${action ? `data-action="${action}"` : ''} class="k-switch-btn" style="${st({ position: 'relative', width: (tw + pad * 2) + 'px', height: (kn + pad * 2) + 'px', padding: 0, borderRadius: '999px', border: '1px solid ' + (on ? T.ink : T.hair2), background: on ? T.mint : T.sunken, cursor: 'pointer', flex: 'none', boxSizing: 'content-box', transition: 'background-color .22s ease, border-color .22s ease' })}"><span aria-hidden="true" style="${st({ position: 'absolute', top: pad + 'px', left: (on ? tw + pad - kn : pad) + 'px', width: kn + 'px', height: kn + 'px', borderRadius: '50%', background: on ? T.ink : T.surface, color: on ? T.surface : T.ink, boxShadow: on ? 'none' : '0 1px 2px rgba(17,17,17,0.25)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'left .26s cubic-bezier(.3,.7,.2,1), background-color .22s ease, color .22s ease, box-shadow .22s ease' })}">${ic}</span></button>`;
};
// Toggle button: one icon button that stays pressed. Same shell as the segmented control so map controls read as one family.
// Pressed: ink fill, white icon. Not pressed: no fill, ink icon.
export const toggleButton = ({ on = false, label = '', action = '', icon: ic = '', disabled = false } = {}) => `<div class="k-seg" style="${st({ display: 'inline-flex', padding: SP.s4, borderRadius: '999px', background: T.surface, border: '1px solid ' + T.hair })}"><button type="button" aria-pressed="${on}" aria-label="${esc(label)}" title="${esc(label)}" ${action && !disabled ? `data-action="${action}"` : ''} ${disabled ? 'disabled aria-disabled="true"' : ''} class="k-seg-item" style="${st({ width: '40px', height: '36px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: '999px', border: 'none', background: on ? T.ink : 'transparent', color: on ? T.surface : T.ink, cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.4 : 1, padding: 0 })}">${ic}</button></div>`;
// Pill: a compact label or action with an optional icon on the left, the right, or both.
// kinds: outline (1px ink), soft (hairline on white), filled (ink), tint (sunken). 32px, 28px small.
export const pill = (label, { iconL = '', iconR = '', kind = 'outline', small = false, action = '', href = '' } = {}) => {
  const k = kind === 'filled' ? { background: T.ink, color: T.surface, border: '1px solid ' + T.ink }
    : kind === 'soft' ? { background: T.surface, color: T.ink, border: '1px solid ' + T.hair }
    : kind === 'tint' ? { background: T.sunken, color: T.ink, border: '1px solid ' + T.sunken }
    : kind === 'line' ? { background: 'transparent', color: T.ink, border: '1px solid ' + T.hair }
    : { background: T.surface, color: T.ink, border: '1px solid ' + T.ink };
  const tag = action ? 'button' : href ? 'a' : 'span';
  return `<${tag} ${tag === 'button' ? `type="button" data-action="${esc(action)}"` : tag === 'a' ? `href="${href}"` : ''} class="k-pill" style="${st({ height: small ? '28px' : '32px', padding: `0 ${iconR ? SP.s12 : SP.s16} 0 ${iconL ? SP.s12 : SP.s16}`, borderRadius: '999px', fontFamily: T.body, fontSize: small ? '12px' : '13px', display: 'inline-flex', alignItems: 'center', gap: G.inline, cursor: tag === 'span' ? 'default' : 'pointer', textDecoration: 'none', whiteSpace: 'nowrap', boxSizing: 'border-box', ...k })}">${iconL}${esc(label)}${iconR}</${tag}>`;
};
// Reference card row: the same content as a reference row, as its own small card. Use when there are 3 or fewer sources, or in chat.
export const refCardRow = (title, sub, { tool = '', bare = false } = {}) => {
  const mark = tool === 'Slack' ? logo('slack', 20) : tool === 'Gmail' ? logo('gmail', 20) : icon.doc(18);
  return `<a href="#" class="k-ref k-refcard" aria-label="Open ${esc(title)}" style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: SP.s12, ...surface(bare ? 'line' : 'tile'), textDecoration: 'none', color: T.ink })}"><span style="${st({ width: '40px', height: '40px', flex: 'none', borderRadius: '12px', background: T.sunken, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: T.ink })}">${mark}</span><span style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', fontWeight: 500, color: T.ink })};${fitTitle(title, 50)}">${esc(title)}</span><span style="${H.cap}">${esc(sub)}</span></span><span class="k-ref-arrow" style="${st({ color: T.dim, display: 'flex', flex: 'none' })}">${icon.arrowUR(16)}</span></a>`;
};
// Question pill: a suggested question. Arrow on the left inside the pill.
export const arrowRight = (s = 14) => I('<path d="M5 12h14M13 6l6 6-6 6"/>', s);
// Question pill: a shortcut question. Light hairline, secondary text; on hover the text turns ink. Stack them in a column.
export const questionPill = (q, { action = 'llm-ask' } = {}) => pill(q, { iconL: arrowRight(14), kind: 'line', action: action + ':' + q }).replace('class="k-pill"', 'class="k-pill k-q"').replace(`color: ${T.ink};`, `color: ${T.muted};`);
export const questionList = (qs, { center = false } = {}) => `<div style="${st({ display: 'flex', flexDirection: 'column', alignItems: center ? 'center' : 'flex-start', gap: G.inline })}">${qs.map((q) => questionPill(q)).join('')}</div>`;
// Switch row: a switch with its label and description, for settings lists.
export const switchRow = (label, on, desc = '', action = '') => `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s12} 0`, borderBottom: '1px solid ' + T.hair })}"><span style="${st({ flex: 1, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h4}">${esc(label)}</span>${desc ? `<span style="${H.cap}">${esc(desc)}</span>` : ''}</span>${switchControl({ on, label, action: action || 'sw' })}</div>`;
// Choice pills: a radio group shown as pills. Use for 2 to 6 options with text labels.
export const choicePills = (name, opts, sel) => `<div role="radiogroup" style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap' })}">${opts.map((o) => `<label class="k-choice" style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, height: '36px', padding: `0 ${SP.s16}`, borderRadius: '999px', border: o === sel ? '1.5px solid ' + T.ink : '1px solid ' + T.hair, background: o === sel ? T.sunken : T.surface, fontFamily: T.body, fontSize: '13px', cursor: 'pointer' })}"><input type="radio" name="${name}" ${o === sel ? 'checked' : ''} style="accent-color:${T.ink}">${esc(o)}</label>`).join('')}</div>`;
// Text field with label and optional hint.
export const field = (label, value, { type = 'text', hint = '', id = '', placeholder = '', error = '' } = {}) => `<label style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h4}">${esc(label)}</span><input type="${type}" value="${esc(value)}" ${id ? `id="${id}"` : ''} ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} ${error ? 'aria-invalid="true"' : ''} style="${st({ height: '40px', padding: `0 ${SP.s12}`, borderRadius: '10px', border: (error ? '1.5px solid ' + T.critical : '1px solid ' + T.hair2), background: T.surface, fontFamily: T.body, fontSize: '15px', color: T.ink, boxSizing: 'border-box' })}">${error ? `<span style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.critical })}">${esc(error)}</span>` : hint ? `<span style="${H.cap}">${esc(hint)}</span>` : ''}</label>`;
// Zoom control: zoom in, zoom out, fit. Sits bottom right of any map.
export const zoomControl = ({ action = 'zoom' } = {}) => `<div role="group" aria-label="Zoom" class="k-zoom" style="${st({ display: 'inline-flex', gap: G.group, padding: G.group, borderRadius: '999px', background: T.surface, border: '1px solid ' + T.hair })}">${iconBtn(I('<path d="M5 12h14"/>', 18), 'Zoom out', { action: action + ':out', plain: true, size: 36 })}${iconBtn(icon.plus(18), 'Zoom in', { action: action + ':in', plain: true, size: 36 })}</div>`;
// More button: shows how many items are hidden; becomes "Show less" when open.
export const moreButton = (key, extra, open) => `<button type="button" data-action="expand:${key}" aria-expanded="${open}" class="k-more" style="${st({ marginTop: SP.s12, height: '36px', padding: `0 ${SP.s16}`, borderRadius: '999px', border: '1px solid ' + T.hair, background: T.btnTerBg, cursor: 'pointer', fontFamily: T.head, fontSize: '13px', fontWeight: 500, color: T.ink, display: 'inline-flex', alignItems: 'center', gap: G.inline, alignSelf: 'flex-end' })}">${open ? 'Show less' : 'More (' + extra + ')'}<span style="display:flex;transform:rotate(${open ? 180 : 0}deg)">${icon.chevD(14)}</span></button>`;

export const swatch = (hue, size = 14, r = 4) => `<span aria-hidden="true" style="${st({ width: size + 'px', height: size + 'px', borderRadius: r + 'px', background: hue, boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.5)', display: 'inline-block', flex: 'none' })}"></span>`;
export const statusPill = (s) => { const x = STATUS[s]; return `<span style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, height: '26px', padding: `0 ${SP.s12}`, borderRadius: '999px', background: x.fill, fontFamily: T.body, fontSize: '12px', fontWeight: 500, color: x.fg, whiteSpace: 'nowrap' })}"><span aria-hidden="true" style="${st({ width: '8px', height: '8px', borderRadius: '50%', background: x.dot })}"></span>${x.label}</span>`; };
// Profile pictures: initials on a colour (default: team hue), a sticker on a colour, or an image (stock or uploaded).
export const PROFILE = {};
export const avatar = (id, size = 40, override) => {
  const p = PEOPLE[id]; const pr = override || PROFILE[id] || {}; const bg = pr.color || TEAMS[p.team].hue;
  const base = { width: size + 'px', height: size + 'px', borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none', boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.2)', overflow: 'hidden' };
  if (pr.type === 'image' && pr.src) return `<span aria-hidden="true" style="${st({ ...base, background: `${T.sunken} url('${pr.src}') center / cover no-repeat` })}"></span>`;
  if (pr.type === 'sticker') { const g = STICKERS.find((x) => x.key === pr.sticker) || STICKERS[0]; return `<span aria-hidden="true" style="${st({ ...base, background: bg, color: T.onData })}">${I(g.d, Math.round(size * 0.55))}</span>`; }
  return `<span aria-hidden="true" style="${st({ ...base, background: bg, color: T.onData, fontFamily: T.head, fontWeight: 500, fontSize: Math.round(size * 0.36) + 'px' })}">${initials(p.name)}</span>`;
};
export const onlineDot = (id) => PEOPLE[id].online
  ? `<span role="img" aria-label="Online" style="${st({ width: '8px', height: '8px', borderRadius: '50%', background: T.mintMuted, display: 'inline-block', marginLeft: SP.s4, verticalAlign: 'top' })}"></span>`
  : `<span role="img" aria-label="Offline" style="${st({ width: '8px', height: '8px', borderRadius: '50%', background: T.offline, display: 'inline-block', marginLeft: SP.s4, verticalAlign: 'top' })}"></span>`;
const toolIcon = (group) => group === 'Slack' ? logo('slack', 16) : group === 'Gmail' ? logo('gmail', 16) : group === 'Teams' ? icon.teams(16) : icon.link(16);

// ---------- card (bento cell) ----------
// Heading section + content section. Max height 450 (content scrolls inside).
// Icon tile: the 40px sunken square the contact and time cards use beside each row.
export const iconTile = (inner) => `<span aria-hidden="true" style="${st({ width: '40px', height: '40px', flex: 'none', borderRadius: '10px', background: T.sunken, display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.ink })}">${inner}</span>`;
export const card = (title, content, { span = 'full', maxH = 450, id = '', tone = '', pad = 16, headRight = '', ariaLabel = '', w = '', rows = 1 } = {}) => {
  const P = pad === 16 ? G.cardPad : pad + 'px';
  // Play theme: each card takes a pastel of a data hue, picked from its title so it stays stable.
  const fill = tone || (T.tints.length && title ? T.tints[[...title].reduce((n, ch) => n + ch.charCodeAt(0), 0) % T.tints.length] : T.surface);
  return `<section ${id ? `id="${id}"` : ''} aria-label="${esc(ariaLabel || title)}" class="k-card${rows > 1 ? ' k-expanded' : ''}" style="${st({ gridColumn: span === 'full' ? '1 / -1' : 'auto', gridRow: rows > 1 ? 'span ' + rows : 'auto', ...surface('card', { background: fill }), display: 'flex', flexDirection: 'column', maxHeight: rows > 1 ? 'none' : maxH + 'px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box', width: w ? '100%' : undefined, maxWidth: w || undefined, justifySelf: w ? 'start' : undefined })}">
    ${title ? `<header style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: G.inner, padding: `${P} ${P} 0` })}"><h4 style="${H.h4}">${esc(title)}</h4>${headRight}</header>` : ''}
    <div class="k-scroll" style="${st({ padding: title ? `${G.inner} ${P} ${P}` : P, overflowY: 'auto', minHeight: 0, flex: 1 })}">${content}</div>
  </section>`;
};
// Lists taller than about 400px show the first few items and a More button.
// Only a click expands the card; it then spans extra rows and the grid packs other cards around it.
export const EXPANDED = new Set();
export const LIST_LIMIT = 5;
const moreList = (key, items, limit = LIST_LIMIT) => {
  const open = EXPANDED.has(key); const extra = items.length - limit;
  const shown = open || extra <= 0 ? items : items.slice(0, limit);
  const rows = open && extra > 0 ? Math.min(4, 1 + Math.ceil(extra / 4)) : 1;
  const button = extra > 0 ? moreButton(key, extra, open) : '';
  return { shown, rows, button };
};
const isHalf = (c) => /grid-column: auto/.test(c.slice(0, 400));
export const bento = (cells, { cols = 2 } = {}) => {
  if (cols === 1) return `<div style="${st({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: G.cards })}">${cells.map((c) => c.replace('grid-column: auto', 'grid-column: 1 / -1')).join('')}</div>`;
  const out = []; let run = 0;
  cells.forEach((c, i) => {
    if (isHalf(c)) { run++; const nextHalf = i + 1 < cells.length && isHalf(cells[i + 1]); if (run % 2 === 1 && !nextHalf) { out.push(c.replace('grid-column: auto', 'grid-column: 1 / -1')); run = 0; return; } }
    else run = 0;
    out.push(c);
  });
  return `<div class="k-bento" style="${st({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: G.cards, alignItems: 'stretch', gridAutoFlow: 'row dense' })}">${out.join('')}</div>`;
};

// ---------- AI summary ----------
// Loading answer (template): the summary surface with the question and skeleton lines, then two skeleton cards.
export const loadingPanel = (q) => bento([
  `<section aria-label="Answer loading" aria-busy="true" class="k-card k-summary" style="${st({ gridColumn: '1 / -1', marginBottom: G.inner, ...surface('marked'), padding: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inline, boxSizing: 'border-box' })}"><p style="${st({ fontFamily: T.head, fontSize: '18px', lineHeight: '26px', fontWeight: 500, margin: 0, color: T.muted })}">${esc(q)}</p>${skeleton('80%', 20)}${skeleton('60%', 20)}<p role="status" style="${H.cap}">Checking Slack, Gmail, Confluence and Relay…</p></section>`,
  card('', skeleton('40%') + skeleton('90%') + skeleton('70%'), { span: 'half' }),
  card('', skeleton('40%') + skeleton('90%') + skeleton('70%'), { span: 'half' }),
]);
export const aiSummary = ({ q, a, sources, span = 'full', label = 'AI summary' }) => `
  <section aria-label="Answer" class="k-card k-summary" style="${st({ gridColumn: span === 'full' ? '1 / -1' : 'auto', marginBottom: G.inner, ...surface('marked'), padding: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inline, maxHeight: '450px', boxSizing: 'border-box' })}">
    ${q ? `<p style="${st({ fontFamily: T.head, fontSize: '18px', lineHeight: '26px', fontWeight: 500, margin: 0, color: T.muted })}">${esc(q)}</p>` : ''}
    <p style="${H.h3}">${esc(a)}</p>
    <footer style="${st({ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid ' + T.hair, paddingTop: SP.s12, marginTop: SP.s4 })}">
      <span style="${H.capInk}">${label}</span><span style="${H.cap}">${sources} sources</span>
    </footer>
  </section>`;

// ---------- person pieces ----------
export const profileHeader = (id, { llm = true, handles = true } = {}) => {
  const p = PEOPLE[id]; const t = TEAMS[p.team];
  // Avatar is centred on the name. Role and team sit right under the name, on the same left edge.
  return `<div style="${st({ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: '56px minmax(0, 1fr) auto', columnGap: SP.s16, rowGap: '0', alignItems: 'center', padding: `${SP.s4} 0` })}">
    <span style="${st({ gridColumn: '1', gridRow: '1', display: 'flex' })}">${avatar(id, 56)}</span>
    <h2 style="${st({ gridColumn: '2', gridRow: '1', fontFamily: T.head, fontSize: '28px', lineHeight: '30px', fontWeight: 400, letterSpacing: '-0.6px', margin: 0, color: T.ink })}">${esc(p.name)}${onlineDot(id)}</h2>
    <span style="${st({ gridColumn: '3', gridRow: '1' })}">${llm && !p.you ? btn('Ask ' + llmName(id), { action: 'llm:' + id, iconL: icon.sparkle(16) }) : ''}</span>
    <p style="${st({ gridColumn: '2 / 4', gridRow: '2', fontFamily: T.body, fontSize: '15px', lineHeight: '20px', margin: 0, color: T.ink, display: 'flex', alignItems: 'center', gap: G.inline, flexWrap: 'wrap' })}">${esc(p.role)}<span aria-hidden="true" style="color:${T.dim}">·</span><button type="button" data-action="team:${t.id}" style="${st({ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: G.inline, fontFamily: T.body, fontSize: '15px', color: T.ink, textDecoration: 'underline', textUnderlineOffset: '3px' })}">${swatch(t.hue, 12, 4)}${esc(t.name)}</button></p>
    ${handles ? `<p style="${st({ gridColumn: '2 / 4', gridRow: '3', fontFamily: T.body, fontSize: '12px', lineHeight: '16px', margin: 0, color: T.dim })}">${esc(p.slack)} · ${esc(p.email)}</p>` : ''}
  </div>`;
};
// About (person): one AI summary paragraph that also says what they work on right now and what to ask them about.
export const aboutCard = (id, span = 'full') => card('About', `<p style="${H.b1}">${esc(personAboutFull(id))}</p><footer style="${st({ display: 'flex', justifyContent: 'space-between', marginTop: SP.s12 })}"><span style="${H.cap}">AI summary</span><span style="${H.cap}">7 sources</span></footer>`, { span, tone: T.sunken });
export const timeLocation = (id, { span = 'half', emphasis = false } = {}) => {
  const p = PEOPLE[id];
  const overlap = overlapText(id);
  // Same hierarchy as Contact: icon tile, small grey label, larger ink value, caption detail.
  const tile = iconTile;
  const row = (ic, label, value, detail, last) => `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s16} 0`, borderBottom: last ? 'none' : '1px solid ' + T.hair })}">${tile(ic)}<div style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.group })}"><p style="${st({ margin: 0, fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim })}">${label}</p><p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', margin: 0, color: T.ink, fontWeight: 500 })}">${esc(value)}</p>${detail ? `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', margin: 0, color: T.muted })}">${esc(detail)}</p>` : ''}</div></div>`;
  return card('Time and location', row(icon.pin(20), 'Location', p.place, '') + row(icon.clock(20), 'Local time', localTime(id) + ' ' + p.tz, '') + `<p style="${st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', margin: `${SP.s12} 0 0`, padding: emphasis ? SP.s12 : 0, borderRadius: '12px', background: emphasis ? T.sunken : 'transparent', color: T.ink })}">${esc(overlap)}</p>`, { span });
};
export const contactCard = (id, { span = 'half' } = {}) => {
  const p = PEOPLE[id];
  const tile = iconTile;
  const row = (mark, label, value, pref, disabled, last, action) => `<div style="${st({ display: 'flex', alignItems: 'center', gap: SP.s16, padding: `${SP.s16} 0`, borderBottom: last ? 'none' : '1px solid ' + T.hair })}">${tile(mark)}<div style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.group })}"><p style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, margin: 0, fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim })}">${label}${pref ? `<span style="${st({ display: 'inline-flex', alignItems: 'center', height: '20px', padding: `0 ${SP.s8}`, borderRadius: '999px', border: '1px solid ' + T.mintMuted, color: T.mintDark, fontSize: '11px', fontWeight: 500 })}">Preferred</span>` : ''}</p><p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', margin: 0, color: disabled ? T.dim : T.ink, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' })}">${esc(value)}</p></div>${btn(action, { kind: 'secondary', small: true, disabled, action: 'contact:' + id + ':' + (action === 'Message' ? 'slack' : action === 'Email' ? 'email' : 'phone') })}</div>`;
  return card('Contact', row(logo('slack', 20), 'Slack', p.slack, p.prefers === 'slack', false, false, 'Message') + row(logo('gmail', 20), 'Email', p.email, p.prefers === 'email', false, false, 'Email') + row(icon.phone(20), 'Phone', p.phone ? '+1 (480) 555-0142' : 'Not shared', p.prefers === 'phone', !p.phone, true, 'Call'), { span });
};
// List item titles: never leave one word dangling on a second line.
// If the title runs at least half a line past the first line, it gets two lines (clamped with "…").
// If it runs past by less than half a line, it stays on one line with "…". perLine = characters per line for the card's width.
export const fitTitle = (html, perLine = 62) => {
  const n = String(html).replace(/<[^>]+>/g, '').length;
  if (n <= perLine || n < perLine * 1.5) return 'display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
  return 'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden';
};
// Reference row (molecule): optional tool mark, title, one-line sub, arrow. Used by References, Source of truth and Project contacts.
export const refRow = (title, sub, last, perLine = 62, mark = '', action = '', { top = '', wrapSub = false, align = 'center' } = {}) => `<li><a href="#" ${action ? `data-action="${esc(action)}"` : ''} aria-label="Open ${esc(title)}" class="k-ref k-row" style="${st({ display: 'flex', alignItems: align, gap: G.inner, padding: SP.s8, margin: `0 -${SP.s8}`, borderRadius: '8px', borderBottom: last ? 'none' : '1px solid ' + T.hair, textDecoration: 'none', color: T.ink })}">${mark}<span style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.text })}">${top}<span style="${H.b2};${fitTitle(title, perLine)}">${title}</span>${sub ? `<span style="${H.cap};${wrapSub ? '' : 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis'}">${esc(sub)}</span>` : ''}</span><span class="k-ref-arrow" style="${st({ color: T.dim, display: 'flex', flex: 'none' })}">${icon.arrowUR(16)}</span></a></li>`;
export const referencesCard = (key, { span = 'half', title = 'References' } = {}) => {
  const all = REFS[key] || []; const order0 = ['Slack', 'Gmail', 'Teams', 'Docs and work tools', 'Public links'];
  const sorted = order0.flatMap((g) => all.filter((r) => r[0] === g));
  const m = moreList('refs-' + key, sorted, LIST_LIMIT + 1); const items = m.shown;
  const groups = {}; items.forEach((r) => (groups[r[0]] = groups[r[0]] || []).push(r));
  const order = ['Slack', 'Gmail', 'Teams', 'Docs and work tools', 'Public links'];
  const body = order.filter((g) => groups[g]).map((g, gi, ga) => `<div style="${st({ marginBottom: gi < ga.length - 1 ? SP.s12 : 0 })}"><p style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, fontFamily: T.body, fontSize: '15px', lineHeight: '22px', fontWeight: 500, color: T.ink, margin: `0 0 ${SP.s4}` })}">${toolIcon(g)}${esc(g)}</p>
    <ul style="${st({ listStyle: 'none', margin: 0, padding: `0 0 0 ${SP.s24}`, display: 'flex', flexDirection: 'column', gap: G.group })}">${groups[g].map((r, i, a) => refRow(esc(r[1]), r[2] + (r[3] ? ' · ' + fmt(r[3]) : ''), i === a.length - 1, span === 'full' ? 120 : 58)).join('')}</ul></div>`).join('');
  return card(title, (body ? `<div style="display:flex;flex-direction:column">${body}${m.button}</div>` : emptyInline('No references yet', 'Kith shows links here once a connected tool mentions this.')), { span, rows: m.rows });
};
export const aroundCard = (id, { span = 'full' } = {}) => {
  const list = AROUND[id] || [];
  const cr = carousel('around-' + id, list, 8, 'people'); const items = cr.shown.map(([pid, rel]) => personTile(pid, rel)).join('');
  return card('Around ' + first(id), `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inline })}">${cr.prev}<div style="${st({ flex: 1, minWidth: 0, display: 'flex', gap: SP.s16, justifyContent: 'flex-start', overflow: 'hidden' })}">${items}</div>${cr.next}</div>
    ${cr.dots}`, { span });
};
export const teamCard = (tid, { span = 'half' } = {}) => {
  const t = TEAMS[tid];
  return card('Team', teamRow(tid, { size: 40, count: false, meta: `Lead ${PEOPLE[t.lead].name} · ${t.size} people · ${t.city}` }), { span });
};

// ---------- project pieces ----------
// Header blocks share one structure for projects and teams: title, description under it, facts
// under the description on the left, contacts on the right. Fixed for every question; only the
// cards below it change with the question word.
export const contactBox = (title, rows, note = '') => `<section aria-label="${esc(title)}" style="${st({ ...surface('card'), padding: G.cardPad, boxSizing: 'border-box' })}"><h4 style="${H.h4}">${esc(title)}</h4><ul style="${st({ listStyle: 'none', margin: `${SP.s8} 0 0`, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${rows.map(([mark, label, value], i, a) => refRow(esc(value), label, i === a.length - 1, 40, mark)).join('')}</ul>${note ? `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, margin: `${SP.s8} 0 0` })}">${esc(note)}</p>` : ''}</section>`;
const headerBlock = ({ titleRow, description, facts = '', contacts }) => `<div style="${st({ gridColumn: '1 / -1', display: 'flex', gap: G.section, alignItems: 'flex-start', flexWrap: 'wrap', padding: `${SP.s8} 0` })}">
    <div style="${st({ flex: '1 1 420px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.inner })}">${titleRow}<p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', margin: 0, color: T.ink, maxWidth: '640px' })}">${description}</p>${facts}</div>
    <div class="k-hcontact" style="${st({ flex: '0 0 320px' })}">${contacts}</div>
  </div>`;
const fact = (label, value, mono = true) => `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.group, alignItems: 'flex-start' })}"><span style="${H.cap}">${label}</span><span style="${st({ fontFamily: mono ? T.mono : T.body, fontSize: '15px', lineHeight: '20px', color: T.ink, whiteSpace: 'nowrap' })}">${value}</span></div>`;
export const projectHeader = (pid) => {
  const p = PROJECTS[pid]; const ended = p.status === 'completed' || p.status === 'cancelled';
  return headerBlock({
    titleRow: `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, flexWrap: 'wrap' })}"><h2 style="${H.h2}">${esc(p.name)}</h2>${statusPill(p.status)}</div>`,
    description: `${esc(p.about)} ${esc(p.why)}`,
    facts: `<div style="${st({ display: 'flex', gap: SP.s32, marginTop: SP.s4 })}">${fact('Started on', fmt(p.start))}${fact(ended ? 'Ended on' : 'Target end', fmt(p.end))}</div>`,
    contacts: contactBox('Project contacts', [[logo('slack', 20), 'Slack channel', p.channel], [logo('gmail', 20), 'Email', p.email]]),
  });
};
export const teamHeader = (tid) => {
  const t = TEAMS[tid];
  return headerBlock({
    titleRow: `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner })}">${swatch(t.hue, 28, 8)}<h2 style="${H.h2}">${esc(t.name)}</h2></div>`,
    description: esc(t.about),
    facts: `<div style="${st({ display: 'flex', gap: SP.s32, marginTop: SP.s4 })}">${fact('Lead', esc(PEOPLE[t.lead].name), false)}${fact('People', String(t.size))}${fact('Based in', esc(t.city), false)}</div>`,
    contacts: contactBox('Team contacts', [[logo('slack', 20), 'Slack channel', t.channel], [logo('gmail', 20), 'Email', t.email]], t.norm),
  });
};

// Timeline. Full: range buttons right above the chart, chart fills the card, details open below it.
// Compact (400px): title, 1Y/6M/1M, the chart, and one caption line. Used when the question names a
// project but isn't a when or what question about it.
export const timeline = (pid, { range = 'auto', selected = -1, span = 'full', compact = false } = {}) => {
  const p = PROJECTS[pid];
  const s = d8(p.start), e = d8(p.end), days = (e - s) / 864e5;
  const opts = compact ? ['1Y', '6M', '1M'] : ['1W', '1M', '6M', '1Y'];
  const auto = days <= 7 && !compact ? '1W' : days <= 31 ? '1M' : days <= 183 ? '6M' : '1Y';
  const r = range === 'auto' ? auto : range;
  let ws = s, we = e;
  const anchor = d8(p.status === 'completed' || p.status === 'cancelled' ? p.end : TODAY);
  const spanDays = { '1W': 7, '1M': 31, '6M': 183, '1Y': 366 }[r];
  if (range !== 'auto') { we = new Date(Math.max(anchor, s)); ws = new Date(we - spanDays * 864e5); if (r !== '1W' && r !== '1M') { ws = new Date(Math.min(ws, s)); we = new Date(Math.max(we, e)); } }
  const W = compact ? 360 : 960, pad = compact ? 16 : 28, H_ = compact ? 96 : 160, cy = compact ? 44 : 80;
  const x = (d) => pad + ((d8(d) - ws) / (we - ws)) * (W - 2 * pad);
  let ticks = []; const wd = (we - ws) / 864e5; const step = wd <= 14 ? 'day' : wd <= 92 ? 'week' : wd <= 540 ? 'month' : 'quarter';
  let t = new Date(Date.UTC(ws.getUTCFullYear(), ws.getUTCMonth(), step === 'day' || step === 'week' ? ws.getUTCDate() : 1));
  while (t <= we) { if (t >= ws) ticks.push(new Date(t)); if (step === 'day') t = new Date(t.getTime() + 864e5); else if (step === 'week') t = new Date(t.getTime() + 7 * 864e5); else t = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + (step === 'month' ? 1 : 3), 1)); }
  if (compact) while (ticks.length > 5) ticks = ticks.filter((_, i) => i % 2 === 0);
  const tickLabel = (d) => step === 'day' || step === 'week' ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}` : step === 'month' ? MONTHS[d.getUTCMonth()] + (d.getUTCMonth() === 0 ? ' ' + String(d.getUTCFullYear()).slice(2) : '') : `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`;
  const visible = p.milestones.map((m, i) => [m, i]).filter(([m]) => d8(m[0]) >= ws && d8(m[0]) <= we);
  const todayX = d8(TODAY) >= ws && d8(TODAY) <= we ? x(TODAY) : null;
  const sel = selected >= 0 ? p.milestones[selected] : null;
  const font = 'Plus Jakarta Sans, DM Sans, sans-serif';
  // The start date is always on the timeline. Inside the window: a diamond at the start. Before it: pinned to the left edge with an arrow.
  const sd = p.start || (p.milestones[0] || [])[0];
  const startMark = sd ? (() => { const inWin = d8(sd) >= ws && d8(sd) <= we; const sx = inWin ? x(sd) : pad; const fut = d8(sd) > d8(TODAY); const lbl = `${inWin ? '' : '← '}${fut ? 'Starts' : 'Started'} ${fmt(sd)}`; const ly = compact ? 12 : 16; return `<g aria-hidden="true">${inWin ? `<rect x="${sx - 6}" y="${cy - 6}" width="12" height="12" transform="rotate(45 ${sx} ${cy})" fill="${T.ink}"/>` : `<line x1="${pad}" y1="${cy - 10}" x2="${pad}" y2="${cy + 10}" stroke="${T.ink}" stroke-width="2"/>`}<line x1="${sx}" y1="${ly + 4}" x2="${sx}" y2="${cy - 8}" stroke="${T.ink}" stroke-width="1" stroke-dasharray="2 3"/><text x="${Math.max(sx, pad)}" y="${ly}" text-anchor="start" font-family="${font}" font-size="${compact ? 11 : 12}" font-weight="500" fill="${T.ink}">${lbl}</text></g>`; })() : '';
  // Milestone labels never overlap: each tries the row above the line, then below, then a second row above (shared
  // with the Today label). Too long for the gap: shortened to fit. No room at all: left off; the title still shows on
  // hover and in the details below the chart.
  const LBL = {}; const cw = 8, gap = 10;
  if (!compact) {
    const lanes = [{ y: cy - 24, used: [] }, { y: cy + 32, used: [] }, { y: cy - 42, used: [] }];
    if (todayX) lanes[2].used.push([todayX - 22, todayX + 22]);
    const free = (lane, a, b) => lane.used.every(([u, v]) => b + gap <= u || a >= v + gap);
    const span_ = (cx, w) => cx < 90 ? [cx - 8, cx - 8 + w, 'start', cx - 8] : cx > W - 90 ? [cx + 8 - w, cx + 8, 'end', cx + 8] : [cx - w / 2, cx + w / 2, 'middle', cx];
    for (const [m, i] of [...visible].sort((a, b) => x(a[0][0]) - x(b[0][0]))) {
      const cx = x(m[0]); let t = m[1].length > 26 ? m[1].slice(0, 25) + '…' : m[1]; let done = false;
      for (const lane of lanes) { const [a, b, anchor, tx] = span_(cx, t.length * cw); if (free(lane, a, b)) { lane.used.push([a, b]); LBL[i] = { x: tx, y: lane.y, anchor, t }; done = true; break; } }
      if (done) continue;
      for (const lane of lanes) {
        if (lane.used.some(([u, v]) => u - gap < cx && cx < v + gap)) continue;
        const left = Math.max(0, ...lane.used.filter(([, v]) => v <= cx).map(([, v]) => v + gap)); const right = Math.min(W, ...lane.used.filter(([u]) => u >= cx).map(([u]) => u - gap));
        const room = Math.min(cx - left, right - cx) * 2; const n = Math.floor(room / cw) - 1;
        if (n >= 6) { const tt = m[1].slice(0, n - 1).trimEnd() + '…'; const w = tt.length * cw; lane.used.push([cx - w / 2, cx + w / 2]); LBL[i] = { x: cx, y: lane.y, anchor: 'middle', t: tt }; break; }
      }
    }
  }
  const svg = `<svg viewBox="0 0 ${W} ${H_}" width="100%" height="${H_}" role="img" aria-label="Timeline of ${esc(p.name)} from ${fmt(p.start)} to ${fmt(p.end)}" style="display:block">
    <line x1="${pad}" y1="${cy}" x2="${W - pad}" y2="${cy}" stroke="${T.hair2}" stroke-width="2"/>
    ${p.status === 'in-progress' && todayX ? `<line x1="${Math.max(pad, x(p.start))}" y1="${cy}" x2="${todayX}" y2="${cy}" stroke="${T.ink}" stroke-width="2"/>` : p.status !== 'not-started' ? `<line x1="${Math.max(pad, x(p.start))}" y1="${cy}" x2="${Math.min(W - pad, x(p.end))}" y2="${cy}" stroke="${p.status === 'cancelled' ? T.dim : T.ink}" stroke-width="2"/>` : ''}
    ${ticks.map((d) => { const tx = pad + ((d - ws) / (we - ws)) * (W - 2 * pad); return `<line x1="${tx}" y1="${H_ - 32}" x2="${tx}" y2="${H_ - 26}" stroke="${T.hair2}"/><text x="${tx}" y="${H_ - 10}" text-anchor="middle" font-family="${font}" font-size="12" fill="${T.dim}">${tickLabel(d)}</text>`; }).join('')}
    ${startMark}
    ${todayX ? `<line x1="${todayX}" y1="${compact ? cy - 30 : cy - 36}" x2="${todayX}" y2="${cy + 30}" stroke="${T.focus}" stroke-dasharray="3 3"/><text x="${todayX}" y="${compact ? cy - 36 : cy - 42}" text-anchor="${todayX > W - 40 ? 'end' : 'middle'}" font-family="${font}" font-size="11" fill="${T.focus}">Today</text>` : ''}
    ${visible.map(([m, i]) => { const cx = x(m[0]); const on = i === selected; const future = d8(m[0]) > d8(TODAY); const L = LBL[i]; const lab = compact || !L ? '' : `<text x="${L.x}" y="${L.y}" text-anchor="${L.anchor}" font-family="DM Sans, sans-serif" font-size="13" font-weight="500" fill="${T.ink}">${esc(L.t)}</text>`; return `<g class="k-tl-dot" data-action="tl:${pid}:${i}" tabindex="0" role="button" aria-label="${esc(m[1])}, ${fmt(m[0])}" style="cursor:pointer"><title>${esc(m[1])} · ${fmt(m[0])}</title><circle cx="${cx}" cy="${cy}" r="${on ? 9 : compact ? 6 : 7}" fill="${on ? T.ink : T.surface}" stroke="${T.ink}" stroke-width="${on ? 2.5 : 2}" ${future ? 'stroke-dasharray="2 2"' : ''}/>${on ? `<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${T.mint}" stroke-width="2"/>` : ''}${lab}</g>`; }).join('')}
  </svg>`;
  const chips = `<div role="group" aria-label="Time range" style="${st({ display: 'flex', gap: G.inline, marginBottom: SP.s8 })}">${opts.map((k) => chip(k, { active: k === r, action: `tlr:${pid}:${k}` })).join('')}</div>`;
  const track = `<div class="k-tl-track" style="${st({ ...surface('sunken'), padding: `${SP.s8} ${SP.s4}`, overflowX: 'auto' })}">${svg}</div>`;
  if (compact) {
    const past = p.milestones.filter((m) => d8(m[0]) <= d8(TODAY)); const m = sel || past[past.length - 1] || p.milestones[0];
    return card('Timeline', chips + track + `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, margin: `${SP.s8} 0 0` })}">${sel ? 'Selected' : 'Latest'}: <span style="color:${T.ink};font-weight:500">${esc(m[1])}</span> · ${fmt(m[0])}</p>`, { span: 'half' });
  }
  const detail = sel ? `<div aria-label="Milestone details" style="${st({ display: 'flex', alignItems: 'flex-start', gap: SP.s24, marginTop: SP.s12, padding: `${SP.s12} ${SP.s16}`, ...surface('outline') })}"><div style="${st({ flex: 1, display: 'flex', flexDirection: 'column', gap: G.group })}"><span style="${H.cap}">${fmt(sel[0])}</span><span style="${H.h4}">${esc(sel[1])}</span><p style="${H.b2}">${esc(sel[2] || 'No notes yet.')}</p></div><a href="#" class="k-ref" style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, color: T.mintDark, fontFamily: T.body, fontSize: '13px', whiteSpace: 'nowrap' })}">Open in Relay ${icon.arrowUR(14)}</a><button type="button" data-action="person:${p.poc}" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, border: 'none', background: 'none', padding: 0, cursor: 'pointer' })}">${avatar(p.poc, 28)}<span style="${H.b2}">${esc(PEOPLE[p.poc].name)}</span></button></div>` : '';
  return card('Timeline', chips + track + detail, { span });
};

// Change log: GitHub-style vertical line, dot on the right, expand to see source, date, who.
export const changelog = (key, { expanded = -1, span = 'half', highlightTitle = '' } = {}) => {
  const items = CHANGELOG[key] || [];
  if (!items.length) return card('Change log', emptyInline('No decisions in the last 30 days', 'Older decisions live in References.'), { span, maxH: 400 });
  const rows = items.map((c, i) => {
    const open = i === expanded; const hl = highlightTitle && c.title === highlightTitle;
    return `<li style="${st({ position: 'relative', paddingLeft: SP.s24, paddingBottom: SP.s16 })}">
      <span aria-hidden="true" style="${st({ position: 'absolute', left: '5px', top: '6px', width: '10px', height: '10px', borderRadius: '50%', background: i === 0 ? T.ink : T.surface, border: '2px solid ' + T.ink, boxSizing: 'border-box' })}"></span>
      <button type="button" data-action="cl:${key}:${i}" aria-expanded="${open}" style="${st({ width: '100%', display: 'flex', alignItems: 'center', gap: G.inline, border: 'none', background: hl ? T.sunken : 'none', borderRadius: '10px', padding: hl ? `${SP.s4} ${SP.s8}` : '0', margin: hl ? `-${SP.s4} -${SP.s8}` : 0, cursor: 'pointer', textAlign: 'left' })}">
        <span style="${st({ flex: 1, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h4}">${esc(c.title)}</span><span style="${H.cap}">${fmtShort(c.date)}</span></span>
        <span aria-hidden="true" style="${st({ color: T.dim, display: 'flex' })}">${open ? icon.chevD(16) : `<span style="${st({ width: '6px', height: '6px', borderRadius: '50%', background: T.dim, display: 'inline-block', margin: SP.s4 })}"></span>`}</span>
      </button>
      ${open ? `<div style="${st({ marginTop: SP.s8, padding: `${SP.s12} ${SP.s12}`, borderRadius: '14px', background: T.sunken, display: 'flex', flexDirection: 'column', gap: G.group })}">${c.body ? `<p style="${H.b2}">${esc(c.body)}</p>` : ''}<p style="${H.cap}">${esc(c.source)} · ${fmt(c.date)} · by <button type="button" data-action="person:${c.by}" style="${st({ border: 'none', background: 'none', padding: 0, cursor: 'pointer', color: T.mintDark, textDecoration: 'underline', fontFamily: T.body, fontSize: '12px' })}">${esc(PEOPLE[c.by].name)}</button></p></div>` : ''}
    </li>`;
  }).join('');
  return card('Change log', `<ol style="${st({ listStyle: 'none', margin: 0, padding: 0, position: 'relative' })}"><span aria-hidden="true" style="${st({ position: 'absolute', left: '9px', top: '8px', bottom: '22px', width: '2px', background: T.hair2 })}"></span>${rows}</ol><p style="${H.cap}">Last updated ${fmt(items[0].date)} · last 30 days only</p>`, { span, maxH: 400 });
};
export const teamsInvolved = (tids, { span = 'half', key = 'teams' } = {}) => { const cr = carousel(key, tids, span === 'full' ? 6 : 3, 'teams'); return card('Teams involved', `<div style="${st({ display: 'flex', gap: G.inner, overflow: 'hidden', paddingBottom: SP.s4 })}">${cr.shown.map(teamTile).join('')}</div>${cr.dots}`, { span, headRight: cr.arrows }); };
// People (project): point of contact first, then the other people involved (team leads and recent deciders), with the same More button as References.
// Person row (molecule): avatar, name with presence dot, role, optional sub line, chevron. Every list of people uses it.
// trail: an action shown just left of the chevron. The whole row still opens the profile; the action does its own thing.
export const personRow = (id, { size = 40, sub = '', last = true, trail = '' } = {}) => { const p = PEOPLE[id];
  const body = `${avatar(id, size)}<span style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 0 })}"><span style="${H.h4}">${esc(p.name)}${onlineDot(id)}</span><span style="${H.b2m}">${esc(p.role)}</span>${sub ? `<span style="${H.cap}">${esc(sub)}</span>` : ''}</span>`;
  const chev = `<span style="${st({ color: T.dim, display: 'flex', flex: 'none' })}">${icon.chevR(16)}</span>`;
  const row = { width: 'calc(100% + 16px)', display: 'flex', alignItems: 'center', gap: G.inner, padding: SP.s8, margin: `0 -${SP.s8}`, borderRadius: '8px', border: 'none', borderBottom: last ? 'none' : '1px solid ' + T.hair, background: 'none', cursor: 'pointer', textAlign: 'left', boxSizing: 'border-box' };
  if (!trail) return `<li><button type="button" data-action="person:${id}" class="k-row" style="${st(row)}">${body}${chev}</button></li>`;
  return `<li data-action="person:${id}" class="k-row" style="${st(row)}"><button type="button" aria-label="${esc(p.name)}, view profile" style="${st({ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', gap: G.inner, padding: 0, border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' })}">${body}</button>${trail}${chev}</li>`; };
// Person list (organism part): person rows with the list gap.
export const personList = (rows) => `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${rows}</ul>`;
// Team row (molecule): team swatch, name with headcount, optional meta line. Used for a team header inside a card.
export const teamRow = (tid, { size = 24, meta = '', count = true } = {}) => { const t = TEAMS[tid]; return `<button type="button" data-action="team:${tid}" class="k-row" style="${st({ width: 'calc(100% + 16px)', display: 'flex', alignItems: 'center', gap: G.inner, padding: SP.s8, margin: `0 -${SP.s8}`, borderRadius: '8px', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' })}">${swatch(t.hue, size, size >= 40 ? 10 : 6)}<span style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, minWidth: 0 })}"><span style="${H.h4}">${esc(t.name)}${count ? ` <span style="${st({ color: T.dim, fontWeight: 400 })}">(${t.size})</span>` : ''}</span>${meta ? `<span style="${H.cap}">${esc(meta)}</span>` : ''}</span></button>`; };
// Person tile (molecule): avatar over name and a one-line caption. Used in people carousels (Around).
export const personTile = (id, caption = '') => `<button type="button" data-action="person:${id}" style="${st({ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: G.inline, width: '96px', flex: 'none' })}">${avatar(id, 56)}<span style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, alignItems: 'center' })}"><span style="${st({ fontFamily: T.body, fontSize: '12px', fontWeight: 500, color: T.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '96px' })}">${esc(PEOPLE[id].name)}</span>${caption ? `<span title="${esc(caption)}" style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '96px' })}">${esc(caption)}</span>` : ''}</span></button>`;
// Team tile (molecule): swatch over the team name on an outline surface. Used in team carousels (Teams involved).
export const teamTile = (tid) => { const t = TEAMS[tid]; return `<button type="button" data-action="team:${tid}" style="${st({ flex: '1 1 0', minWidth: 0, maxWidth: '200px', display: 'flex', flexDirection: 'column', gap: G.inline, alignItems: 'center', justifyContent: 'center', padding: `${SP.s16} ${SP.s12}`, ...surface('outline'), cursor: 'pointer', textAlign: 'center' })}">${swatch(t.hue, 32, 8)}<span style="${st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', fontWeight: 500, color: T.ink, textAlign: 'center' })}">${esc(t.name)}</span></button>`; };
// Skeleton (atom): a shimmering placeholder bar in the sunken colour.
export const skeleton = (w = '100%', h = 14) => `<span class="k-shimmer" style="${st({ display: 'block', height: h + 'px', width: w, borderRadius: '8px', background: T.sunken, margin: `${SP.s4} 0` })}"></span>`;
const subhead = (t) => `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', fontWeight: 500, color: T.dim, margin: `0 0 ${SP.s4}` })}">${esc(t)}</p>`;
export const projectPeople = (pid) => { const P = PROJECTS[pid]; return [...new Set([...P.teams.map((t) => TEAMS[t].lead), ...(CHANGELOG[pid] || []).map((c) => c.by)])].filter((x) => x !== P.poc && PEOPLE[x]); };
export const pocCard = (pid, { span = 'half', label = 'People' } = {}) => {
  const id = PROJECTS[pid].poc; const p = PEOPLE[id];
  const others = projectPeople(pid); const m = moreList('people-' + pid, others, 2);
  const prefers = `Prefers ${p.prefers === 'slack' ? 'Slack' : p.prefers === 'email' ? 'email' : p.prefers === 'jira' ? 'a Jira ticket' : 'a call'}`;
  return card(label, `<div style="display:flex;flex-direction:column">${subhead('Point of contact')}<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${personRow(id, { sub: prefers, trail: btn('Ask ' + llmName(id), { small: true, action: 'llm:' + id, iconL: icon.sparkle(14) }) })}</ul><div style="margin-bottom:${SP.s16}"></div>${others.length ? subhead('More people involved') + `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${m.shown.map((x, i, a) => personRow(x, { sub: TEAMS[PEOPLE[x].team].name, last: i === a.length - 1 })).join('')}</ul>${m.button}` : ''}</div>`, { span, rows: m.rows });
};
export const peopleCard = (ids, { span = 'half', title = 'People' } = {}) => card(title, personList(ids.map((id, i) => personRow(id, { sub: TEAMS[PEOPLE[id].team].name, last: i === ids.length - 1 })).join('')), { span });
export const sourceOfTruth = (pid, { span = 'half' } = {}) => { const all = PROJECTS[pid].sot; const m = moreList('sot-' + pid, all); return card('Official documents', `<div style="display:flex;flex-direction:column"><ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${m.shown.map((x, i, a) => refRow(esc(x[0]) + (i === 0 ? ` <span style="${st({ marginLeft: SP.s8, padding: `0 ${SP.s8}`, borderRadius: '999px', border: '1px solid ' + T.ink, fontSize: '11px', fontWeight: 500 })}">Main source</span>` : ''), x[1], i === a.length - 1)).join('')}</ul>${m.button}</div>`, { span, rows: m.rows }); };

// ---------- empty / error / guardrail ----------
export const emptyInline = (title, desc, action = '') => `<div style="${st({ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: G.inline, padding: `${SP.s8} 0` })}"><p style="${H.h4}">${esc(title)}</p><p style="${H.b2m}">${esc(desc)}</p>${action}</div>`;
export const guardrail = ({ q, reason, team = 'd-hmi', person = 'p027', kind = 'unknown' }) => `
  ${aiSummary({ q, a: reason, sources: 0, label: kind === 'blocked' ? 'Kith can\'t answer this' : 'Not enough to answer' })}
  ${card('Ask a person instead', `<p style="${H.b2m}">${kind === 'blocked' ? 'Kith doesn\'t answer questions about personal details, private messages, politics or opinions about people.' : 'Nothing in Aster\'s connected tools answers this yet. Your manager or your team\'s channel can point you the right way.'}</p><div style="${st({ display: 'flex', gap: G.inline, marginTop: SP.s12, flexWrap: 'wrap', justifyContent: 'flex-end' })}">${btn('Post in ' + TEAMS[team].channel, { kind: 'secondary', action: 'channel:' + team })}${btn('Message ' + PEOPLE[person].name, { action: 'contact:' + person + ':slack', iconL: icon.slack(16) })}</div>`, { span: 'full' })}`;

// ---------- company placeholder (spec pending from Devyani) ----------

// ---------- answer builders (noun picks layout, W orders it) ----------
export function personAnswer(qo) {
  const id = qo.subj; const p = PEOPLE[id]; const cells = [];
  const sum = aiSummary({ q: qo.q, a: qo.a, sources: qo.sources });
  const order = {
    who:   ['sum', 'head', 'time', 'contact', 'refs', 'around'],
    what:  ['sum', 'head', 'team', 'refs', 'around'],
    when:  ['sum', 'head', 'team', 'refs', 'around'],
    why:   ['sum', 'head', 'refs', 'contact', 'around'],
    how:   ['sum', 'head', 'contact', 'time', 'around'],
    where: ['sum', 'head', 'timeE', 'contact', 'around'],
  }[qo.w];
  const pieces = {
    head: () => profileHeader(id), sum: () => sum,
    time: () => timeLocation(id, { span: 'half' }), timeE: () => timeLocation(id, { span: 'half', emphasis: true }),
    contact: () => contactCard(id, { span: 'half' }), refs: () => referencesCard(id, { span: 'half' }),
    around: () => aroundCard(id), team: () => teamCard(p.team, { span: 'half' }),
  };
  // Layout rules: time and location left, contact right; Around [name] always last;
  // Slack and email show in the header only when there is no contact card.
  const o = order.filter((k) => k !== 'around');
  const ti = o.findIndex((k) => k === 'time' || k === 'timeE'), ci = o.indexOf('contact');
  if (ti > -1 && ci > -1 && ci < ti) { const tk = o[ti]; o.splice(ti, 1); o.splice(ci, 0, tk); }
  o.push('around');
  const hasContact = o.includes('contact');
  pieces.head = () => profileHeader(id, { handles: !hasContact });
  o.forEach((k) => cells.push(pieces[k]()));
  return bento(cells);
}
export function projectAnswer(qo, state = {}) {
  const pid = qo.subj; const P = PROJECTS[pid];
  const sum = () => aiSummary({ q: qo.q, a: qo.a, sources: qo.sources, span: 'full' });
  const tlSel = state.tl ?? (qo.w === 'when' ? P.milestones.length - 1 : -1);
  const tl = () => timeline(pid, { range: state.range || 'auto', selected: tlSel });
  const tlc = () => timeline(pid, { range: state.range || 'auto', selected: state.tl ?? -1, compact: true });
  const cl = (span = 'half') => changelog(pid, { expanded: state.cl ?? (qo.w === 'why' ? 0 : -1), span });
  const pair = () => [pocCard(pid), referencesCard(pid, { span: 'half' })]; // contact and references side by side
  const teams = (span = 'full') => teamsInvolved(P.teams, { span, key: 'teams-' + pid });
  const others = [...new Set([...(CHANGELOG[pid] || []).map((c) => c.by), ...P.teams.map((t) => TEAMS[t].lead)])].filter((x) => x !== P.poc && PEOPLE[x]).slice(0, 4);
  const map = {
    who:   () => [sum(), projectHeader(pid), ...pair(), tlc(), teams('half')],
    what:  () => [sum(), projectHeader(pid), tl(), ...pair(), teams()],
    when:  () => [sum(), projectHeader(pid), tl(), ...pair(), teams()],
    why:   () => [sum(), projectHeader(pid), cl('half'), tlc(), ...pair(), teams()],
    how:   () => [sum(), projectHeader(pid), ...(CHANGELOG[pid] ? [cl('full')] : []), tlc(), teams('half'), ...pair()],
    where: () => [sum(), projectHeader(pid), sourceOfTruth(pid), tlc(), ...pair(), teams()],
  }[qo.w];
  return bento(map());
}
export function twoNounAnswer(qo, state = {}) {
  const pid = qo.proj; const people = qo.subj;
  const duo = `<div style="${st({ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: SP.s16 })}"><span style="${st({ display: 'flex' })}">${people.map((id, i) => `<span style="${st({ marginLeft: i ? `-${SP.s12}` : 0, borderRadius: '50%', boxShadow: '0 0 0 3px ' + T.canvas, display: 'inline-flex' })}">${avatar(id, 56)}</span>`).join('')}</span><div><h2 style="${H.h2}">${people.map((id) => esc(PEOPLE[id].name)).join(' and ')}</h2><p style="${H.b2m}">${people.map((id) => esc(PEOPLE[id].role)).join(' · ')}</p></div><span style="flex:1"></span>${people.map((id) => btn('Ask ' + llmName(id), { kind: people.length > 1 ? 'secondary' : 'primary', small: people.length > 1, action: 'llm:' + id, iconL: icon.sparkle(14) })).join('')}</div>`;
  const divider = `<div style="${st({ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: G.inner, marginTop: SP.s8 })}"><span style="${H.cap}">Project</span><span style="${st({ flex: 1, height: '1px', background: T.hair })}"></span></div>`;
  const roles = card('Their roles', `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.inline })}">${(qo.roles || people.map((id) => [id, PEOPLE[id].role])).map(([id, r]) => `<li style="${st({ display: 'flex', gap: G.inline, alignItems: 'center' })}">${avatar(id, 28)}<span style="${H.b2}"><strong style="font-weight:500">${esc(first(id))}</strong>: ${esc(r)}</span></li>`).join('')}</ul>`, { span: 'half' });
  return bento([aiSummary({ q: qo.q, a: qo.a, sources: qo.sources }), duo, peopleCard(people, { span: 'half', title: 'People' }), roles, divider, projectHeader(pid), timeline(pid, { range: state.range || 'auto', selected: state.tl ?? -1, compact: true }), teamsInvolved(PROJECTS[pid].teams, { span: 'half' }), referencesCard(pid, { span: 'full' })]);
}
export function answerFor(qo, state = {}) {
  if (!qo) return '';
  if (qo.noun === 'person') return personAnswer(qo);
  if (qo.noun === 'project') return projectAnswer(qo, state);
  if (qo.noun === 'person+project') return twoNounAnswer(qo, state);
  if (qo.noun === 'guard') return bento([guardrail(qo)]);
  return '';
}

// ---------- default person panel (no question) ----------
export function personPanel(id) {
  return bento([profileHeader(id, { handles: false }), aboutCard(id, 'full'), timeLocation(id, { span: 'half' }), contactCard(id, { span: 'half' }), aroundCard(id)]);
}
export function teamPanel(tid) {
  return bento([teamHeader(tid), peopleCard(Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === tid).slice(0, 5), { span: 'half', title: 'People' }), referencesCard('team-' + tid, { span: 'half' })]);
}

// ---------- home panel ----------
export function homePanel() {
  const me = PEOPLE[ME]; const team = TEAMS[me.team];
  const teamIds = [me.manager, ...Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === me.team && k !== ME && k !== me.manager)].filter(Boolean).slice(0, 4);
  const rel = (id) => (AROUND[ME].find((a) => a[0] === id) || [])[1];
  return bento([
    `<div style="${st({ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: G.inline, padding: `${SP.s8} 0 ${SP.s4}` })}"><h1 style="${H.h2}">Good afternoon, ${esc(me.name.split(' ')[0])}</h1><p style="${H.b2}">Ask about anyone or anything at Aster. All answers come from information you have access to.</p></div>`,
    card('Recent questions', `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${HOME.topQuestions.map((q, i, a) => refRow(esc(q), '', i === a.length - 1, 40, `<span style="${st({ color: T.ink, display: 'flex', flex: 'none' })}">${icon.search(16)}</span>`, 'ask:' + q)).join('')}</ul>`, { span: 'half' }),
    card('Your team', teamRow(team.id) + personList(teamIds.map((id, i) => personRow(id, { size: 32, sub: rel(id) || '', last: i === teamIds.length - 1 })).join('')), { span: 'half' }),
    card('Project updates', `<ol style="${st({ listStyle: 'none', margin: 0, padding: 0, position: 'relative' })}"><span aria-hidden="true" style="${st({ position: 'absolute', left: '9px', top: '8px', bottom: '8px', width: '2px', background: T.hair2 })}"></span>${HOME.recent.map((r, i) => `<li style="${st({ position: 'relative', paddingLeft: SP.s24, paddingBottom: SP.s12 })}"><span aria-hidden="true" style="${st({ position: 'absolute', left: '5px', top: '6px', width: '10px', height: '10px', borderRadius: '50%', background: i === 0 ? T.ink : T.surface, border: '2px solid ' + T.ink, boxSizing: 'border-box' })}"></span><button type="button" data-action="${r.project ? 'project:' + r.project : 'team:' + r.team}" style="${st({ border: 'none', background: 'none', padding: 0, cursor: 'pointer', textAlign: 'left', display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h4}">${esc(r.title)}</span><span style="${H.cap}">${esc(r.project ? PROJECTS[r.project].name : TEAMS[r.team].name)} · ${fmtShort(r.date)} · ${esc(PEOPLE[r.by].name)}</span></button></li>`).join('')}</ol>`, { span: 'full' }),
  ], { cols: 1 });
}

// ---------- shell ----------
const NAV = [['home', 'Home', icon.radial(18)], ['ask', 'Ask a question', icon.search(18)], ['llm', 'Ask TomásLLM', icon.sparkle(18)], ['llm-owner', 'My LLM', icon.chat(18)], ['settings', 'Settings', icon.settings(18)], ['me', 'My profile', icon.user(18)]];
export function topBar({ q = '', suggestOpen = false, suggestions = [], page = 'home', menuOpen = false, searchOpen = false } = {}) {
  const drawer = menuOpen ? `<div class="k-drawer" role="dialog" aria-label="Menu" style="${st({ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(17,17,17,0.32)' })}"><nav style="${st({ position: 'absolute', top: 0, right: 0, bottom: 0, width: '288px', maxWidth: '86vw', background: T.canvas, padding: SP.s16, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: G.group, boxShadow: '-8px 0 24px rgba(17,17,17,0.12)' })}"><div style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: SP.s16 })}"><span style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, fontFamily: T.head, fontSize: '20px', fontWeight: 500 })}"><span aria-hidden="true" style="${st({ width: '32px', height: '32px', borderRadius: '50%', background: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' })}"><span style="${st({ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid ' + T.mint })}"></span></span>Kith</span>${iconBtn(icon.close(20), 'Close menu', { action: 'menu', plain: true })}</div>${NAV.map(([k, l, ic]) => navItem({ label: l, icon: ic, action: 'nav:' + k, active: page === k })).join('')}<div style="${st({ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: G.inner, padding: SP.s12, borderTop: '1px solid ' + T.hair })}">${avatar(ME, 36)}<span style="${st({ display: 'flex', flexDirection: 'column' })}"><span style="${H.h4}">${esc(PEOPLE[ME].name)}</span><span style="${H.cap}">${esc(PEOPLE[ME].role)}</span></span></div></nav></div>` : '';
  return `<header class="k-top" style="${st({ height: '72px', flex: 'none', display: 'flex', alignItems: 'center', gap: SP.s16, padding: '0 ' + G.bar, background: T.canvas, borderBottom: '1px solid ' + T.hair, boxSizing: 'border-box', position: 'relative', zIndex: 20 })}">
    <button type="button" data-action="home" aria-label="Kith home" class="k-logo${searchOpen ? ' k-logo-hide' : ''}" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, border: 'none', background: 'none', cursor: 'pointer', padding: 0, flex: 'none' })}"><span aria-hidden="true" style="${st({ width: '32px', height: '32px', borderRadius: '50%', background: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' })}"><span style="${st({ width: '12px', height: '12px', borderRadius: '50%', border: '2px solid ' + T.mint })}"></span></span><span class="k-logo-text" style="${st({ fontFamily: T.head, fontSize: '20px', fontWeight: 500, color: T.ink, letterSpacing: '-0.3px' })}">Kith</span></button>
    <form data-form="ask" role="search" class="k-search k-search-d" style="${st({ position: 'relative', flex: 1, maxWidth: '860px', margin: '0 auto', minWidth: 0 })}">
      ${searchField({ id: 'k-ask', value: q, placeholder: 'Ask about anyone or anything at Aster…', label: 'Ask about anyone or anything at Aster', size: 'lg', focus: suggestOpen })}
      ${suggestOpen ? `<div role="listbox" aria-label="Suggested questions" style="${st({ position: 'absolute', left: 0, right: 0, top: '56px', ...surface('menu'), padding: `${SP.s8} ${SP.s16}` })}"><p style="${H.cap};${st({ margin: `${SP.s4} 0` })}">${q && q.trim().length >= 3 ? 'Results' : 'Recent searches'}</p><ul role="presentation" style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${suggestions.map((sg, i, a) => refRow(esc(sg), '', i === a.length - 1, 90, `<span style="${st({ color: T.ink, display: 'flex', flex: 'none' })}">${q && q.trim().length >= 3 ? icon.search(14) : icon.clock(14)}</span>`, 'ask:' + sg)).join('')}</ul></div>` : ''}
    </form>
    <span class="k-top-settings" style="display:flex">${iconBtn(icon.settings(20), 'Settings', { action: 'settings:personal' })}</span>
    <button type="button" class="k-top-avatar" data-action="person:${ME}" aria-label="Your profile" style="${st({ border: 'none', background: 'none', padding: 0, cursor: 'pointer', display: 'flex' })}">${avatar(ME, 40)}</button>
    ${mobileNav({ q, searchOpen, menuOpen })}
    ${drawer}
  </header>`;
}

// ---------- map pane ----------
// Two controls: a 2D / 3D toggle (icon only) and a person switch, "Center on me" (icon only).
// Zoom in, zoom out and fit sit in the corner. Home gives the map 75% of the width.
// Map pane. Home: 2D whole company or 3D, with play/pause for the 3D spin. Answer pages: two views of the answer's subject,
// a vertical org chart of their team and a circle chart centred on them. The subject is primary; "You" is secondary.
export function mapPane({ dim = '3d', view = 'person', subject = '', play = true, highlight = [], hover = '', wide = false, zoom = 1, size = 'normal', legendOpen = false } = {}) {
  // Minimized: a slim rail with one button to bring the map back; the panel takes the full width.
  if (size === 'min') return `<aside aria-label="Kithmap, hidden" class="k-map k-map-min" style="${st({ width: '64px', minWidth: '64px', flex: 'none', borderRight: '1px solid ' + T.hair, background: T.canvas, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: `${G.map} 0`, boxSizing: 'border-box' })}">${iconBtn(icon.expand(18), 'Show the map', { action: 'mapsize:normal' })}</aside>`;
  const toggles = wide
    ? `${segmented([{ key: '3d', icon: icon.cube(18), label: '3D map of the company' }, { key: '2d', icon: icon.orbit(18), label: 'Circle chart around you' }], dim, { action: 'dim', aria: 'Map view', iconOnly: true })}${toggleButton({ on: false, label: dim === '3d' ? (play ? 'Pause the spin' : 'Play the spin') : 'Spin is only in 3D', action: dim === '3d' ? 'play' : '', icon: play && dim === '3d' ? icon.pause(18) : icon.play(18), disabled: dim !== '3d' })}`
    : segmented([{ key: 'person', icon: icon.orbit(18), label: 'Circle chart around ' + (PEOPLE[subject] ? PEOPLE[subject].name.split(' ')[0] : 'you') }, { key: 'org', icon: icon.orgv(18), label: 'Team org chart' }], view, { action: 'view', aria: 'Map view', iconOnly: true });
  const sizeBtns = `${wide && dim === '3d' ? iconBtn(icon.refresh(18), 'Reset the view', { action: 'map-reset' }) : ''}${size === 'max' ? iconBtn(icon.collapse(18), 'Restore the map size (Esc)', { action: 'mapsize:normal' }) : iconBtn(icon.expand(18), 'Expand the map to full width', { action: 'mapsize:max' })}${size === 'max' ? '' : iconBtn(icon.chevL(18), 'Hide the map', { action: 'mapsize:min' })}`;
  const tools = `<div class="k-maptools" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, flexWrap: 'wrap' })}">${toggles}<span style="${st({ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: G.inline })}">${zoomControl()}${sizeBtns}</span></div>`;
  const body = mapVisual({ dim, view, subject, highlight, hover, wide });
  const status = wide ? (dim === '3d' ? '' : 'You in the middle, then your team, the teams you work with, and outside teams. Hover a dot or a name for details') : '';
  return `<aside aria-label="Kithmap" class="k-map ${wide ? 'k-map-home' : 'k-map-answer'}${size === 'max' ? ' k-map-max' : ''}" style="${st({ width: size === 'max' ? '100%' : wide ? '75%' : '25%', minWidth: '300px', flex: 'none', borderRight: '1px solid ' + T.hair, background: T.canvas, display: 'flex', flexDirection: 'column', gap: G.inner, padding: G.map, boxSizing: 'border-box' })}">
    ${tools}
    <div style="${st({ flex: 1, minHeight: wide ? '560px' : '520px', position: 'relative', overflow: 'hidden', borderRadius: '20px' })}">
      <div data-map data-zoom="${zoom}" tabindex="0" role="group" aria-roledescription="map" aria-label="${wide && dim === '3d' ? '3D map of Aster. Left and right arrows turn it, Home resets the view, Tab moves between departments, Enter brings one to the front.' : 'Map. Plus and minus zoom; the people are listed in the org chart for screen readers.'}" style="${st({ position: 'absolute', inset: 0, overflowX: 'hidden', overflowY: wide || zoom > 1 ? 'hidden' : 'auto' })}"><div data-zoom-inner style="${st(wide ? { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' } : { minHeight: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' })}">${size === 'max' && !wide ? `<div style="${st({ width: '100%', maxWidth: view === 'org' ? '560px' : '820px', margin: '0 auto' })}">${body}</div>` : body}</div></div>
      ${wide ? legend(1.45, legendOpen) : ''}
    </div>
    ${status ? `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, margin: 0 })}">${status}</p>` : ''}
    <div class="k-sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${orgChart(highlight)}</div>
  </aside>`;
}
// The SVG fills the box and keeps its shape, so nothing is cut off at the top or bottom. On home the legend sits at the bottom
// and the data is centred in the box on its own.
const SVG_FIT = (wide) => wide ? 'display:block;width:100%;height:calc(100% - 112px);flex:none' : 'display:block;width:100%;height:auto;flex:none';
export function mapVisual({ dim = '3d', view = 'person', subject = '', highlight = [], hover = '', wide = false, rot, t = 0 } = {}) {
  if (wide) { const size = 900, fs = 1.45; return dim === '3d' ? map3d(highlight, rot, size, { center: false, fs, hover, t }) : radial(highlight, hover, size, fs, ME); }
  const subj = PEOPLE[subject] ? subject : (highlight.find((k) => PEOPLE[k]) || ME);
  return view === 'person' ? radial(highlight, hover, 320, 1, subj) : orgTree(subj, hover);
}
// Vertical org chart: the subject's department and team on top, the lead first, then the subject, then you, then everyone else.
export function orgTree(subject, hover = '') {
  const t = TEAMS[PEOPLE[subject].team]; const d = DEPTS[t.dept];
  const ids = Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === t.id).sort((a, b) => { const rank = (k) => (k === t.lead ? 0 : k === subject ? 1 : k === ME ? 2 : 3); return rank(a) - rank(b) || PEOPLE[a].name.localeCompare(PEOPLE[b].name); });
  const W = 320, top = 84, rowH = 68, H = top + ids.length * rowH + 8; const sx = 36;
  const font = 'Plus Jakarta Sans, DM Sans, sans-serif';
  const cut = (x, n) => (x.length > n ? x.slice(0, n - 1) + '…' : x);
  const pos = {};
  const rows = ids.map((id, i) => {
    const p = PEOPLE[id]; const y = top + i * rowH + rowH / 2; const x = sx + 32; pos[id] = [x, y];
    const isS = id === subject, isMe = id === ME, lead = id === t.lead;
    // Every row: a 10px node; the selected one gets a solid ink ring. A 12px gap (G.inner) sits between the node and the card,
    // and every row's text starts at the same edge as the card's padding.
    const r = 10, ringR = r + 5, gap = 12, cardX = x + ringR + gap, tx = cardX + 12;
    const ring = isS ? `<circle cx="${x}" cy="${y}" r="${ringR}" fill="none" stroke="${T.ink}" stroke-width="2"/>` : isMe ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="${T.ink}" stroke-width="1.5" stroke-dasharray="3 3"/>` : '';
    const name = (isMe ? 'You · ' : '') + p.name; const nm = cut(name, 26);
    const card = isS ? `<rect x="${cardX}" y="${y - 28}" width="${W - cardX - 4}" height="56" rx="12" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.5"/>` : '';
    return `<path d="M${sx} ${y} H${x - r}" stroke="${T.hair2}" stroke-width="1.5" fill="none"/>${card}<g data-action="person:${id}" class="k-node k-org-row" role="button" tabindex="0" aria-label="${esc(p.name)}, ${p.online ? 'online' : 'offline'}, ${esc(p.role)}, ${esc(p.city || '')} ${localTime(id)} ${p.tz}${isS ? ', in this answer' : ''}${isMe ? ', you' : ''}" style="cursor:pointer">${ring}<circle cx="${x}" cy="${y}" r="${r}" fill="${t.hue}" stroke="${T.surface}" stroke-width="2"/><rect x="${x - ringR}" y="${y - 28}" width="${W - x + ringR - 4}" height="56" fill="transparent"/><text x="${tx}" y="${y - 9}" font-family="DM Sans, sans-serif" font-size="13" font-weight="${isS || isMe ? 500 : 400}" fill="${isS || isMe ? T.ink : T.muted}">${esc(nm)}<tspan dx="2" dy="-5" font-size="12" fill="${p.online ? T.mintMuted : T.offline}" aria-hidden="true">●</tspan></text><text x="${tx}" y="${y + 7}" font-family="${font}" font-size="11" fill="${T.dim}">${esc(cut((lead ? 'Lead · ' : '') + p.role, 33))}</text><text x="${tx}" y="${y + 21}" font-family="${font}" font-size="11" fill="${T.dim}">${esc(cut((p.city || '') + ' · ' + localTime(id) + ' · ' + p.tz, 38))}</text></g>`;
  }).join('');
  const head = `<text x="${sx - 12}" y="18" font-family="${font}" font-size="11" fill="${T.dim}">${esc(d ? d.name : 'Aster')}</text><rect x="${sx - 16}" y="28" width="${Math.min(W - sx, t.name.length * 8.4 + 52)}" height="36" rx="18" fill="${T.surface}" stroke="${T.hair}"/><circle cx="${sx + 2}" cy="46" r="6" fill="${t.hue}"/><text x="${sx + 16}" y="51" font-family="DM Sans, sans-serif" font-size="14" font-weight="500" fill="${T.ink}">${esc(t.name)}</text>`;
  const spine = `<path d="M${sx} 64 V${top + (ids.length - 1) * rowH + rowH / 2}" stroke="${T.hair2}" stroke-width="1.5" fill="none"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(t.name)} org chart: ${ids.length} people, ${esc(PEOPLE[subject].name)} highlighted" style="${SVG_FIT(false)}">${head}${spine}${rows}</svg>`;
}

function orgChart(hl) {
  return `<ul role="tree" aria-label="Aster org chart">${Object.values(DEPTS).map((d) => `<li role="treeitem">${esc(d.name)} (${d.size})<ul role="group">${Object.values(TEAMS).filter((t) => t.dept === d.id && !t.synthetic).map((t) => `<li role="treeitem"><button type="button" data-action="team:${t.id}">${esc(t.name)}, lead ${esc(PEOPLE[t.lead] ? PEOPLE[t.lead].name : '')}, ${t.size} people</button></li>`).join('')}</ul></li>`).join('')}</ul>`;
}
const nodeLabel = (x, y, text, S, fs, below) => { const fz = 11 * fs; const w = text.length * fz * 0.6 + 16; const h = 20 * fs; const lx = Math.min(Math.max(x - w / 2, 2), S - w - 2); let ly = below ? y + 10 * fs : y - h - 10 * fs; if (ly + h > S) ly = y - h - 10 * fs; if (ly < 0) ly = y + 10 * fs; return `<g aria-hidden="true"><rect x="${lx + 2}" y="${ly + 2}" width="${w}" height="${h}" rx="6" fill="${T.mint}"/><rect x="${lx}" y="${ly}" width="${w}" height="${h}" rx="6" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.5"/><text x="${lx + w / 2}" y="${ly + h * 0.7}" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="${fz}" font-weight="500" fill="${T.ink}">${esc(text)}</text></g>`; };
// Labels sit on the outside of the node: left nodes label to the left, right nodes to the right, so names don't collide.
const sideLabel = (x, y, text, S, fs, c, r, hit = '') => { const fz = 11 * fs; const w = text.length * fz * 0.6 + 16; const h = 20 * fs; const dx = x - c; let lx, ly = y - h / 2; const stack = () => { lx = x - w / 2; ly = y < c ? y - r - h - 6 : y + r + 6; }; if (Math.abs(dx) < 24 * fs) stack(); else { lx = dx < 0 ? x - r - 6 - w : x + r + 6; if (lx < 2 || lx + w > S - 2) stack(); } lx = Math.min(Math.max(lx, 2), S - w - 2); return `<g aria-hidden="true" ${hit ? `data-hover="${hit}" data-action="${hit.startsWith('t:') ? 'team:' + hit.slice(2) : 'person:' + hit}" style="cursor:pointer"` : ''}><rect x="${lx + 2}" y="${ly + 2}" width="${w}" height="${h}" rx="6" fill="${T.mint}"/><rect x="${lx}" y="${ly}" width="${w}" height="${h}" rx="6" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.5"/><text x="${lx + w / 2}" y="${ly + h * 0.7}" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="${fz}" font-weight="500" fill="${T.ink}">${esc(text)}</text></g>`; };
// Hover card: surface, hairline, 12px radius, menu shadow. Name with the presence dot, role, then time zone and local time.
// Hover card: presence dot on the left of the name (no Online / Offline words), role, then city · time · time zone.
// Team nodes ("t:<team id>") get the same card: swatch, team name, size and lead, then city · time · time zone.
const tooltip = (x, y, id, S, fs) => {
  const team = id.startsWith('t:') ? TEAMS[id.slice(2)] : null; const p = team ? PEOPLE[team.lead] : PEOPLE[id]; if (!p) return '';
  const w = 220 * fs, h = 76 * fs; const lx = Math.min(Math.max(x - w / 2, 4), S - w - 4); const ly = y < S / 2 ? y + 16 : y - h - 16;
  const name = team ? team.name : p.name; const nm = name.length > 26 ? name.slice(0, 25) + '…' : name;
  const sub = team ? `${team.size} people · Lead: ${p.name}` : p.role; const subT = sub.length > 34 ? sub.slice(0, 33) + '…' : sub;
  const mark = team ? `<rect x="${lx + 12}" y="${ly + 12 * fs}" width="${10 * fs}" height="${10 * fs}" rx="${3 * fs}" fill="${team.hue}"/>` : '';
  // Online dot: right after the name, raised to its top corner.
  const dot = team ? '' : `<tspan dx="${2 * fs}" dy="${-5 * fs}" font-size="${12 * fs}" fill="${p.online ? T.online : T.offline}">●</tspan>`;
  return `<g aria-hidden="true" class="k-hovercard" pointer-events="none"><rect x="${lx}" y="${ly + 4}" width="${w}" height="${h}" rx="12" fill="rgba(17,17,17,0.08)"/><rect x="${lx}" y="${ly}" width="${w}" height="${h}" rx="12" fill="${T.surface}" stroke="${T.hair}"/>${mark}<text x="${lx + 12 + (team ? 16 * fs : 0)}" y="${ly + 22 * fs}" font-family="DM Sans, sans-serif" font-size="${13 * fs}" font-weight="500" fill="${T.ink}">${esc(nm)}${dot}</text><text x="${lx + 12}" y="${ly + 42 * fs}" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${12 * fs}" fill="${T.muted}">${esc(subT)}</text><text x="${lx + 12}" y="${ly + 61 * fs}" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${11 * fs}" fill="${T.dim}">${esc((team ? team.city : p.city) || p.city || '')} · ${localTime(p.id)} · ${p.tz}</text></g>`;
};
// 2D, centered on you: your team, people you work with, then leads across the company.
// Teams someone works with. Close: teams in their department, or on the same projects. Outside: other departments' teams
// they work with through people around them. Both exclude their own team.
export function workTeams(id) {
  const t = PEOPLE[id].team, d = TEAMS[t].dept;
  const viaProjects = new Set(); Object.values(PROJECTS).forEach((P) => { if (P.teams.includes(t)) P.teams.forEach((x) => viaProjects.add(x)); });
  const viaPeople = new Set((AROUND[id] || []).map(([p]) => PEOPLE[p].team));
  const all = [...new Set([...viaProjects, ...viaPeople])].filter((x) => x !== t && TEAMS[x]);
  const close = all.filter((x) => TEAMS[x].dept === d || viaProjects.has(x));
  return { close: close.slice(0, 10), outside: all.filter((x) => !close.includes(x)).slice(0, 14) };
}
// Circle chart: a person in the middle; their teammates on the inner ring (titled with the team name); the teams they work
// with on the middle ring; outside teams on the outer ring. Team rings show one dot per team, not people.
export function radial(hl = [], hover = '', S = 320, fs = 1, me = ME) {
  const c = S / 2, f = S / 320; const mine = me === ME; const fn = PEOPLE[me].name.split(' ')[0]; const myTeam = TEAMS[PEOPLE[me].team];
  const ring1 = Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === myTeam.id && k !== me).slice(0, 14);
  const wt = workTeams(me);
  // You always appear on someone else's chart: as a person if you share their team, otherwise through your team's dot.
  const youTeam = PEOPLE[ME].team; const youIn = ring1.includes(ME);
  if (!mine && !youIn && youTeam !== myTeam.id && !wt.close.includes(youTeam) && !wt.outside.includes(youTeam)) (TEAMS[youTeam].dept === myTeam.dept ? wt.close : wt.outside).push(youTeam);
  const ring2 = wt.close.map((t) => 't:' + t), ring3 = wt.outside.map((t) => 't:' + t);
  const pos = {}; [[ring1, 58], [ring2, 104], [ring3, 146]].forEach(([ring, r], ri) => ring.forEach((id, i) => { const a = ((i + 0.5) / ring.length) * Math.PI * 2 - Math.PI / 2 + ri * 0.35; pos[id] = [c + r * f * Math.cos(a), c + r * f * Math.sin(a)]; }));
  pos[me] = [c, c];
  const k = Math.max(1, f * 0.8);
  const youMark = (id) => (!mine && (id === ME || id === 't:' + youTeam) && !(id === 't:' + youTeam && youIn));
  const person = (id) => { const [x, y] = pos[id]; const p = PEOPLE[id]; const on = hl.includes(id) || id === me; const r = (id === me ? 18 : 9) * k; const hue = TEAMS[p.team].hue; const quiet = !mine && id !== me && id !== ME; return `<g data-action="person:${id}" data-hover="${id}" class="k-node" role="button" tabindex="0" aria-label="${esc(p.name)}, ${esc(p.role)}" style="cursor:pointer;opacity:${quiet ? 0.6 : 1}"><circle cx="${x}" cy="${y}" r="${r}" fill="${hue}" stroke="${on ? T.ink : hue}" stroke-width="${on ? 2.5 : 2}"/>${id === me ? `<text x="${x}" y="${y + 4 * fs}" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="${11 * fs}" font-weight="500" fill="${T.onData}">${mine ? 'You' : esc(p.name.split(' ').map((w) => w[0]).join('').slice(0, 2))}</text>` : ''}${youMark(id) ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="${T.ink}" stroke-width="1.5" stroke-dasharray="3 3"/>` : ''}</g>`; };
  const teamDot = (id, outer) => { const [x, y] = pos[id]; const t = TEAMS[id.slice(2)]; const r = (outer ? 10 : 13) * k; return `<g data-action="team:${t.id}" data-hover="${id}" class="k-node" role="button" tabindex="0" aria-label="${esc(t.name)}, ${t.size} people" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="${r}" fill="${t.hue}" stroke="${T.surface}" stroke-width="2"/><circle cx="${x}" cy="${y}" r="${r * 0.38}" fill="${T.surface}" opacity="0.7"/>${youMark(id) ? `<circle cx="${x}" cy="${y}" r="${r + 4}" fill="none" stroke="${T.ink}" stroke-width="1.5" stroke-dasharray="3 3"/>` : ''}</g>`; };
  const nameOf = (id) => id.startsWith('t:') ? (youMark(id) ? (fs > 1 ? 'You · ' + TEAMS[id.slice(2)].name : 'You') : TEAMS[id.slice(2)].name) : (id === ME && !mine ? 'You' : PEOPLE[id].name);
  const short = (t) => (t.length > 24 ? t.slice(0, 23) + '…' : t);
  // Home (wide): label the team rings. Answer map: label only the subject and you, so the distance between you reads at a glance.
  const labelIds = (fs > 1 ? [...ring2, ...ring3] : [...(mine ? [] : [me]), ...(youIn ? [ME] : []), ...[...ring2, ...ring3].filter(youMark)]).filter((id) => pos[id]);
  const lines = !mine ? [youIn ? ME : 't:' + youTeam].filter((id) => pos[id]).map((id) => `<path d="M${c} ${c} L${pos[id][0]} ${pos[id][1]}" stroke="${T.ink}" stroke-width="1.5" stroke-dasharray="4 4" fill="none"/>`).join('') : '';
  const ringLabel = (r, t) => `<rect x="${c - t.length * 3.4 * fs - 8}" y="${c - r * f - 28 * fs}" width="${t.length * 6.8 * fs + 16}" height="${18 * fs}" rx="${9 * fs}" fill="${T.canvas}"/><text x="${c}" y="${c - r * f - 15 * fs}" text-anchor="middle" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${11 * fs}" fill="${T.dim}">${esc(t)}</text>`;
  const rad = (id) => (id === me ? 18 : id.startsWith('t:') ? (ring3.includes(id) ? 10 : 13) : 9) * k;
  return `<svg viewBox="-16 -36 ${S + 32} ${S + 60}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(PEOPLE[me].name)}: ${esc(myTeam.name)} in the inner ring, ${ring2.length} teams ${mine ? 'you work' : 'they work'} with in the middle ring, ${ring3.length} outside teams in the outer ring" style="${SVG_FIT(fs > 1)}">
    ${[58, 104, 146].map((r, i) => `<circle cx="${c}" cy="${c}" r="${r * f}" fill="none" stroke="${T.hair2}" stroke-width="1" ${i ? 'stroke-dasharray="2 4"' : ''}/>`).join('')}
    ${lines}${ring3.map((id) => teamDot(id, true)).join('')}${ring2.map((id) => teamDot(id, false)).join('')}${[...ring1, me].map(person).join('')}${ringLabel(58, short(myTeam.name))}${ringLabel(104, mine ? 'Teams you work with' : 'Teams ' + fn + ' works with')}${ringLabel(146, 'Outside teams')}${labelIds.map((id) => sideLabel(pos[id][0], pos[id][1], short(nameOf(id)), S, fs, c, rad(id), id)).join('')}${hover && pos[hover] ? tooltip(pos[hover][0], pos[hover][1], hover, S, fs) : ''}
  </svg>`;
}
// Colour key: hidden behind a ··· button in the map's bottom-left corner; it opens as a menu-surface popover above it.
const legend = (fs, open = false) => `<div class="k-legend-wrap" style="${st({ position: 'absolute', left: SP.s8, bottom: SP.s8, zIndex: 2 })}">${open ? `<div class="k-legend" role="dialog" aria-label="Colour key" style="${st({ position: 'absolute', left: 0, bottom: '44px', ...surface('menu'), padding: SP.s12, display: 'grid', gridTemplateColumns: 'repeat(2, max-content)', gap: `${G.inline} ${SP.s20}` })}">${Object.values(DEPTS).map((d) => `<span style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, whiteSpace: 'nowrap' })};${H.b2}">${swatch(d.hue, 10, 3)}${esc(d.name)}</span>`).join('')}</div>` : ''}${iconBtn(icon.more(18), open ? 'Hide the colour key' : 'Show the colour key', { action: 'legend' })}</div>`;
// 2D, whole company: one circle per department sized by headcount, a dot per person.
export function orgBubbles(hl = [], hover = '', S = 320, fs = 1) {
  const depts = Object.values(DEPTS).sort((a, b) => b.size - a.size);
  const total = depts.reduce((n, d) => n + d.size, 0);
  const cols = 4, cw = S / cols, rh = cw + 44 * fs; const maxSize = Math.max(...depts.map((d) => d.size));
  const out = []; const pos = {};
  depts.forEach((d, i) => {
    const cx = cw * (i % cols) + cw / 2, cy = 24 * fs + rh * Math.floor(i / cols) + rh / 2;
    const r = Math.max(cw * 0.2, Math.sqrt(d.size / maxSize) * (cw / 2 - 8));
    const people = Object.keys(PEOPLE).filter((k) => PEOPLE[k].dept === d.id);
    people.forEach((id, j) => { const a = j * 2.399963; const rr = (r - 6) * Math.sqrt((j + 0.5) / people.length); pos[id] = [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; });
    const on = people.some((id) => hl.includes(id));
    out.push(`<g data-action="dept:${d.id}" style="cursor:pointer;opacity:${hl.length && !on ? 0.35 : 1}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${d.hue}" fill-opacity="0.16" stroke="${d.hue}" stroke-width="1.5"/>${people.map((id) => { const p = PEOPLE[id]; const [x, y] = pos[id]; const hot = hl.includes(id) || id === ME; return `<circle data-action="person:${id}" data-hover="${id}" cx="${x}" cy="${y}" r="${(hot ? 4.5 : 2.4) * Math.max(1, fs * 0.9)}" fill="${d.hue}" stroke="${hot ? T.ink : d.hue}" stroke-width="${hot ? 1.8 : 1}" class="k-dot"/>`; }).join('')}<text x="${cx}" y="${cy + r + 16 * fs}" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="${12 * fs}" font-weight="500" fill="${T.ink}">${esc(d.name)}</text><text x="${cx}" y="${cy + r + 30 * fs}" text-anchor="middle" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${11 * fs}" fill="${T.dim}">${d.size} people</text></g>`);
  });
  const labels = [...new Set([...hl, ME])].filter((id) => pos[id]).map((id) => nodeLabel(pos[id][0], pos[id][1], id === ME ? 'You' : PEOPLE[id].name, S, fs, false)).join('');
  return `<svg viewBox="0 0 ${S} ${24 * fs + rh * 2 + 8}" width="100%" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Aster by department: one circle per department sized by headcount, one dot per person" style="${SVG_FIT(fs > 1)}">${out.join('')}${labels}${hover && pos[hover] ? tooltip(pos[hover][0], pos[hover][1], hover, S, fs) : ''}</svg>`;
}
// 3D: department clusters on a ring, projected. Centered on you: your department faces front.
// 3D map: departments on a slowly turning globe. Each department is a halo sized by headcount, with a dashed ring that
// turns; its people are dots inside. Dashed arcs flow between departments that share projects (thicker = more projects).
// Hover a department to light up its arcs and dim the rest; click it to turn it to the front. Depth fades what's behind.
const SHARED = (() => { const m = {}; Object.values(PROJECTS).forEach((p) => { const ds = [...new Set((p.teams || []).map((t) => TEAMS[t] && TEAMS[t].dept).filter(Boolean))]; ds.forEach((a, i) => ds.slice(i + 1).forEach((b) => { const k = [a, b].sort().join('|'); m[k] = (m[k] || 0) + 1; })); }); return m; })();
export function map3d(hl = [], rot, S = 320, { center = false, fs = 1, hover = '', t = 0 } = {}) {
  const c = S / 2, f = S / 320; const depts = Object.values(DEPTS);
  const myDept = PEOPLE[ME].dept; const mi = depts.findIndex((d) => d.id === myDept);
  if (rot === undefined) rot = center ? Math.PI / 2 - (mi / depts.length) * Math.PI * 2 : 0.6;
  const hd = hover.startsWith('d:') ? hover.slice(2) : '';
  const pts = []; const centers = {}; const size = {}; const labels = [];
  depts.forEach((d, di) => {
    const theta = (di / depts.length) * Math.PI * 2; const phi = di % 2 ? 0.45 : -0.3;
    const tx = Math.cos(theta) * Math.cos(phi), ty = Math.sin(phi), tz = Math.sin(theta) * Math.cos(phi);
    const members = Object.keys(PEOPLE).filter((k) => PEOPLE[k].dept === d.id); size[d.id] = members.length;
    const hr = 0.17 + 0.06 * Math.sqrt(members.length / 40);
    centers[d.id] = { x: tx, y: ty, z: tz, r: hr };
    pts.push({ kind: 'dept', d, x: tx, y: ty, z: tz, r: hr });
    const show = members.filter((k) => hl.includes(k) || k === ME || PEOPLE[k].level !== 'individual').concat(members.filter((k) => PEOPLE[k].level === 'individual' && !hl.includes(k) && k !== ME).slice(0, 14));
    show.forEach((m, j) => { const a = j * 2.399963 + t * 0.05; const rr = hr * 0.74 * Math.sqrt((j + 0.5) / show.length); pts.push({ kind: 'p', id: m, d, x: tx + rr * Math.cos(a), y: ty + rr * Math.sin(a), z: tz + 0.08 * Math.sin(a + 1) }); });
  });
  const proj = (p) => { const x = p.x * Math.cos(rot) - p.z * Math.sin(rot); const z = p.x * Math.sin(rot) + p.z * Math.cos(rot); const s = 1 / (1.9 - z * 0.6); return { X: c + x * 172 * f * s * 1.4, Y: c + p.y * 172 * f * s * 1.4, z, s }; };
  const drawn = pts.map((p) => ({ ...p, ...proj(p) })).sort((a, b) => a.z - b.z);
  const depthOf = (z) => Math.max(0, Math.min(1, (z + 1) / 2));
  const dim = (id) => (hd ? id !== hd : false);
  // Floor: two orbit rings and faint spokes out to each department, like an embedding projector's axes.
  const floor = `<ellipse cx="${c}" cy="${c + 6}" rx="${172 * f}" ry="${50 * f}" fill="none" stroke="${T.hair2}" stroke-dasharray="2 4"/><ellipse cx="${c}" cy="${c + 6}" rx="${110 * f}" ry="${32 * f}" fill="none" stroke="${T.hair}" stroke-dasharray="1 5"/>` +
    depts.map((d) => { const q = proj(centers[d.id]); return `<line x1="${c}" y1="${c + 6}" x2="${q.X}" y2="${q.Y}" stroke="${T.hair}" stroke-width="1" stroke-opacity="${0.25 + 0.5 * depthOf(q.z)}"/>`; }).join('');
  // Shared-project arcs: bowed above the line between two departments; the dashes flow slowly while the map plays.
  const arcs = Object.entries(SHARED).map(([k, n]) => { const [a, b] = k.split('|'); if (!centers[a] || !centers[b]) return ''; const A = proj(centers[a]), B = proj(centers[b]); const mx = (A.X + B.X) / 2, my = (A.Y + B.Y) / 2 - Math.hypot(B.X - A.X, B.Y - A.Y) * 0.28; const on = hd && (a === hd || b === hd); const op = hd ? (on ? 0.95 : 0.06) : 0.22 + 0.5 * depthOf((A.z + B.z) / 2); const da = DEPTS[a]; return `<path d="M${A.X} ${A.Y} Q${mx} ${my} ${B.X} ${B.Y}" fill="none" stroke="${on ? T.ink : da.hue}" stroke-width="${(on ? 1.6 : 1) + Math.min(3, n * 0.6)}" stroke-linecap="round" stroke-dasharray="${3 * f} ${6 * f}" stroke-dashoffset="${-t * 14}" opacity="${op}"/>`; }).join('');
  const body = drawn.map((p) => {
    const depth = depthOf(p.z); const faded = dim(p.d.id);
    let op = hl.length ? (p.kind === 'p' && hl.includes(p.id) ? 1 : 0.15 + 0.2 * depth) : 0.18 + 0.82 * Math.pow(depth, 1.4);
    if (faded) op *= 0.25;
    if (p.kind === 'dept') {
      const R = (p.r / 0.26) * 46 * f * p.s; const hv = hd === p.d.id; const gid = 'g' + p.d.id.replace(/[^a-z0-9]/gi, '');
      const wth = Object.entries(SHARED).filter(([k]) => k.split('|').includes(p.d.id)).map(([k]) => DEPTS[k.split('|').find((z) => z !== p.d.id)].name);
      labels.push({ x: p.X, y: p.Y - R * 1.14 - 6 * f, z: p.z, t: p.d.name, fz: Math.max(10, 13 * fs * p.s * 1.4), show: depth > 0.45 || hv, hv });
      return `<g data-hover="d:${p.d.id}" data-action="focus-dept:${p.d.id}" tabindex="0" role="button" aria-label="${esc(p.d.name)}: ${size[p.d.id]} people. ${wth.length ? 'Shares projects with ' + esc(wth.join(', ')) + '.' : 'No shared projects.'} Press Enter to bring it to the front." class="k-dept" style="opacity:${hl.length ? Math.max(0.25, op) : op};cursor:pointer"><defs><radialGradient id="${gid}"><stop offset="0" stop-color="${p.d.hue}" stop-opacity="0.42"/><stop offset="0.7" stop-color="${p.d.hue}" stop-opacity="0.14"/><stop offset="1" stop-color="${p.d.hue}" stop-opacity="0"/></radialGradient></defs><circle cx="${p.X}" cy="${p.Y}" r="${R * 1.35}" fill="url(#${gid})"/><circle cx="${p.X}" cy="${p.Y}" r="${R}" fill="${p.d.hue}" fill-opacity="${hv ? 0.24 : 0.12}" stroke="${p.d.hue}" stroke-opacity="0.75" stroke-width="${hv ? 2 : 1}"/><circle cx="${p.X}" cy="${p.Y}" r="${R * 1.14}" fill="none" stroke="${hv ? T.ink : p.d.hue}" stroke-width="${hv ? 1.4 : 1}" stroke-dasharray="${1.5 * f} ${5 * f}" stroke-dashoffset="${t * 8}" stroke-linecap="round" opacity="0.8"/></g>`;
    }
    const on = hl.includes(p.id) || p.id === ME; const r = (on ? 7 : 4.6) * p.s * 1.4 * Math.max(1, fs * 0.9);
    return `<circle data-action="person:${p.id}" data-hover="${p.id}" cx="${p.X}" cy="${p.Y}" r="${r}" fill="${p.d.hue}" stroke="${on ? T.ink : p.d.hue}" stroke-width="${on ? 2.2 : 1.2}" class="k-dot" style="opacity:${op};cursor:pointer"/>`;
  }).join('');
  const me = drawn.find((p) => p.id === ME);
  // Department names: nearest first; a name that would overlap a nearer one (or the You label) is left off until it turns closer.
  const boxes = me ? [[me.X - 30 * fs, me.Y - 44 * fs, me.X + 30 * fs, me.Y - 10 * fs]] : [];
  const nameLayer = labels.filter((l) => l.show).sort((a, b) => (b.hv - a.hv) || (b.z - a.z)).map((l) => {
    const w = l.t.length * l.fz * 0.56; let x = Math.min(Math.max(l.x, w / 2 + 4), S - w / 2 - 4); const bx = [x - w / 2 - 4, l.y - l.fz, x + w / 2 + 4, l.y + 4];
    if (boxes.some((b) => bx[0] < b[2] && b[0] < bx[2] && bx[1] < b[3] && b[1] < bx[3])) return ''; boxes.push(bx);
    return `<text x="${x}" y="${l.y}" text-anchor="middle" font-family="DM Sans, sans-serif" font-size="${l.fz}" font-weight="500" fill="${T.ink}" paint-order="stroke" stroke="${T.canvas}" stroke-width="3" pointer-events="none">${esc(l.t)}</text>`;
  }).join('');
  const pulse = me ? (() => { const k = (t * 0.6) % 1; const r0 = 7 * me.s * 1.4 * Math.max(1, fs * 0.9); return `<circle cx="${me.X}" cy="${me.Y}" r="${r0 + k * 22 * f * fs}" fill="none" stroke="${T.ink}" stroke-width="1.2" opacity="${(1 - k) * 0.5}" pointer-events="none"/>`; })() : '';
  const tip = (() => { if (hd) { const q = proj(centers[hd]); return deptTip(q.X, q.Y, hd, S, fs, size[hd]); } const h = hover && drawn.find((p) => p.id === hover); return h ? tooltip(h.X, h.Y, hover, S, fs) : ''; })();
  return `<svg viewBox="0 0 ${S} ${S}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="3D map of Aster's departments${center ? ', your department in front' : ''}, with arcs between departments that share projects. The org chart list is available to screen readers." style="${SVG_FIT(fs > 1)}" data-3d>
    ${floor}${arcs}${body}${pulse}${nameLayer}${me ? nodeLabel(me.X, me.Y, 'You', S, fs, false) : ''}${tip}
  </svg>`;
}
// Department card on hover: name, people and teams, and which departments it shares projects with.
const deptTip = (x, y, id, S, fs, n) => {
  const d = DEPTS[id]; const teams = Object.values(TEAMS).filter((t) => t.dept === id).length;
  const with_ = Object.entries(SHARED).filter(([k]) => k.split('|').includes(id)).map(([k, c]) => [k.split('|').find((z) => z !== id), c]).sort((a, b) => b[1] - a[1]);
  const l3 = with_.length ? 'Shares projects with ' + with_.slice(0, 2).map(([z]) => DEPTS[z].name).join(', ') + (with_.length > 2 ? ` +${with_.length - 2}` : '') : 'No shared projects';
  const fz = (n) => n * fs; const w = Math.max(220, Math.min(320, l3.length * 6.2 + 24)) * fs, h = 76 * fs;
  const lx = Math.min(Math.max(x - w / 2, 4), S - w - 4); const ly = y < S / 2 ? y + 40 * fs : y - h - 40 * fs;
  return `<g aria-hidden="true" class="k-hovercard" pointer-events="none"><rect x="${lx}" y="${ly + 4}" width="${w}" height="${h}" rx="12" fill="rgba(17,17,17,0.08)"/><rect x="${lx}" y="${ly}" width="${w}" height="${h}" rx="12" fill="${T.surface}" stroke="${T.hair}"/><rect x="${lx + 12}" y="${ly + fz(12)}" width="${fz(10)}" height="${fz(10)}" rx="${fz(3)}" fill="${d.hue}"/><text x="${lx + 12 + fz(16)}" y="${ly + fz(22)}" font-family="DM Sans, sans-serif" font-size="${fz(13)}" font-weight="500" fill="${T.ink}">${esc(d.name)}</text><text x="${lx + 12}" y="${ly + fz(42)}" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${fz(12)}" fill="${T.muted}">${n} people · ${teams} teams</text><text x="${lx + 12}" y="${ly + fz(61)}" font-family="Plus Jakarta Sans, DM Sans, sans-serif" font-size="${fz(11)}" fill="${T.dim}">${esc(l3)}</text></g>`;
};
export function panelBar({ back = true, title = '' } = {}) {
  return `<div style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 5, background: T.canvas, padding: `${SP.s12} 0` })}">${back ? iconBtn(icon.back(20), 'Back', { action: 'back', plain: true }) : '<span></span>'}${title ? `<span style="${H.cap}">${esc(title)}</span>` : ''}${iconBtn(icon.close(20), 'Close panel', { action: 'home', plain: true })}</div>`;
}
const buildDisclaimer = () => `<p style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, margin: `${SP.s24} 0 ${SP.s32}` })}">AI interprets information. Double-check to be sure.</p>`;
export let disclaimer = buildDisclaimer();

// Pagination: dots between previous and next. Variants by page count:
// 1 page: arrows disabled, one dot. 2 to 5 pages: one dot per page, current is a wide ink pill. 6+ pages: "3 of 12" text.
export const PAGES = {};
export const pagerArrow = (dir, { key = '', page = 1, total = 1, label = 'pages' } = {}) => pagerArrows({ key, page, total, label, only: dir });
export const pagerArrows = ({ key = '', page = 1, total = 1, label = 'pages', only = '' } = {}) => {
  const b = (dir, dis, aria) => `<button type="button" ${dis ? 'disabled aria-disabled="true"' : `data-action="page:${key}:${dir === 'prev' ? page - 1 : page + 1}"`} aria-label="${esc(aria)}" class="k-icon" style="${st({ width: '28px', height: '28px', borderRadius: '999px', border: '1px solid ' + T.hair, background: dis ? T.sunken : T.surface, color: dis ? T.dim : T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: dis ? 'not-allowed' : 'pointer', padding: 0 })}">${dir === 'prev' ? icon.chevL(16) : icon.chevR(16)}</button>`;
  if (only === 'prev') return b('prev', page <= 1, 'Previous ' + label);
  if (only === 'next') return b('next', page >= total, 'Next ' + label);
  return `<span role="group" aria-label="${esc(label)}" style="${st({ display: 'inline-flex', gap: G.group })}">${b('prev', page <= 1, 'Previous ' + label)}${b('next', page >= total, 'Next ' + label)}</span>`;
};
export const pagerDots = ({ key = '', page = 1, total = 1, always = false } = {}) => total <= 1 && !always ? '' : total > 5
  ? `<p style="${st({ fontFamily: T.mono, fontSize: '12px', color: T.muted, textAlign: 'center', margin: `${SP.s12} 0 0` })}">${page} of ${total}</p>`
  : `<div style="${st({ display: 'flex', justifyContent: 'center', gap: G.inline, marginTop: G.inner })}">${Array.from({ length: total }, (_, i) => { const on = i + 1 === page; return `<button type="button" ${on ? '' : `data-action="page:${key}:${i + 1}"`} aria-label="Page ${i + 1} of ${total}" aria-current="${on ? 'page' : 'false'}" style="${st({ width: on ? '18px' : '6px', height: '6px', borderRadius: '999px', border: 'none', padding: 0, background: on ? T.ink : T.hair2, cursor: on ? 'default' : 'pointer' })}"></button>`; }).join('')}</div>`;
// Pagination: arrows sit in the card header on the right; dots sit under the carousel (only when there's more than one page).
export const pagination = (o = {}) => `<div style="${st({ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' })}">${pagerArrows(o)}${pagerDots(o)}</div>`;
// Carousel: one page of items at a time. Two arrow placements: in the card header (arrows), or either side of the row (prev, next; Around). Arrows always sit in the header (disabled at the ends, both disabled on one page); dots always sit below.
export const carousel = (key, items, per, label) => { const total = Math.max(1, Math.ceil(items.length / per)); const page = Math.min(PAGES[key] || 1, total); return { page, total, shown: items.slice((page - 1) * per, page * per), arrows: pagerArrows({ key, page, total, label }), prev: pagerArrow('prev', { key, page, total, label }), next: pagerArrow('next', { key, page, total, label }), dots: pagerDots({ key, page, total, always: true }) }; };

// ---------- text inputs ----------
// Search field: the question bar. size lg (48px, desktop top bar) or md (44px, mobile nav).
// Ink 1.5px border; focus adds a 2px mint ring. The submit is an "Ask" pill (lg) or an arrow circle (md).
export const searchField = ({ id = 'k-ask', value = '', placeholder = 'Ask a question', size = 'lg', focus = false, label = 'Ask a question', submitLabel = 'Ask' } = {}) => {
  const h = size === 'lg' ? 48 : 44;
  const submit = size === 'lg' ? `<button type="submit" class="k-ask-btn k-icon" aria-label="${esc(submitLabel)}" title="${esc(submitLabel)}" style="${st({ width: (h - 8) + 'px', height: (h - 8) + 'px', borderRadius: '999px', border: 'none', background: 'none', color: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, flex: 'none' })}">${icon.search(22)}</button>`
    : `<button type="submit" aria-label="${esc(submitLabel)}" style="${st({ width: (h - 8) + 'px', height: (h - 8) + 'px', borderRadius: '999px', border: 'none', background: T.ink, color: T.onInk, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, flex: 'none' })}">${arrowRight(16)}</button>`;
  return `<label for="${id}" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${esc(label)}</label><div class="k-field k-field-search" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, height: h + 'px', padding: size === 'lg' ? `0 ${SP.s4} 0 ${SP.s20}` : `0 ${SP.s4} 0 ${SP.s16}`, borderRadius: '999px', border: '1.5px solid ' + T.ink, background: T.surface, boxSizing: 'border-box', boxShadow: focus ? '0 0 0 2px ' + T.mint : 'none' })}">${size === 'lg' ? '' : `<span style="${st({ color: T.dim, display: 'flex' })}">${icon.search(18)}</span>`}<input id="${id}" name="q" type="text" autocomplete="off" value="${esc(value)}" placeholder="${esc(placeholder)}" style="${st({ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', fontFamily: T.body, fontSize: '15px', color: T.ink })}">${submit}</div>`;
};
// LLM composer: 56px pill (48px on mobile), send circle, a one-line note underneath.
export const composerField = ({ id = 'k-llm', value = '', placeholder = 'Ask a question…', label = 'Ask', note = '', disabled = false } = {}) => `<form data-form="llm" class="k-field k-field-composer" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, height: '56px', padding: `0 ${SP.s8} 0 ${SP.s20}`, borderRadius: '999px', border: '1.5px solid ' + T.ink, background: T.surface, boxSizing: 'border-box', opacity: disabled ? 0.5 : 1 })}"><label for="${id}" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">${esc(label)}</label><input id="${id}" name="q" value="${esc(value)}" ${disabled ? 'disabled' : ''} placeholder="${esc(placeholder)}" style="${st({ flex: 1, minWidth: 0, border: 'none', outline: 'none', fontFamily: T.body, fontSize: '15px', background: 'transparent', color: T.ink })}"><button type="submit" aria-label="Send" ${disabled ? 'disabled' : ''} style="${st({ width: '40px', height: '40px', borderRadius: '50%', border: 'none', background: T.ink, color: T.onInk, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' })}">${icon.send(18)}</button></form>${note ? `<p class="k-composer-note" style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, margin: `${SP.s8} 0 0`, textAlign: 'center' })}">${note}</p>` : ''}`;

// Mobile and tablet nav bar (organism). Collapsed: logo left; search circle and menu on the right.
// Tapping the search circle expands a search field across the bar ("Ask a question"), with a close button.
export const mobileNav = ({ q = '', searchOpen = false, menuOpen = false } = {}) => {
  const circle = (ic, label, action, extra = '') => `<button type="button" data-action="${action}" aria-label="${esc(label)}" ${extra} style="${st({ width: '44px', height: '44px', borderRadius: '999px', border: '1px solid ' + T.hair, background: T.surface, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0, flex: 'none', color: T.ink })}">${ic}</button>`;
  const menuBtn = circle(I('<path d="M4 7h16M4 12h16M4 17h16"/>', 20), 'Open menu', 'menu', `class="k-menu-btn" aria-expanded="${menuOpen}"`);
  const field = `<form data-form="ask" role="search" class="k-search k-search-m" style="${st({ flex: 1, minWidth: 0 })}">${searchField({ id: 'k-ask-m', value: q, size: 'md', focus: true })}</form>`;
  return `<div class="k-mnav" style="${st({ display: 'none', alignItems: 'center', gap: G.inline, marginLeft: 'auto', flex: searchOpen ? 1 : 'none', minWidth: 0 })}">${searchOpen ? field + circle(icon.close(20), 'Close search', 'search-toggle') : circle(icon.search(20), 'Ask a question', 'search-toggle', 'aria-expanded="false"')}${menuBtn}</div>`;
};
// Footer tab bar (organism), mobile and tablet only: Home and MeLLM. Sticks to the bottom of the screen.
export const bottomNav = (page = 'home') => {
  const tab = (key, label, ic, action) => { const on = page === key; return `<button type="button" data-action="${action}" aria-current="${on ? 'page' : 'false'}" style="${st({ flex: 1, height: '56px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: G.text, border: 'none', background: 'none', cursor: 'pointer', color: on ? T.ink : T.dim, fontFamily: T.body, fontSize: '12px', fontWeight: on ? 500 : 400, position: 'relative' })}"><span style="${st({ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '56px', height: '28px', borderRadius: '999px', background: on ? T.ink : 'transparent', color: on ? T.onInk : T.dim })}">${ic}</span>${esc(label)}</button>`; };
  return `<nav aria-label="Main" class="k-footer" style="${st({ display: 'none', zIndex: 30, background: T.canvas, borderTop: '1px solid ' + T.hair, padding: `${SP.s4} ${G.bar} ${SP.s8}`, boxSizing: 'border-box' })}">${tab('home', 'Home', icon.radial(20), 'nav:home')}${tab('mellm', 'MeLLM', icon.sparkle(20), 'nav:mellm')}</nav>`;
};
export function appShell({ top, map, panel, page = 'home' }) {
  return `<div class="k-app" style="${st({ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: T.canvas, color: T.ink, fontFamily: T.body })}">${top}<div class="k-body" style="${st({ flex: 1, display: 'flex', minHeight: 0 })}">${map}<main id="k-panel" class="k-panel" style="${st({ flex: 1, minWidth: 0, padding: '0 ' + G.page, overflowY: 'auto', boxSizing: 'border-box' })}">${panel}</main></div>${bottomNav(page)}</div>`;
}

// ---------- settings ----------
export const SETTINGS_NAV = [
  ['personal', 'Personal', icon.user(18)], ['display', 'Display', icon.sun(18)], ['integrations', 'Integrations', icon.plug(18)],
  ['llm', 'My LLM', icon.sparkle(18), [['llm-general', 'General'], ['llm-documents', 'Documents'], ['llm-access', 'Access'], ['llm-integrations', 'Integrations'], ['llm-rules', 'Rules'], ['llm-appearance', 'Appearance']]],
  ['security', 'Security', icon.shield(18)], ['billing', 'Billing', icon.card(18)],
];
const radio = choicePills;
const toggle = (label, on, desc = '') => switchRow(label, on, desc);
const saveBar = (dirty = false) => `<div class="k-savebar" ${dirty ? 'data-dirty="1"' : ''} style="${st({ position: 'sticky', bottom: 0, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: G.inline, padding: `${SP.s16} 0`, background: T.canvas, borderTop: '1px solid ' + T.hair, marginTop: SP.s24 })}">${dirty ? `<span style="${st({ ...{}, fontFamily: T.body, fontSize: '12px', color: T.warningText, marginRight: 'auto' })}">Unsaved changes</span>` : ''}${btn('Cancel', { kind: 'tertiary', action: 'cancel' })}${btn('Save', { action: 'save' })}</div>`;
const sectionHead = (title, desc, right = '') => `<div style="${st({ display: 'flex', alignItems: 'flex-end', gap: SP.s16, marginBottom: SP.s24 })}"><div style="${st({ flex: 1 })}"><h2 style="${H.h2}">${esc(title)}</h2>${desc ? `<p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', color: T.muted, margin: `${SP.s8} 0 0` })}">${esc(desc)}</p>` : ''}</div>${right}</div>`;
const table = (headers, rows, { select = false } = {}) => `<div style="${st({ ...surface('card'), overflow: 'hidden' })}"><div class="k-table-scroll" style="overflow-x:auto"><table style="${st({ width: '100%', minWidth: 'max-content', borderCollapse: 'collapse', fontFamily: T.body, fontSize: '13px' })}"><thead><tr style="${st({ background: T.sunken })}">${select ? `<th style="${st({ width: '40px', padding: `${SP.s12} ${SP.s12}` })}"><input type="checkbox" data-sel-all aria-label="Select all" style="accent-color:${T.ink}"></th>` : ''}${headers.map((h, j) => `<th scope="col" style="${st({ textAlign: 'left', padding: `${SP.s12} ${SP.s12}`, fontFamily: T.head, fontWeight: 500, fontSize: '13px', color: T.ink, whiteSpace: 'nowrap', ...(j === headers.length - 1 ? { position: 'sticky', right: 0, background: T.sunken } : {}) })}">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr style="${st({ borderTop: '1px solid ' + T.hair, background: r.__sel ? T.selectedRow : T.surface })}">${select ? `<td style="${st({ padding: `${SP.s12} ${SP.s12}`, verticalAlign: 'top' })}"><input type="checkbox" data-row-id="${r.__id || ''}" ${r.__sel ? 'checked' : ''} aria-label="Select row" style="accent-color:${T.ink};margin:7px 0 0"></td>` : ''}${r.cells.map((c, j) => `<td ${j === r.cells.length - 1 ? 'class="k-sticky-end" ' : ''}style="${st({ padding: `${SP.s12} ${SP.s12}`, verticalAlign: 'top', color: T.ink, ...(j === r.cells.length - 1 ? { position: 'sticky', right: 0, background: r.__sel ? T.selectedRow : T.surface } : {}) })}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>`;
const label = (t) => pill(t, { kind: 'soft', small: true });
const accessPill = (t) => t === 'Everyone' ? `<span style="${H.b2};white-space:nowrap;line-height:28px">Everyone</span>` : pill(t, { kind: 'soft', small: true, iconL: icon.lock(12) });
const badges = (list) => `<span style="${st({ display: 'flex', gap: G.group, flexWrap: 'nowrap' })}">${list.join('')}</span>`;

// My LLM > Appearance: the colour behind your LLM's profile hero (chat layout C). Applies right away, so there's no Save.
// Hero background: a colour, or an image under a light veil so ink text keeps 4.5:1.
export const heroFill = (v) => (v && typeof v === 'object' && v.src) ? `linear-gradient(rgba(255,255,255,0.62), rgba(255,255,255,0.62)), url('${v.src}') center / cover no-repeat` : v;
export const TEAMS_HUE = (id) => TEAMS[PEOPLE[id].team].hue;
export const HERO_COLORS = [['Team colour', ''], ['Yellow', '#E9E14B'], ['Orange', '#F2914E'], ['Pink', '#F0A9C6'], ['Blue', '#9DB8E6'], ['Olive', '#A4B86A'], ['Teal', '#5DB8AC'], ['Sand', '#D8B98E'], ['Slate', '#A3AEBD'], ['Paper', '#ECE7DD']];
// Appearance: your profile picture and the background behind your LLM's profile hero.
// Profile picture: initials on a colour, a sticker on a colour, or an image (sample images or upload).
// Background: a colour or an image (sample images or upload). Both apply right away, so there's no Save.
const COLOR_OPTS = HERO_COLORS;
function llmAppearance(s = {}) {
  const id = LLM_OWNER, p = PEOPLE[id]; const team = TEAMS[p.team].hue;
  const av = { type: s.avType || (PROFILE[id] || {}).type || 'initials', color: s.avColor !== undefined ? s.avColor : ((PROFILE[id] || {}).color || ''), sticker: s.sticker || (PROFILE[id] || {}).sticker || 'car', src: s.avSrc || (PROFILE[id] || {}).src || STOCK_AVATAR[0].src };
  const curBg = s.heroBg !== undefined ? s.heroBg : (LLM_APPEARANCE[id] || '');
  const bgMode = s.bgMode || (curBg && typeof curBg === 'object' ? 'image' : 'color');
  const bgSrc = s.bgSrc || (curBg && curBg.src) || STOCK_BG[0].src;
  const heroBgVal = bgMode === 'image' ? { src: bgSrc } : (typeof curBg === 'string' ? curBg : '') || team;
  const sub = (t) => `<span style="${H.h4}">${esc(t)}</span>`;
  const tileBtn = (on, inner, label, action, w = 88) => `<button type="button" role="radio" aria-checked="${on}" aria-label="${esc(label)}" data-action="${action}" style="${st({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: G.inline, padding: SP.s8, ...surface('outline', { border: on ? '2px solid ' + T.ink : '1px solid ' + T.hair }), cursor: 'pointer', width: w + 'px', boxSizing: 'border-box' })}">${inner}<span style="${H.cap}">${esc(label)}</span></button>`;
  const colourTiles = (cur, action) => `<div role="radiogroup" aria-label="Colour" style="${st({ display: 'flex', flexWrap: 'wrap', gap: G.inline })}">${COLOR_OPTS.map(([n, hex]) => tileBtn(hex === cur, `<span style="${st({ width: '56px', height: '36px', borderRadius: '10px', background: hex || team, boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: T.onData })}">${hex === cur ? icon.check(16) : ''}</span>`, n, action + ':' + (hex || 'team'), 80)).join('')}</div>`;
  const upload = (label, action) => `<button type="button" data-action="${action}" style="${st({ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: G.inline, width: '88px', minHeight: '92px', ...surface('dashed', { borderRadius: '16px' }), cursor: 'pointer', color: T.ink, padding: SP.s8, boxSizing: 'border-box' })}">${icon.upload(20)}<span style="${H.cap}">${esc(label)}</span></button>`;
  // profile picture
  const modeSeg = segmented([{ key: 'initials', label: 'Initials' }, { key: 'sticker', label: 'Sticker' }, { key: 'image', label: 'Image' }], av.type, { action: 'ap:avType', aria: 'Profile picture type' });
  const avBody = av.type === 'image'
    ? `<div role="radiogroup" aria-label="Sample images" style="${st({ display: 'flex', flexWrap: 'wrap', gap: G.inline })}">${upload('Upload photo', 'ap:avUpload')}${STOCK_AVATAR.map((im) => tileBtn(im.src === av.src, `<span style="${st({ width: '56px', height: '56px', borderRadius: '50%', background: `url('${im.src}') center / cover`, boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.15)' })}"></span>`, im.name, 'ap:avSrc:' + im.key)).join('')}</div><span style="${H.cap}">Sample images stand in for stock photos. Uploads: JPG or PNG, square, at least 256px.</span>`
    : (av.type === 'sticker' ? `<div role="radiogroup" aria-label="Sticker" style="${st({ display: 'flex', flexWrap: 'wrap', gap: G.inline })}">${STICKERS.map((g) => tileBtn(g.key === av.sticker, `<span style="${st({ width: '44px', height: '44px', borderRadius: '50%', background: av.color || team, color: T.onData, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' })}">${I(g.d, 24)}</span>`, g.name, 'ap:sticker:' + g.key, 72)).join('')}</div>` : '') +
      `<span style="${H.h4}">Colour</span>${colourTiles(av.color, 'ap:avColor')}`;
  // background
  const bgSeg = segmented([{ key: 'color', label: 'Colour' }, { key: 'image', label: 'Image' }], bgMode, { action: 'ap:bgMode', aria: 'Background type' });
  const bgBody = bgMode === 'image'
    ? `<div role="radiogroup" aria-label="Sample backgrounds" style="${st({ display: 'flex', flexWrap: 'wrap', gap: G.inline })}">${upload('Upload image', 'ap:bgUpload')}${STOCK_BG.map((im) => tileBtn(im.src === bgSrc, `<span style="${st({ width: '120px', height: '56px', borderRadius: '10px', background: `url('${im.src}') center / cover`, boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.15)' })}"></span>`, im.name, 'ap:bgSrc:' + im.key, 136)).join('')}</div><span style="${H.cap}">Images sit under a light veil so the text on top stays readable. Uploads: JPG or PNG, at least 1200 × 400px.</span>`
    : colourTiles(typeof curBg === 'string' ? curBg : '', 'hero');
  const avPreview = avatar(id, 64, { type: av.type, color: av.color, sticker: av.sticker, src: av.src });
  const preview = `<div style="${st({ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: G.cards, alignItems: 'center', padding: SP.s20, ...surface('hero', { background: heroFill(heroBgVal) }) })}">${avPreview}<p style="${st({ fontFamily: T.head, fontSize: '28px', lineHeight: '34px', letterSpacing: '-0.6px', margin: 0, color: T.onData })}">${llmName(id)}</p></div>`;
  const block = (title, seg, body) => `<section style="${st({ display: 'flex', flexDirection: 'column', gap: G.inner, paddingBottom: G.section, borderBottom: '1px solid ' + T.hair })}"><div style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: G.inline, flexWrap: 'wrap' })}">${sub(title)}${seg}</div>${body}</section>`;
  return sectionHead(llmName(id) + ': appearance', 'Your profile picture and the background on your LLM page. Everyone who opens it sees them. Changes apply right away.') +
    `<div class="k-appear" style="${st({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: G.section, alignItems: 'start' })}"><div style="${st({ display: 'flex', flexDirection: 'column', gap: G.section })}">${block('Profile picture', modeSeg, avBody)}${block('Background', bgSeg, bgBody)}</div><aside aria-label="Preview" style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, position: 'sticky', top: '16px' })}">${sub('Preview')}${preview}<span style="${H.cap}">Text stays ink on every option.</span></aside></div>`;
}
// Side nav (organism): one active style everywhere. Active item: white fill, hairline ring, medium weight, 3px mint bar on the left.
// A group (My LLM) has a chevron: down when collapsed, up when open. Clicking the group toggles it; it opens on its own when one of its pages is active.
export const NAV_OPEN = {};
export const navItem = ({ label, icon: ic = '', action = '', active = false, level = 0, extra = '' }) => `<button type="button" ${action ? `data-action="${action}"` : ''} aria-current="${active ? 'page' : 'false'}" class="k-navitem" ${extra} style="${st({ position: 'relative', display: 'flex', alignItems: 'center', gap: G.inner, width: '100%', height: level ? '36px' : '40px', padding: level ? `0 ${SP.s12}` : `0 ${SP.s12}`, borderRadius: '10px', border: 'none', background: active ? T.surface : 'none', boxShadow: active ? 'inset 0 0 0 1px ' + T.hair : 'none', cursor: 'pointer', fontFamily: T.body, fontSize: level ? '13px' : '14px', fontWeight: active ? 500 : 400, color: T.ink, textAlign: 'left' })}">${active ? `<span aria-hidden="true" style="${st({ position: 'absolute', left: 0, top: '8px', bottom: '8px', width: '3px', borderRadius: '3px', background: T.mint })}"></span>` : ''}${ic}<span style="flex:1">${esc(label)}</span>${extra.includes('aria-expanded') ? `<span aria-hidden="true" style="${st({ display: 'flex', color: T.dim, transform: extra.includes('aria-expanded="true"') ? 'rotate(180deg)' : 'none', transition: 'transform .15s' })}">${icon.chevD(16)}</span>` : ''}</button>`;
export const sideNav = (items, section, state = {}) => items.map(([k, l, ic, sub]) => {
  if (!sub) return navItem({ label: l, icon: ic, action: 'settings:' + k, active: section === k });
  const inGroup = section.startsWith(k + '-') || section === k;
  const open = NAV_OPEN[k] !== undefined ? NAV_OPEN[k] : inGroup;
  const head = navItem({ label: l, icon: ic, action: 'navgroup:' + k, active: inGroup && !open, extra: `aria-expanded="${open}" aria-controls="nav-${k}"` });
  return head + (open ? `<div id="nav-${k}" role="group" aria-label="${esc(l)}" style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, paddingLeft: SP.s32, margin: `${SP.s2} 0 ${SP.s4}` })}">${sub.map(([sk, sl]) => navItem({ label: sl, action: 'settings:' + sk, active: section === sk, level: 1 })).join('')}</div>` : '');
}).join('');
export function settingsPage(section = 'personal', state = {}) {
  const nav = `<nav aria-label="Settings" class="k-snav" style="${st({ width: '248px', flex: 'none', borderRight: '1px solid ' + T.hair, padding: `${SP.s24} ${SP.s16}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: G.text })}">
    <button type="button" data-action="home" style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, border: 'none', background: 'none', padding: `${SP.s8} ${SP.s12}`, marginBottom: SP.s12, cursor: 'pointer', fontFamily: T.body, fontSize: '13px', color: T.muted })}">${icon.back(16)}Back to Kith</button>
    <p style="${st({ fontFamily: T.head, fontSize: '20px', fontWeight: 500, margin: `0 ${SP.s12} ${SP.s12}`, color: T.ink })}">Settings</p>
    ${sideNav(SETTINGS_NAV, section, state)}
  </nav>`;
  const C = SETTINGS_SECTIONS[section] ? SETTINGS_SECTIONS[section](state) : '';
  return `<div class="k-app k-app-settings" style="${st({ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: T.canvas, color: T.ink, fontFamily: T.body })}">${topBar({ page: 'settings', menuOpen: state.menuOpen, searchOpen: state.searchOpen })}<div class="k-split" style="${st({ flex: 1, display: 'flex' })}">${nav}<main style="${st({ flex: 1, minWidth: 0, padding: `${SP.s32} ${SP.s48} 0`, maxWidth: '1040px', boxSizing: 'border-box' })}">${C}</main></div>${bottomNav('settings')}</div>`;
}
const SETTINGS_SECTIONS = {
  personal: (s) => sectionHead('Personal', 'What people see on your Kith profile and how they should reach you.') + `<div style="${st({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: SP.s20, maxWidth: '760px' })}">${field('Name', PEOPLE[ME].name)}${field('Role', PEOPLE[ME].role, { hint: 'Synced from Workday. Ask People Ops to change it.' })}${field('Email', PEOPLE[ME].email)}${field('Slack', PEOPLE[ME].slack)}${field('Phone', '', { type: 'tel', hint: 'Optional. Leave blank and your profile shows "Not shared".' })}${field('Working hours', PEOPLE[ME].hours + ' ' + PEOPLE[ME].tz, { hint: 'Used for overlap with other time zones.' })}</div>
    <div style="${st({ marginTop: SP.s24, display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h4}">Preferred communication</span>${radio('pref', ['Slack', 'Email', 'Teams', 'Phone'], 'Slack')}<span style="${H.cap}">Shown as "Preferred" on your contact card.</span></div>` + saveBar(s.dirty),
  display: () => sectionHead('Display', 'Changes apply right away. There is nothing to save.') + `<div style="${st({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: SP.s32, alignItems: 'start' })}"><div style="${st({ display: 'flex', flexDirection: 'column', gap: SP.s24 })}">
    <div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h4}">Theme</span>${radio('theme', ['System', 'Light', 'Dark', 'Play'], ({ light: 'Light', dark: 'Dark', play: 'Play' })[T.theme] || 'Light')}<span style="${H.cap}">Play is the colorful bento mode.</span></div>
    <div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h4}">Brightness</span><input type="range" min="80" max="120" value="100" aria-label="Brightness" style="accent-color:${T.ink};width:100%"></div>
    <div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h4}">Font size</span>${radio('fs', ['Small', 'Default', 'Large', 'Extra large'], 'Default')}</div>
    <div>${toggle('Increase contrast', false, 'Darker borders and secondary text.')}${toggle('Reduce motion', false, 'Turns off map rotation, blur and panel slides.')}</div></div>
    <aside aria-label="Preview" style="${st({ ...surface('card'), padding: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inline, position: 'sticky', top: '24px' })}"><span style="${H.cap}">Preview</span><p style="${H.h3}">Kavya Iyer has run Relay since the September reorg.</p><p style="${H.b1}">Tomás Ferreira is on Ledger P0 follow-ups through December.</p><p style="${H.cap}">AI summary · 7 sources</p><span aria-hidden="true" style="pointer-events:none">${btn('Primary button', { small: true })}</span></aside></div>`,
  integrations: (s) => sectionHead('Integrations', 'Kith reads from these tools. It only shows what you could already open in each one.') + integrationsGrid(s.int || {}) + `<h3 style="${st({ ...{}, fontFamily: T.head, fontSize: '20px', fontWeight: 500, margin: `${SP.s32} 0 ${SP.s12}` })}">Custom</h3><div style="${st({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: SP.s16 })}">${card('MCP server', `<p style="${H.b2m}">Connect an internal tool that speaks the Model Context Protocol, such as Relay or Ledger.</p><div style="${st({ marginTop: SP.s12 })}">${MCP_SERVERS.length ? `<ul style="${st({ listStyle: 'none', margin: `${SP.s8} 0 0`, padding: 0 })}">${MCP_SERVERS.map((m, i, a) => refRow(esc(m.name), m.url + ' · Connected', i === a.length - 1, 40, icon.link(16), 'server-manage:' + m.name)).join('')}</ul>` : ''}${btn('Add server', { kind: 'secondary', small: true, iconL: icon.plus(14), action: 'server-new' })}</div>`, { span: 'auto' })}${card('API access', `<p style="${H.b2m}">Admins only. Create a key for scripts that send context to Kith.</p><div style="${st({ marginTop: SP.s12, display: 'flex', alignItems: 'center', gap: G.inline })}">${icon.lock(14)}<span style="${H.cap}">Ask an admin for access</span></div>`, { span: 'auto' })}</div>` + saveBar(),
  llm: (s) => SETTINGS_SECTIONS['llm-documents'](s),
  'llm-general': () => sectionHead(llmName(LLM_OWNER) + ': general', 'Your LLM answers questions about your work when you\'re busy or offline.') + `<div style="${st({ maxWidth: '760px' })}">${toggle('Turn on ' + llmName(LLM_OWNER), true, 'People see an "Ask ' + llmName(LLM_OWNER) + '" button on your profile.')}${toggle('Answer while I\'m online', false, 'Off: people are nudged to message you directly when you\'re online.')}${toggle('Send me questions it couldn\'t answer', true, 'They land in your queue, not as a guess.')}<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, marginTop: SP.s20 })}"><span style="${H.h4}">Greeting</span><textarea rows="3" style="${st({ padding: SP.s12, borderRadius: '10px', border: '1px solid ' + T.hair2, fontFamily: T.body, fontSize: '15px', resize: 'vertical' })}">Hi, I'm Tomás's LLM. Ask me about Relay 2.0, the Ledger P0 and engineering-car bookings.</textarea></div></div>` + saveBar(),
  'llm-documents': (s) => llmDocuments(s),
  'llm-access': (s) => llmAccess(s),
  'llm-integrations': () => sectionHead(llmName(LLM_OWNER) + ': integrations', 'Choose which connected tools your LLM may draw on. This can only narrow what Kith already reads.') + integrationsGrid({}, true) + saveBar(),
  'llm-rules': (s) => llmRules(s),
  'llm-appearance': (s) => llmAppearance(s),
  security: () => sectionHead('Security', 'Your sessions and what Kith logs about your account.') + `<div style="${st({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: SP.s16 })}">${card('Sign-in', `<p style="${H.b2}">Single sign-on through Aster Okta</p><p style="${H.cap}">Two-step verification is managed by IT.</p>`, { span: 'auto' })}${card('Active sessions', SECURITY.sessions.map((x) => `<p style="${H.b2}">${esc(x.join(' · '))}</p>`).join('') + (SECURITY.sessions.length > 1 ? `<div style="margin-top:${SP.s12}">${btn('Sign out other sessions', { kind: 'tertiary', small: true, action: 'sessions-out' })}</div>` : `<p style="${H.cap};margin-top:${SP.s8}">Only this device is signed in.</p>`), { span: 'auto' })}${card('Who asked my LLM', `<p style="${H.b2m}">A log of questions people asked ${llmName(LLM_OWNER)}, with who asked and when. Only you can see it.</p><div style="margin-top:${SP.s12}">${btn('View log', { kind: 'tertiary', small: true, iconL: icon.eye(14), action: 'log-view' })}</div>`, { span: 'auto' })}${card('Data export', `<p style="${H.b2m}">Download your profile, documents and LLM settings.</p><div style="margin-top:${SP.s12}">${SECURITY.exported ? `<p style="${H.cap}">Requested. A download link goes to your email within a day.</p>` : btn('Request export', { kind: 'tertiary', small: true, action: 'export' })}</div>`, { span: 'auto' })}</div>` + saveBar(),
  billing: () => sectionHead('Billing', 'Aster pays for Kith through an enterprise plan. Only admins can change it.') + `<div style="${st({ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: SP.s16 })}"><div style="${st({ ...surface('deep'), padding: SP.s20 })}"><p style="${st({ fontFamily: T.body, fontSize: '12px', margin: 0, opacity: 0.8 })}">Plan</p><p style="${st({ fontFamily: T.mono, fontSize: '32px', lineHeight: '36px', margin: `${SP.s8} 0 ${SP.s4}` })}">Enterprise</p><p style="${st({ fontFamily: T.body, fontSize: '13px', margin: 0, opacity: 0.8 })}">Renews Feb 1, 2027</p></div>${card('Seats', `<p style="${st({ fontFamily: T.mono, fontSize: '32px', lineHeight: '36px', margin: 0 })}">1,412 / 1,500</p><p style="${H.cap}">Used / licensed</p>`, { span: 'auto' })}${card('LLM usage this month', `<p style="${st({ fontFamily: T.mono, fontSize: '32px', lineHeight: '36px', margin: 0 })}">38,204</p><p style="${H.cap}">Questions answered</p>`, { span: 'auto' })}</div><div style="${st({ marginTop: SP.s16, display: 'flex', alignItems: 'center', gap: G.inline })}">${icon.lock(14)}<span style="${H.cap}">Contact your Kith admin, Rachel Adeyemi, to change billing.</span></div>`,
};
export const INT_STATE = {};
export const LLM_USE = new Set(['Slack', 'Gmail', 'Google Drive', 'Confluence']);
export const MCP_SERVERS = [];
export const SECURITY = { sessions: [['MacBook Pro', 'Bay Area', 'this device'], ['iPhone', 'Bay Area', '2 hours ago']], exported: false };
function integrationsGrid(states = {}, llm = false) {
  const tools = [['Slack', logo('slack', 20), 'connected', 'Public channels you\'re in. Never DMs.'], ['Gmail', logo('gmail', 20), 'connected', 'Threads you\'re on. Never private labels.'], ['Outlook', icon.mail(20), 'available', ''], ['Microsoft Teams', icon.teams(20), 'error', 'Token expired 2 days ago.'], ['Google Drive', icon.doc(20), 'connected', 'Docs shared with you.'], ['Confluence', icon.doc(20), 'connected', 'Spaces you can read.'], ['Jira', icon.check(20), 'available', ''], ['GitHub', icon.link(20), 'available', '']];
  return `<div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: G.inner })}">${tools.map(([n, ic, s, d]) => { const st_ = INT_STATE[n] || states[n] || s; return `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: G.cardPad, ...surface('card', st_ === 'error' ? { border: '1px solid ' + T.critical } : {}) })}"><span style="${st({ width: '40px', height: '40px', borderRadius: '10px', background: T.sunken, display: 'flex', alignItems: 'center', justifyContent: 'center' })}">${ic}</span><span style="${st({ flex: 1, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h4}">${esc(n)}</span><span style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: st_ === 'error' ? T.critical : T.dim })}">${st_ === 'connected' ? (llm ? (LLM_USE.has(n) ? 'Your LLM may use this' : 'Your LLM won\'t use this') : 'Connected · ' + d) : st_ === 'error' ? d : 'Not connected'}</span></span>${st_ === 'connected' ? (llm ? switchControl({ on: LLM_USE.has(n), label: 'Use ' + n, action: 'use:' + n }) : btn('Manage', { kind: 'tertiary', small: true, action: 'int-manage:' + n })) : st_ === 'error' ? btn('Reconnect', { small: true, iconL: icon.refresh(14), action: 'int:' + n + ':connected' }) : llm ? `<span style="${H.cap}">Connect in Integrations first</span>` : btn('Connect', { kind: 'secondary', small: true, action: 'int:' + n + ':connected' })}</div>`; }).join('')}</div>`;
}
export const DOC_LABELS = ['Relay 2.0', 'Ledger', 'Process', 'Decisions'];
// Popover menus (row ··· and Change label) are drawn outside the scrolling table; app.js pins them under their button.
const popMenu = (anchor, items) => `<div class="k-pop" role="menu" data-anchor="${esc(anchor)}" style="${st({ position: 'fixed', zIndex: 60, ...surface('menu'), padding: SP.s8, minWidth: '200px', visibility: 'hidden' })}"><ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${items.map(([t, action, mark = ''], i, a) => refRow(esc(t), '', i === a.length - 1, 40, mark, action)).join('')}</ul></div>`;
function llmDocuments(s = {}) {
  const docs = s.empty ? [] : LLM_DOCS;
  const labels = ['All', ...DOC_LABELS];
  const activeL = labels.includes(s.label) ? s.label : 'All';
  const shown = activeL === 'All' ? docs : docs.filter((d) => d.labels.includes(activeL));
  const sel = (s.selected || []).filter((id) => docs.some((d) => d.id === id));
  const right = btn('Add document', { kind: 'secondary', iconL: icon.upload(16), action: 'llm-add' });
  const drop = `<div data-drop style="${st({ ...surface('dashed', s.dragging ? { border: '1.5px dashed ' + T.mintMuted, background: T.dropBg } : {}), padding: docs.length ? SP.s16 : SP.s48, display: 'flex', flexDirection: docs.length ? 'row' : 'column', alignItems: 'center', justifyContent: 'center', gap: G.inner, marginBottom: SP.s16, textAlign: 'center' })}">${icon.upload(20)}${docs.length ? `<span style="${H.b2m}">${s.dragging ? 'Drop to add' : 'Drag documents here, or use Add document'}</span>` : `<p style="${H.h3}">Add a new document here</p><p style="${H.b2m}">This gives context to your work.</p>${btn('Add document', { kind: 'secondary', iconL: icon.upload(16), action: 'llm-add' })}`}</div>`;
  const newLabel = s.newLabel ? `<div style="${st({ display: 'flex', alignItems: 'flex-end', gap: G.inline, marginBottom: SP.s12, maxWidth: '480px' })}"><div style="flex:1">${field('New label', '', { id: 'k-new-label', placeholder: 'Safety' })}</div>${btn('Cancel', { kind: 'tertiary', action: 'label-cancel' })}${btn('Add label', { action: 'label-add' })}</div>` : '';
  const tabs = `<div role="tablist" aria-label="Labels" style="${st({ display: 'flex', gap: G.inline, marginBottom: SP.s12, flexWrap: 'wrap', alignItems: 'center' })}">${labels.map((l) => chip(l, { active: l === activeL, action: 'llm-label:' + l })).join('')}${s.newLabel ? '' : btn('New label', { kind: 'ghost', small: true, iconL: icon.plus(14), action: 'label-new' })}</div>${newLabel}`;
  const bulkBtn = (t, action) => btn(t, { kind: 'secondary', small: true, action });
  const bulk = sel.length ? `<div role="status" style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s12} ${SP.s16}`, borderRadius: '999px', background: T.ink, color: T.surface, marginBottom: SP.s12 })}"><span style="${st({ fontFamily: T.body, fontSize: '13px', flex: 1 })}">${sel.length} selected</span>${bulkBtn('Change access', 'doc-access:' + sel.join(','))}${bulkBtn('Change label', 'bulk-label')}${bulkBtn('Clear', 'sel-clear')}</div>` : '';
  const rows = shown.map((d) => ({ __sel: sel.includes(d.id), __id: d.id, cells: [
    `<span style="${st({ display: 'flex', alignItems: 'center', gap: G.inline, height: '28px' })}">${icon.doc(16)}<span style="${H.b2};white-space:nowrap">${esc(d.title)}</span></span>`,
    `<span style="${H.b2};white-space:nowrap;line-height:28px">${fmtShort(d.added)}</span>`, `<span style="${H.b2};white-space:nowrap;line-height:28px">${fmtShort(d.updated)}</span>`,
    d.labels.length ? badges(d.labels.map(label)) : `<span style="${H.b2m};line-height:28px">None</span>`,
    d.access.length ? badges(d.access.map((a) => s.justAdded === d.id + ':' + a ? accessPill(a).replace('class="k-pill"', 'class="k-pill k-src-in"') : accessPill(a))) : `<span style="${H.b2};white-space:nowrap;line-height:28px">Only you</span>`,
    `<span style="${st({ display: 'flex', gap: G.group, alignItems: 'center', justifyContent: 'flex-end', marginTop: `-${SP.s2}` })}">${iconBtn(icon.eye(16), 'View ' + d.title, { size: 32, plain: true, action: 'doc-view:' + d.id })}${btn('Manage access', { kind: 'tertiary', small: true, action: 'doc-access:' + d.id })}${iconBtn(icon.more(16), 'More actions for ' + d.title, { size: 32, plain: true, action: 'doc-menu:' + d.id })}</span>`] }));
  const menus = (s.menu ? popMenu('doc-menu:' + s.menu, [['Rename', 'doc-rename:' + s.menu, icon.edit(16)], ['Delete', 'doc-del:' + s.menu, icon.close(16)]]) : '') +
    (s.bulkLabel && sel.length ? popMenu('bulk-label', DOC_LABELS.map((l) => [l, 'bulk-label-set:' + l, sel.every((id) => LLM_DOCS.find((d) => d.id === id).labels.includes(l)) ? icon.check(16) : icon.plus(16)])) : '');
  const empty = docs.length && !shown.length ? `<p style="${st({ padding: SP.s24, textAlign: 'center' })};${H.b2m}">No documents labelled ${esc(activeL)} yet. Select documents and use Change label.</p>` : '';
  return sectionHead(llmName(LLM_OWNER) + ': documents', 'These are the documents people can learn about your work from. Only the groups you pick can see each one.', right) + drop + (docs.length ? tabs + bulk + (shown.length ? table(['Title', 'Added on', 'Updated on', 'Labels', 'Access', ''], rows, { select: true }) : empty) + menus : '') + saveBar(!!s.dirty);
}
// Manage access for one document, or for every selected document at once (it shows what they all share).
export function accessSheet(ids, s = {}) {
  const ds = LLM_DOCS.filter((d) => ids.includes(d.id)); if (!ds.length) return '';
  const has = ds[0].access.filter((a) => ds.every((d) => d.access.includes(a)));
  const groupOf = (n) => LLM_GROUPS.find((g) => g.name === n);
  const meta = (n) => { const g = groupOf(n); return n === 'Everyone' ? 'Everyone at Aster' : g ? g.mode + ' · ' + g.include.length + (g.include.length === 1 ? ' member' : ' members') + (g.exclude.length ? ' · excludes ' + g.exclude.join(', ') : '') : 'Team'; };
  const row = (n, right, cls = '') => `<div class="${cls}" style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s12} 0`, borderBottom: '1px solid ' + T.hair })}">${iconTile(n === 'Everyone' ? icon.user(20) : icon.lock(20))}<span style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h4}">${esc(n)}</span><span style="${H.cap}">${esc(meta(n))}</span></span>${right}</div>`;
  const avail = ['Everyone', ...LLM_GROUPS.map((g) => g.name)].filter((n) => n && !has.includes(n));
  const current = has.length ? has.map((n) => row(n, iconBtn(icon.close(16), 'Remove ' + n, { size: 32, plain: true, action: 'doc-access-remove:' + n }), s.justAdded === n ? 'k-src-in' : '')).join('') : `<p style="${st({ padding: `${SP.s12} 0` })};${H.b2m}">Only you. Add a group so people can learn from ${ds.length === 1 ? 'this document' : 'these documents'}.</p>`;
  const add = avail.length ? avail.map((n) => row(n, btn('Add', { kind: 'secondary', small: true, iconL: icon.plus(14), action: 'doc-access-add:' + n }))).join('') : `<p style="${H.b2m}">Every access group already has ${ds.length === 1 ? 'this document' : 'these documents'}.</p>`;
  const docLine = ds.length === 1 ? `<span style="${st({ display: 'flex', alignItems: 'center', gap: G.inline })};${H.b1}">${icon.doc(20)}<span>${esc(ds[0].title)}</span>${iconBtn(icon.eye(18), 'View ' + ds[0].title, { size: 32, plain: true, action: 'doc-view:' + ds[0].id })}</span>` : `<span style="${H.b1}">${ds.length} documents</span>`;
  return sheet({ title: 'Manage access', sub: docLine,
    body: `<section style="${st({ display: 'flex', flexDirection: 'column' })}">${capLabel('Currently available in LLM for')}${current}</section><section style="${st({ display: 'flex', flexDirection: 'column' })}">${capLabel('Add')}${add}</section>`,
    foot: btn('Done', { action: 'sheet-close' }) });
}
// Access page. Who can ask and the access groups are kept for the session (like EXPANDED), so changes survive
// moving between settings pages. Every list takes a name or team from the directory; chips come off with their ×.
export const ACCESS_WHO = { include: [], exclude: ['Contractors'] };
export const accessEntries = () => [
  ...Object.values(PEOPLE).map((p) => ({ name: p.name, sub: p.role, kind: 'person' })),
  ...Object.values(TEAMS).map((t) => ({ name: t.name, sub: 'Team', kind: 'team' })),
  { name: 'Contractors', sub: 'Everyone on a contractor account', kind: 'group' },
];
// Suggestions under a name-or-team field: refRows on the menu surface. Names that start with what you typed come first.
export function whoMenu(target, q, taken = []) {
  const k = q.trim().toLowerCase(); if (!k) return '';
  const all = accessEntries().filter((e) => !taken.includes(e.name) && e.name.toLowerCase().includes(k));
  const list = [...all.filter((e) => e.name.toLowerCase().startsWith(k)), ...all.filter((e) => !e.name.toLowerCase().startsWith(k))].slice(0, 6);
  return `<div class="k-who-menu" style="${st({ position: 'absolute', left: 0, right: 0, top: '100%', marginTop: SP.s4, zIndex: 30, ...surface('menu'), padding: SP.s8 })}">${list.length ? `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${list.map((e, i, a) => refRow(esc(e.name), e.sub, i === a.length - 1, 48, e.kind === 'person' ? avatarByName(e.name, 24) : icon.user(16), `who-pick:${target}:${e.name}`)).join('')}</ul>` : emptyInline('No one matches', `Nobody at Aster matches "${q.trim()}".`)}</div>`;
}
const avatarByName = (n, s) => { const id = Object.keys(PEOPLE).find((k) => PEOPLE[k].name === n); return id ? avatar(id, s) : ''; };
// A removable name or team: the soft pill for Include, the outline pill for Exclude, with a close icon.
const chipX = (x, action, exclude = false) => pill(x, { kind: exclude ? 'outline' : 'soft', small: true, iconR: icon.close(12), action });
// Field + Include / Exclude buttons, the same pattern for "Who can ask" and for each group.
const whoAdd = (target, idAttr, label) => `<div style="${st({ display: 'flex', alignItems: 'flex-end', gap: G.inline })}"><div style="${st({ flex: 1, position: 'relative' })}">${field(label, '', { id: idAttr, placeholder: 'Search a name, email or team' })}</div>${btn('Include', { kind: 'secondary', action: `who-add:${target}:include` })}${btn('Exclude', { kind: 'danger', action: `who-add:${target}:exclude` })}</div>`;
const chipRow = (label, list, kind, target) => list.length ? `<div style="${st({ display: 'flex', gap: G.group, flexWrap: 'wrap', alignItems: 'center' })}"><span style="${H.capInk};margin-right:${SP.s4}">${label}</span>${list.map((x) => chipX(x, `who-rm:${target}:${kind}:${x}`, kind === 'exclude')).join('')}</div>` : '';
function llmAccess(s = {}) {
  const groups = s.empty ? [] : LLM_GROUPS;
  const rule = (g, gi) => `<div data-group="${gi}" style="${st({ ...surface('card') })}">
    <div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: G.cardPad, borderBottom: '1px solid ' + T.hair })}">${icon.grip(16)}${s.grpRename === gi ? `<div style="flex:1">${field('Group name', g.name, { id: 'k-grp-name', placeholder: 'Battery safety reviewers' })}</div>` : `<span style="${st({ flex: 1 })};${H.h4}">${esc(g.name)}</span>`}${segmented([{ key: 'Allow', label: 'Allow' }, { key: 'Restrict', label: 'Restrict' }], g.mode, { action: 'grp' + gi, aria: 'Allow or restrict', size: 'sm' })}${iconBtn(icon.more(16), 'Group actions', { size: 32, plain: true, action: 'grp-menu:' + gi })}</div>
    <div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inner, padding: G.cardPad })}">${chipRow('Include', g.include, 'include', 'g' + gi) || `<p style="${H.b2m}">No one included yet.</p>`}${chipRow('Exclude', g.exclude, 'exclude', 'g' + gi)}${whoAdd('g' + gi, 'k-who-g' + gi, 'Add to ' + (g.name || 'this group'))}</div></div>`;
  const who = `<p style="${H.b2m}">Everyone at Aster can ask by default.</p>${whoAdd('ask', 'k-who-ask', 'Add someone')}${chipRow('Included:', ACCESS_WHO.include, 'include', 'ask')}${chipRow('Excluded:', ACCESS_WHO.exclude, 'exclude', 'ask')}`;
  const menus = s.grpMenu !== undefined && groups[s.grpMenu] ? popMenu('grp-menu:' + s.grpMenu, [['Rename', 'grp-rename:' + s.grpMenu, icon.edit(16)], ['Delete group', 'grp-del:' + s.grpMenu, icon.close(16)]]) : '';
  return sectionHead(llmName(LLM_OWNER) + ': access', 'Decide who can ask your LLM and which groups can see which documents. Most specific rule wins.') +
    `<section aria-label="Who can ask ${esc(llmName(LLM_OWNER))}" style="${st({ ...surface('card'), padding: G.cardPad, display: 'flex', flexDirection: 'column', gap: G.inner })}"><h3 style="${H.h4}">Who can ask ${esc(llmName(LLM_OWNER))}</h3>${who}</section>` +
    `<div style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: `${SP.s32} 0 ${SP.s12}` })}"><h3 style="${H.h3}">Access groups</h3>${btn('New group', { kind: 'secondary', small: true, iconL: icon.plus(14), action: 'grp-new' })}</div>` +
    (groups.length ? `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inner })}">${groups.map((g, i) => rule(g, i)).join('')}</div>` : `<div style="${st({ ...surface('dashed'), padding: SP.s32, textAlign: 'center' })}"><p style="${H.h4}">No access groups yet</p><p style="${H.b2m}">Search a name, team, or define an access group.</p><div style="margin-top:${SP.s12}">${btn('Define a group', { small: true, iconL: icon.plus(14), action: 'grp-new' })}</div></div>`) + menus + saveBar(s.dirty);
}
export const saveBarHTML = (dirty) => saveBar(dirty);
export const MY_RULES = { do: ['Send Relay questions to Kavya Iyer while I am on Ledger follow-ups.', 'Say when a decision is still open.', 'Point engineering-car and Bench 3 bookings to Anika Rao in Benchbook.'], dont: ['Share anything from my DMs.', 'Promise engineering-car slots: Anika runs the queue.', 'Speak for the platform team on hiring.'] };
function llmRules(s = {}) {
  const editor = (key, i, val) => `<li style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, padding: `${SP.s8} 0`, borderBottom: '1px solid ' + T.hair })}">${field(i === 'new' ? 'New rule' : 'Edit rule', val, { id: 'k-rule', placeholder: key === 'do' ? 'Something your LLM should do' : 'Something your LLM should never do' })}<span style="${st({ display: 'flex', gap: G.inline, justifyContent: 'flex-end' })}">${i !== 'new' ? btn('Delete', { kind: 'danger', small: true, action: `rule-del:${key}:${i}` }) : ''}${btn('Cancel', { kind: 'tertiary', small: true, action: 'rule-cancel' })}${btn('Save rule', { small: true, action: `rule-save:${key}:${i}` })}</span></li>`;
  const list = (title, key, tone) => card(title, `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${MY_RULES[key].map((x, i, a) => s.ruleEdit === key + ':' + i ? editor(key, i, x) : `<li style="${st({ display: 'flex', gap: G.inner, alignItems: 'flex-start', padding: `${SP.s8} 0`, borderBottom: i < a.length - 1 || s.ruleEdit === key + ':new' ? '1px solid ' + T.hair : 'none' })}"><span style="${st({ color: tone, display: 'flex', paddingTop: SP.s2 })}">${tone === T.mintMuted ? icon.check(16) : icon.close(16)}</span><span style="${st({ flex: 1 })};${H.b2}">${esc(x)}</span>${iconBtn(icon.edit(14), 'Edit rule', { size: 28, plain: true, action: `rule-edit:${key}:${i}` })}</li>`).join('')}${s.ruleEdit === key + ':new' ? editor(key, 'new', '') : ''}</ul>${s.ruleEdit === key + ':new' ? '' : `<div style="margin-top:${SP.s8}">${btn('Add a rule', { kind: 'secondary', small: true, iconL: icon.plus(14), action: `rule-edit:${key}:new` })}</div>`}`, { span: 'auto', maxH: 600 });
  return sectionHead(llmName(LLM_OWNER) + ': rules', 'The rules your LLM follows when it answers on your behalf. Aster\'s company-wide rules always come first.') +
    `<a href="#" data-action="rules-company" style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, margin: `-${SP.s12} 0 ${SP.s20}`, color: T.mintDark, fontFamily: T.body, fontSize: '13px' })}">Read Aster's company-wide rules${icon.arrowUR(14)}</a>` +
    `<div style="${st({ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: SP.s16 })}">${list('Do', 'do', T.mintMuted)}${list('Don\'t', 'dont', T.critical)}</div>` + saveBar(!!s.dirty);
}

// ---------- chat LLM ----------
// variant: 'a' classic centered, 'b' split with context rail, 'c' profile hero with Q&A cards
export function llmPage(id = LLM_OWNER, { variant = 'a', owner = false, info = false, thread = null, typing = false, empty = false, error = '', heroBg = '', menuOpen = false, searchOpen = false } = {}) {
  const p = PEOPLE[id]; const name = llmName(id);
  const msgs = empty ? [] : (thread || LLM_THREADS[id] || []);
  const shortcuts = LLM_SHORTCUTS[id] || [`What is ${first(id)} working on?`, `How do I reach ${first(id)}?`, `Who should I ask instead?`];
  const srcRow = (s) => pill(s[1], { kind: 'line', small: true, href: '#', iconL: toolIcon(s[0]).replace('width="16"', 'width="14"').replace('height="16"', 'height="14"'), iconR: `<span style="color:${T.dim};display:flex">${icon.arrowUR(12)}</span>` });
  const srcGrid = (list) => `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, width: '100%', paddingLeft: SP.s48, boxSizing: 'border-box' })}"><span style="${H.cap}">${list.length} sources</span><div class="k-src-grid" style="${st({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: G.inline })}">${list.map((x) => refCardRow(x[1], x[2] || x[0], { tool: x[0] === 'Gmail' ? 'Gmail' : x[0] === 'Slack' ? 'Slack' : '', bare: true })).join('')}</div></div>`;
  const bubble = (m) => m.from === 'user'
    ? `<div class="k-user-msg" style="${st({ alignSelf: 'flex-end', maxWidth: '70%', background: T.ink, color: T.surface, borderRadius: '20px 20px 6px 20px', padding: `${SP.s12} ${SP.s16}`, fontFamily: T.body, fontSize: '15px', lineHeight: '22px' })}">${esc(m.text)}</div>`
    : m.sources && m.sources.length > 4 ? `<div style="${st({ alignSelf: 'stretch', display: 'flex', flexDirection: 'column', gap: G.inline })}"><div style="${st({ display: 'flex', gap: G.inner, alignItems: 'flex-start', maxWidth: '80%' })}">${avatar(id, 32)}<div style="${st({ ...surface('bubble'), padding: `${SP.s12} ${SP.s16}`, fontFamily: T.body, fontSize: '15px', lineHeight: '22px', color: T.ink })}">${esc(m.text)}</div></div>${srcGrid(m.sources)}</div>`
    : `<div style="${st({ alignSelf: 'flex-start', maxWidth: '80%', display: 'flex', flexDirection: 'column', gap: G.inline })}"><div style="${st({ display: 'flex', gap: G.inner, alignItems: 'flex-start' })}">${avatar(id, 32)}<div style="${st({ ...surface('bubble'), padding: `${SP.s12} ${SP.s16}`, fontFamily: T.body, fontSize: '15px', lineHeight: '22px', color: T.ink })}">${esc(m.text)}</div></div>${m.sources ? `<div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap', paddingLeft: SP.s48 })}"><span style="${st({ fontFamily: T.body, fontSize: '12px', color: T.dim, alignSelf: 'center' })}">Sources</span>${m.sources.map(srcRow).join('')}</div>` : ''}</div>`;
  const typingDots = typing ? `<div style="${st({ alignSelf: 'flex-start', display: 'flex', gap: G.inner, alignItems: 'center' })}">${avatar(id, 32)}<span role="status" style="${st({ padding: `${SP.s12} ${SP.s16}`, ...surface('card', { boxShadow: 'none' }), fontFamily: T.body, fontSize: '13px', color: T.dim })}">${name} is checking 6 sources…</span></div>` : '';
  const errorRow = error ? `<div role="alert" style="${st({ alignSelf: 'stretch', display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s12} ${SP.s16}`, borderRadius: '14px', border: '1px solid ' + T.critical, background: T.criticalBg })}"><span style="color:${T.critical};display:flex">${icon.alert(18)}</span><span style="${st({ flex: 1 })};${H.b2}">${esc(error)}</span>${btn('Retry', { small: true, kind: 'tertiary', iconL: icon.refresh(14) })}</div>` : '';
  const shortcutsRow = questionList(shortcuts);
  const composer = composerField({ placeholder: `Ask about ${first(id)}'s work…`, label: 'Ask ' + name.replace(/<[^>]+>/g, ''), note: `${name} answers from documents ${esc(first(id))} chose to share. For anything else, message ${esc(first(id))} directly.` });
  // Banner: every LLM opens with one, designed per person from their Appearance (background, profile picture) or their own default.
  const bn = LLM_BANNER[id] || {};
  const bnBg = heroBg || LLM_APPEARANCE[id] || (bn.bg ? { src: (STOCK_BG.find((x) => x.key === bn.bg) || STOCK_BG[0]).src } : TEAMS[p.team].hue);
  const isImg = bnBg && typeof bnBg === 'object';
  const emptyHero = `<section aria-label="${esc(name.replace(/<[^>]+>/g, ''))}" class="k-banner k-banner-${bn.layout || 'left'}" style="${st({ ...surface('hero', { background: heroFill(bnBg) }), padding: SP.s24, display: 'flex', flexDirection: bn.layout === 'center' ? 'column' : 'row', alignItems: 'center', textAlign: bn.layout === 'center' ? 'center' : 'left', gap: G.cards, color: T.onData })}">${avatar(id, bn.layout === 'center' ? 80 : 72, PROFILE[id] || (bn.avatar ? { type: 'sticker', sticker: bn.avatar, color: bn.avatarColor } : undefined))}<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, minWidth: 0, alignItems: bn.layout === 'center' ? 'center' : 'flex-start' })}"><span style="${st({ fontFamily: T.body, fontSize: '12px', fontWeight: 500, color: T.onData, opacity: 0.8 })}">${esc(bn.kicker || p.role)}</span><h2 style="${st({ fontFamily: T.head, fontSize: '32px', lineHeight: '38px', letterSpacing: '-0.8px', fontWeight: 400, margin: 0, color: T.onData })}">${name}</h2>${bn.intro === '' ? '' : `<p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', margin: 0, color: T.onData, maxWidth: '520px' })}">${esc(bn.intro || `Hi, I'm ${first(id)}'s LLM. Ask me about ${(LLM_TOPICS[id] || ['their work']).slice(0, 3).join(', ')}.`)}</p>`}<div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap', justifyContent: bn.layout === 'center' ? 'center' : 'flex-start' })}">${(LLM_TOPICS[id] || []).slice(0, 4).map((t) => `<span style="${st({ height: '26px', display: 'inline-flex', alignItems: 'center', padding: `0 ${SP.s12}`, borderRadius: '999px', background: 'rgba(255,255,255,0.75)', fontFamily: T.body, fontSize: '12px', color: '#111111' })}">${esc(t)}</span>`).join('')}</div></div></section>`;
  const infoPanel = `<aside aria-label="About ${name}" class="k-llm-info" style="${st({ width: '320px', flex: 'none', borderLeft: '1px solid ' + T.hair, padding: SP.s20, display: 'flex', flexDirection: 'column', gap: SP.s16, background: T.canvas, boxSizing: 'border-box' })}"><div style="${st({ display: 'flex', justifyContent: 'space-between', alignItems: 'center' })}"><h3 style="${H.h4}">About ${name}</h3>${iconBtn(icon.close(18), 'Close info', { plain: true, size: 32, action: 'llm-info' })}</div>${card('Ask me more about', `<div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap' })}">${(LLM_TOPICS[id] || []).map((t) => pill(t, { kind: 'soft', small: true, action: 'llm-ask:Tell me about ' + t })).join('')}</div>`, { span: 'auto' })}${contactCard(id, { span: 'auto' })}<p style="${H.cap}">Answers come only from documents ${esc(first(id))} shared with you. Last updated Nov 20.</p></aside>`;
  const header = `<div class="k-llm-head" style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s16} ${SP.s24}`, borderBottom: '1px solid ' + T.hair, background: T.canvas })}">${iconBtn(icon.back(20), 'Back', { action: 'back', plain: true })}${avatar(id, 36)}<div style="${st({ flex: 1 })}"><p style="${st({ fontFamily: T.head, fontSize: '20px', fontWeight: 500, margin: 0, display: 'flex', alignItems: 'center', gap: G.inline })}">${name}${owner ? `<span style="${st({ fontFamily: T.body, fontSize: '12px', fontWeight: 500, padding: `${SP.s2} ${SP.s12}`, borderRadius: '999px', border: '1px solid ' + T.ink, whiteSpace: 'nowrap' })}">Owner view</span>` : ''}</p><p class="k-llm-sub" style="${H.cap}">${owner ? `Signed in as ${esc(first(id))}. You see what people ask and can change what your LLM knows.` : esc(p.role)}</p></div>${owner ? btn('Settings', { kind: 'tertiary', small: true, iconL: icon.settings(16), action: 'settings:llm-documents' }) : ''}${iconBtn(icon.refresh(20), 'Clear this conversation', { action: 'llm-clear', plain: true })}${iconBtn(icon.info(20), 'About ' + name, { action: 'llm-info' })}</div>`;
  const conversation = `<div class="k-thread" style="${st({ display: 'flex', flexDirection: 'column', gap: SP.s16 })}">${emptyHero}${msgs.map(bubble).join('')}${typingDots}${errorRow}${msgs.length && !typing ? shortcutsRow : ''}</div>`;
  const oq = (id === ME ? OWNER_QUEUE.mine : OWNER_QUEUE.llm).map((x, i) => [...x, i]).filter(([, q]) => !OWNER_ANSWERED.has(q));
  const ownerQueue = owner ? card('Questions it couldn\'t answer', oq.length ? `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${oq.map(([who, q, t, k], i, a) => `<li style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, padding: `${SP.s12} 0`, borderBottom: i < a.length - 1 ? '1px solid ' + T.hair : 'none' })}"><div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner })}"><div style="${st({ flex: 1 })}"><p style="${H.b2}">${esc(q)}</p><p style="${H.cap}">${esc(who)} · ${t}</p></div>${OQ.answering === k ? '' : btn('Answer once', { small: true, kind: 'secondary', action: 'oq-answer:' + k })}</div>${OQ.answering === k ? `${field('Your answer to ' + who, '', { id: 'k-oq', placeholder: 'This goes to ' + who.split(' ')[0] + ', not into your LLM.' })}<span style="${st({ display: 'flex', gap: G.inline, justifyContent: 'flex-end' })}">${btn('Cancel', { kind: 'tertiary', small: true, action: 'oq-cancel' })}${btn('Send answer', { small: true, action: 'oq-send:' + k })}</span>` : ''}</li>`).join('')}</ul>` : `<p style="${H.b2m}">All caught up. New questions it can't answer land here.</p>`, { span: 'auto' }) : '';
  let mainCol;
  if (variant === 'a') {
    mainCol = `<div style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' })}">${header}<div class="k-llm-body" style="${st({ flex: 1, overflowY: 'auto', padding: `${SP.s32} ${SP.s24}` })}"><div style="${st({ maxWidth: '760px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: SP.s20 })}">${ownerQueue}${conversation}${!msgs.length ? questionList(shortcuts, { center: true }) : ''}</div></div><div class="k-llm-compose" style="${st({ padding: `${SP.s16} ${SP.s24} ${SP.s20}`, borderTop: '1px solid ' + T.hair })}"><div style="max-width:760px;margin:0 auto">${composer}</div></div></div>`;
  } else if (variant === 'b') {
    const rail = `<aside aria-label="What ${name} knows" class="k-llm-rail" style="${st({ width: '300px', flex: 'none', borderRight: '1px solid ' + T.hair, padding: `${SP.s24} ${SP.s20}`, display: 'flex', flexDirection: 'column', gap: SP.s16, boxSizing: 'border-box' })}"><div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner })}">${avatar(id, 48)}<div><p style="${H.h4}">${esc(p.name)}${onlineDot(id)}</p><p style="${H.cap}">${esc(p.role)}</p></div></div><div style="${st({ ...surface('deep'), padding: G.cardPad })}"><p style="${st({ fontFamily: T.body, fontSize: '12px', margin: 0, opacity: 0.8 })}">Knows from</p><p style="${st({ fontFamily: T.mono, fontSize: '32px', lineHeight: '36px', margin: `${SP.s4} 0` })}">${LLM_DOCS.length} docs</p><p style="${st({ fontFamily: T.body, fontSize: '12px', margin: 0, opacity: 0.8 })}">and 2 Slack channels</p></div><div><p style="${st({ ...{}, fontFamily: T.head, fontSize: '15px', fontWeight: 500, margin: `0 0 ${SP.s8}` })}">Ask me about</p><div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}">${(LLM_TOPICS[id] || []).map((t) => pill(t, { kind: 'soft', action: 'llm-ask:Tell me about ' + t, iconL: icon.sparkle(14) })).join('')}</div></div></aside>`;
    mainCol = `${rail}<div style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' })}">${header}<div class="k-llm-body" style="${st({ flex: 1, overflowY: 'auto', padding: SP.s32 })}"><div style="${st({ maxWidth: '720px', display: 'flex', flexDirection: 'column', gap: SP.s20 })}">${ownerQueue}${conversation}${!msgs.length ? shortcutsRow : ''}</div></div><div class="k-llm-compose" style="${st({ padding: `${SP.s16} ${SP.s32} ${SP.s20}`, borderTop: '1px solid ' + T.hair })}"><div style="max-width:720px">${composer}</div></div></div>`;
  } else {
    const hero = `<div class="k-llm-hero" style="${st({ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: SP.s20, alignItems: 'center', padding: SP.s24, ...surface('hero', { background: heroFill(heroBg || LLM_APPEARANCE[id] || TEAMS[p.team].hue) }) })}">${avatar(id, 88)}<div>${owner ? '' : `<p style="${st({ fontFamily: T.body, fontSize: '12px', margin: 0, color: T.onData })}">Ask ${esc(first(id))}'s work</p>`}<p style="${st({ fontFamily: T.head, fontSize: '40px', lineHeight: '44px', letterSpacing: '-1.2px', margin: `${SP.s4} 0`, color: T.onData })}">${name}</p><div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap', marginTop: SP.s8 })}">${(LLM_TOPICS[id] || []).slice(0, 4).map((t) => `<span style="${st({ height: '26px', display: 'inline-flex', alignItems: 'center', padding: `0 ${SP.s12}`, borderRadius: '999px', background: 'rgba(255,255,255,0.7)', fontFamily: T.body, fontSize: '12px', color: T.onData })}">${esc(t)}</span>`).join('')}</div></div></div>`;
    const qa = msgs.length ? `<div style="${st({ display: 'grid', gap: G.inner })}">${msgs.filter((m) => m.from === 'user').map((m, i) => { const ans = msgs[msgs.indexOf(m) + 1]; return `<article style="${st({ ...surface('card'), padding: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inner })}"><p style="${H.b2m}">${esc(m.text)}</p>${ans ? `<p style="${H.h3}">${esc(ans.text)}</p>${ans.sources ? `<div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap', borderTop: '1px solid ' + T.hair, paddingTop: SP.s12 })}">${ans.sources.map(srcRow).join('')}</div>` : ''}` : ''}</article>`; }).join('')}${typingDots}${errorRow}${!typing ? shortcutsRow : ''}</div>` : `${shortcutsRow}`;
    mainCol = `<div style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' })}">${header}<div class="k-llm-body" style="${st({ flex: 1, overflowY: 'auto', padding: `${SP.s32} ${SP.s24}` })}"><div style="${st({ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: SP.s20 })}">${hero}${ownerQueue}${qa}</div></div><div class="k-llm-compose" style="${st({ padding: `${SP.s16} ${SP.s24} ${SP.s20}`, borderTop: '1px solid ' + T.hair })}"><div style="max-width:820px;margin:0 auto">${composer}</div></div></div>`;
  }
  return `<div class="k-app k-app-llm" style="${st({ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: T.canvas, color: T.ink, fontFamily: T.body })}">${topBar({ page: 'llm', menuOpen, searchOpen })}<div class="k-split" style="${st({ flex: 1, display: 'flex', minHeight: 0 })}">${mainCol}${info ? infoPanel : ''}</div>${bottomNav(id === ME ? 'mellm' : 'llm')}</div>`;
}

export { QUESTIONS };

// ---------- sheets ----------
// A right-hand sheet built from the design system: the menu surface, iconTile, H text styles, field and btn.
// app.js puts it in its own root outside the page, so the page under it never re-renders or re-animates.
const capLabel = (t) => `<span style="${H.capInk}">${esc(t)}</span>`;
export const sheet = ({ title, sub = '', mark = '', body = '', foot = '' }) => `<div class="k-sheet"><div class="k-sheet-scrim" data-action="sheet-close"></div><aside role="dialog" aria-modal="true" aria-label="${esc(title)}" style="${st({ ...surface('menu'), position: 'absolute', top: SP.s16, right: SP.s16, bottom: SP.s16, width: 'min(460px, calc(100vw - 32px))', padding: SP.s24, display: 'flex', flexDirection: 'column', gap: SP.s20, overflowY: 'auto', boxSizing: 'border-box' })}">
  <header style="${st({ display: 'flex', alignItems: 'flex-start', gap: G.inner })}">${mark ? iconTile(mark) : ''}<span style="${st({ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.h3}">${esc(title)}</span>${sub ? `<span style="${H.b2m}">${sub}</span>` : ''}</span>${iconBtn(icon.close(18), 'Close', { size: 32, plain: true, action: 'sheet-close' })}</header>
  ${body}${foot ? `<div style="${st({ marginTop: 'auto', display: 'flex', justifyContent: 'flex-end', gap: G.inline, flexWrap: 'wrap' })}">${foot}</div>` : ''}</aside></div>`;
const note = (t) => `<p style="${st({ ...surface('sunken'), padding: SP.s12 })};${H.b2}">${esc(t)}</p>`;
// Message, email or call a person, or message a team channel or address.
export function composeSheet(kind, to, label, id = '') {
  const p = id ? PEOPLE[id] : null; const name = p ? p.name : label;
  const when = p ? note(`It's ${localTime(id)} ${p.tz} for ${first(id)}. ${overlapText(id)}`) : '';
  if (kind === 'phone') return sheet({ title: 'Call ' + name, sub: esc(to), mark: icon.phone(20), body: when, foot: btn('Start a Slack huddle', { kind: 'secondary', action: 'sheet-call:huddle' }) + btn('Call ' + (p ? first(id) : name), { iconL: icon.phone(16), action: 'sheet-call:phone' }) });
  const email = kind === 'email';
  return sheet({ title: (email ? 'Email ' : 'Message ') + name, sub: (email ? 'Email · ' : 'Slack · ') + esc(to), mark: email ? logo('gmail', 20) : logo('slack', 20),
    body: when + (email ? field('Subject', '', { id: 'k-sheet-subject', placeholder: 'Subject' }) : '') + field('Message', '', { id: 'k-sheet-msg', placeholder: email ? 'Write your email' : 'Message ' + (p ? first(id) : name) }),
    foot: btn('Cancel', { kind: 'tertiary', action: 'sheet-close' }) + btn('Send', { iconR: icon.send(16), action: 'sheet-send:' + kind }) });
}
// A Slack message, email, doc or rule that Kith cited, with a way to ask about it.
export function sourceSheet(title, sub, group) {
  const app = group === 'Slack' ? 'Slack' : group === 'Gmail' ? 'Gmail' : group === 'Teams' ? 'Teams' : '';
  return sheet({ title: group === 'Slack' ? 'Slack message' : group === 'Gmail' ? 'Email thread' : group === 'Teams' ? 'Teams message' : 'Document', sub: esc(sub || ''), mark: toolIcon(group),
    body: `<p style="${st({ ...surface('sunken'), padding: SP.s16 })};${H.b1}">${esc(title)}</p><p style="${H.cap}">Kith shows this because you can already open it${app ? ' in ' + app : ''}.</p>`,
    foot: btn('Ask Kith about this', { kind: 'secondary', iconL: icon.search(16), action: 'sheet-ask' }) + btn(app ? 'Open in ' + app : 'Open', { iconR: icon.arrowUR(14), action: 'sheet-open' }) });
}
const stack = (label, content) => `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline })}">${capLabel(label)}<div style="${st({ display: 'flex', gap: G.group, flexWrap: 'wrap', alignItems: 'center' })}">${content}</div></div>`;
export function docSheet(d) {
  return sheet({ title: d.title, sub: `Added ${fmt(d.added)} · Updated ${fmt(d.updated)}`, mark: icon.doc(20),
    body: stack('Labels', d.labels.length ? d.labels.map(label).join('') : `<span style="${H.b2m}">No labels</span>`) + stack('Currently available in LLM for', d.access.length ? d.access.map(accessPill).join('') : `<span style="${H.b2}">Only you</span>`),
    foot: btn('Manage access', { kind: 'secondary', action: 'doc-access:' + d.id }) + btn('Done', { action: 'sheet-close' }) });
}
export const renameSheet = (d) => sheet({ title: 'Rename document', sub: esc(d.title), mark: icon.doc(20), body: field('Name', d.title, { id: 'k-sheet-name' }),
  foot: btn('Cancel', { kind: 'tertiary', action: 'sheet-close' }) + btn('Save', { action: 'doc-rename-save:' + d.id }) });
export const serverSheet = () => sheet({ title: 'Add an MCP server', sub: 'Kith reads from it like any other tool, and only shows what you could already open.', mark: icon.link(20),
  body: field('Name', '', { id: 'k-sheet-name', placeholder: 'Relay' }) + field('Server URL', '', { id: 'k-sheet-url', placeholder: 'https://relay.aster.internal/mcp' }),
  foot: btn('Cancel', { kind: 'tertiary', action: 'sheet-close' }) + btn('Add server', { action: 'server-add' }) });
export const manageSheet = (n, { custom = false } = {}) => sheet({ title: n, sub: 'Connected', mark: icon.link(20), body: note('Kith reads ' + n + ' with your account, so it only shows what you could already open there.'),
  foot: btn(custom ? 'Remove server' : 'Disconnect', { kind: 'danger', action: custom ? 'server-del:' + n : 'int:' + n + ':available' }) + btn('Done', { action: 'sheet-close' }) });
export const OWNER_QUEUE = { mine: [['Jasmine Cole', 'Which Relay 2.0 screens is Nisha starting with?', '1h ago'], ['Kavya Iyer', 'Does Nisha need Relay admin access?', 'Yesterday']], llm: [['Nisha Varma', 'What does "pass with conditions" mean in Relay?', '2h ago'], ['Sneha Kulkarni', 'Will Relay 2.0 change how flagged suites are signed off?', 'Yesterday']] };
export const logSheet = () => sheet({ title: 'Who asked ' + llmName(LLM_OWNER), sub: 'Only you can see this.', mark: icon.eye(20),
  body: `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${OWNER_QUEUE.llm.map(([who, q, t], i, a) => `<li style="${st({ padding: `${SP.s12} 0`, borderBottom: i < a.length - 1 ? '1px solid ' + T.hair : 'none', display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.b2}">${esc(q)}</span><span style="${H.cap}">${esc(who)} · ${esc(t)} · ${OWNER_ANSWERED.has(q) ? 'You answered' : 'Couldn\'t answer'}</span></li>`).join('')}</ul>`,
  foot: btn('Done', { action: 'sheet-close' }) });
export const OWNER_ANSWERED = new Set();
export const OQ = { answering: -1 };
export const companyRulesSheet = () => sheet({ title: 'Aster\'s company-wide rules', sub: 'Every LLM at Aster follows these first.', mark: icon.lock(20),
  body: `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0 })}">${Object.values(CO_RULES).map((r, i, a) => `<li style="${st({ padding: `${SP.s12} 0`, borderBottom: i < a.length - 1 ? '1px solid ' + T.hair : 'none', display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${H.b2}">${esc(r.id)} · ${esc(r.time_window && r.time_window.label ? r.time_window.label : r.scope)}</span><span style="${H.b2m}">${esc(r.blocked_action)} needs ${esc(PEOPLE[r.required_approver_id] ? PEOPLE[r.required_approver_id].name : 'an approver')}'s approval.${r.exception ? ' Exception: ' + esc(r.exception) + '.' : ''}</span></li>`).join('')}</ul>`,
  foot: btn('Done', { action: 'sheet-close' }) });

// ---------- canonical names (design system v3) ----------
// Components: singular PascalCase nouns named for what they are. The older camelCase helpers stay as aliases.
export { label as labelPill, accessPill, popMenu, note as noteBlock, sectionHead };
export const Button = btn, IconButton = iconBtn, Pill = pill, Chip = chip, Label = label, AccessPill = accessPill, StatusPill = statusPill, StatusDot = onlineDot, Avatar = avatar, Swatch = swatch, Switch = switchControl, TextField = field, Skeleton = skeleton, IconTile = iconTile;
export const SegmentedControl = segmented, ToggleButton = toggleButton, ZoomControl = zoomControl, SearchField = searchField, QuestionPill = questionPill, QuestionList = questionList, PersonRow = personRow, TeamRow = teamRow, ReferenceRow = refRow, PersonTile = personTile, TeamTile = teamTile, Pagination = pagerArrows, PaginationDots = pagerDots, ChoicePills = choicePills, SwitchRow = switchRow, MoreButton = moreButton, SaveBar = saveBarHTML, Menu = popMenu;
export const Card = card, SummaryCard = aiSummary, ContactCard = contactCard, TimeAndLocationCard = timeLocation, ReferencesCard = referencesCard, PeopleCard = pocCard, Timeline = timeline, TeamsInvolvedCard = teamsInvolved, Sheet = sheet, OrgTree = orgTree, Map3D = map3d, TopBar = topBar;
