// Kith foundations: spacing and gap tokens per breakpoint, and the three colour themes with contrast.
// Rendered for the canvas page "7 · Foundations" by tools/build-static.mjs.
import * as C from './components.js';
const { T, H, G, SP, st, esc, THEMES } = C;

const wrap = (inner) => `<div style="${st({ background: T.canvas, color: T.ink, fontFamily: T.body, padding: `${SP.s48} ${SP.s64} ${SP.s64}`, boxSizing: 'border-box', width: '100%' })}">${inner}</div>`;
const head = (kicker, title, desc) => `<header style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, paddingBottom: SP.s32 })}"><p style="${H.cap}">${esc(kicker)}</p><h1 style="${H.h1}">${esc(title)}</h1><p style="${st({ fontFamily: T.body, fontSize: '15px', lineHeight: '22px', color: T.muted, margin: 0, maxWidth: '760px' })}">${desc}</p></header>`;
const mono = (t) => `<span style="${st({ fontFamily: T.mono, fontSize: '13px' })}">${esc(t)}</span>`;
const th = (t) => `<th style="${st({ textAlign: 'left', padding: `${SP.s12} ${SP.s12}`, fontFamily: T.body, fontSize: '12px', fontWeight: 500, color: T.dim, borderBottom: '1px solid ' + T.hair2 })}">${t}</th>`;
const td = (t, extra = {}) => `<td style="${st({ padding: `${SP.s12} ${SP.s12}`, fontFamily: T.body, fontSize: '13px', lineHeight: '20px', borderBottom: '1px solid ' + T.hair, verticalAlign: 'top', ...extra })}">${t}</td>`;

// ---------- spacing ----------
// [token, CSS variable or fixed, desktop, tablet, mobile, job]
export const SPACING_TOKENS = [
  ['gap-text', 'fixed', 2, 2, 2, 'Between stacked text lines (name over role, label over value)'],
  ['gap-group', 'fixed', 4, 4, 4, 'Inside a control group: segmented options, zoom buttons, and the group padding'],
  ['gap-inline', 'fixed', 8, 8, 8, 'Icon to label, pill to pill, button to button, map control to map control'],
  ['gap-list', 'fixed', 8, 8, 8, 'Between rows in a list (reference cards, people rows)'],
  ['gap-inner', 'fixed', 12, 12, 12, 'Between blocks inside a card; card heading to content'],
  ['pad-card', '--k-pad-card', 16, 16, 12, 'Card padding on all sides'],
  ['gap-cards', '--k-gap-cards', 16, 16, 12, 'Between cards in the bento grid, both directions'],
  ['gap-section', '--k-gap-section', 32, 24, 24, 'Between page sections; header block columns'],
  ['pad-page', '--k-pad-page', 32, 24, 16, 'Answer panel side padding; settings and chat content margin'],
  ['pad-bar', '--k-pad-bar', 24, 24, 12, 'Top bar side padding'],
  ['pad-map', '--k-pad-map', 16, 16, 12, 'Map pane padding; map controls inset'],
];
const BAR = (n, hue) => `<span style="${st({ display: 'inline-block', width: (n * 3) + 'px', height: '12px', borderRadius: '3px', background: hue, verticalAlign: 'middle', marginRight: SP.s8 })}"></span>`;

// A scaled wireframe of one breakpoint, with the spacing tokens drawn as coloured bands.
function frame(name, w, s, { cols, mapTop }) {
  const k = 0.34; const W = Math.round(w * k);
  const band = (c) => `${c}`;
  const pad = s.page * k, gap = s.cards * k, cp = s.card * k;
  const cardH = 54;
  const cards = (n) => Array.from({ length: n }, (_, i) => `<div style="${st({ background: T.surface, borderRadius: '8px', border: '1px solid ' + T.hair, height: (i === 0 ? 40 : cardH) + 'px', gridColumn: i === 0 ? '1 / -1' : 'auto', boxShadow: `inset 0 0 0 ${cp}px rgba(47,93,168,0.18)` })}"></div>`).join('');
  const panel = `<div style="${st({ padding: `8px ${pad}px`, boxShadow: `inset ${pad}px 0 0 rgba(242,145,78,0.28), inset -${pad}px 0 0 rgba(242,145,78,0.28)`, display: 'grid', gridTemplateColumns: cols === 2 ? '1fr 1fr' : '1fr', gap: gap + 'px', background: `repeating-linear-gradient(0deg, transparent 0 ${cardH}px, rgba(49,216,145,0.0) 0)` })}">${cards(cols === 2 ? 5 : 4)}</div>`;
  const map = `<div style="${st({ height: mapTop ? '90px' : 'auto', width: mapTop ? '100%' : '25%', background: T.sunken, borderRadius: '6px', flex: 'none' })}"></div>`;
  return `<figure style="${st({ margin: 0, display: 'flex', flexDirection: 'column', gap: G.inline })}"><figcaption style="${H.h4}">${esc(name)} <span style="${H.cap}">${w}px · scaled to ${Math.round(k * 100)}%</span></figcaption>
    <div style="${st({ width: W + 'px', border: '1px solid ' + T.hair2, borderRadius: '10px', background: T.canvas, overflow: 'hidden' })}">
      <div style="${st({ height: '18px', borderBottom: '1px solid ' + T.hair, background: T.canvas, boxShadow: `inset ${s.bar * k}px 0 0 rgba(164,184,106,0.4), inset -${s.bar * k}px 0 0 rgba(164,184,106,0.4)` })}"></div>
      <div style="${st({ display: 'flex', flexDirection: mapTop ? 'column' : 'row', gap: '0' })}">${map}<div style="flex:1;min-width:0">${panel}</div></div>
    </div></figure>`;
}

export function spacingSheet() {
  const table = `<table style="${st({ width: '100%', borderCollapse: 'collapse', background: T.surface, borderRadius: '16px', overflow: 'hidden' })}"><thead><tr>${['Token', 'Where it lives', 'Desktop ≥1024', 'Tablet 640–1023', 'Mobile <640', 'Job'].map(th).join('')}</tr></thead><tbody>${SPACING_TOKENS.map(([n, v, d, t, m, job]) => `<tr>${td(mono(n))}${td(v === 'fixed' ? `<span style="${H.cap}">Fixed</span>` : mono(v))}${[d, t, m].map((x) => td(BAR(x, x === d ? T.ink : T.focus) + mono(x + 'px'))).join('')}${td(esc(job), { color: T.muted })}</tr>`).join('')}</tbody></table>`;
  const ladder = `<div style="${st({ display: 'flex', alignItems: 'flex-end', gap: SP.s24, flexWrap: 'wrap' })}">${[['text', 2], ['group', 4], ['inline', 8], ['list', 8], ['inner', 12], ['cards', 16], ['section', 32], ['page', 32]].map(([n, v]) => `<div style="${st({ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: G.inline })}"><span style="${st({ display: 'flex', gap: v + 'px' })}"><span style="${st({ width: '24px', height: '40px', borderRadius: '6px', background: T.ink })}"></span><span style="${st({ width: '24px', height: '40px', borderRadius: '6px', background: T.ink })}"></span></span>${mono('gap-' + n)}<span style="${H.cap}">${v}px</span></div>`).join('')}</div>`;
  const key = `<div style="${st({ display: 'flex', gap: SP.s16, flexWrap: 'wrap' })}">${[['rgba(242,145,78,0.5)', 'pad-page'], ['rgba(47,93,168,0.35)', 'pad-card'], ['rgba(164,184,106,0.6)', 'pad-bar'], [T.canvas, 'gap-cards (the canvas between cards)']].map(([c, l]) => `<span style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, fontFamily: T.body, fontSize: '12px', color: T.muted })}"><span style="${st({ width: '14px', height: '14px', borderRadius: '3px', background: c, border: '1px solid ' + T.hair2 })}"></span>${esc(l)}</span>`).join('')}</div>`;
  const S = (d) => ({ page: d[0], cards: d[1], card: d[2], bar: d[3] });
  const frames = `<div style="${st({ display: 'flex', gap: SP.s32, alignItems: 'flex-start', flexWrap: 'wrap' })}">${frame('Desktop', 1440, S([32, 16, 16, 24]), { cols: 2, mapTop: false })}${frame('Tablet', 820, S([24, 16, 16, 24]), { cols: 2, mapTop: true })}${frame('Mobile', 390, S([16, 12, 12, 12]), { cols: 1, mapTop: true })}</div>`;
  const rules = `<ul style="${st({ margin: 0, paddingLeft: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inline, fontFamily: T.body, fontSize: '15px', lineHeight: '22px', maxWidth: '900px' })}">
    <li>Pick the token by the job, not the number. Two cards are always <strong style="font-weight:500">gap-cards</strong> apart, even inside a settings page.</li>
    <li>Gaps grow from the inside out: text 2, group 4, inline and list 8, inner 12, cards 16, section 32. An outer gap is never smaller than an inner one.</li>
    <li>Use gap on the parent, not margins on children. Margins are only for the page edge (pad-page) and the save bar.</li>
    <li>Only the layout tokens change per breakpoint (cards, section, page, bar, map, card padding). Gaps inside components stay fixed so controls look the same everywhere.</li>
    <li>Tap targets stay at least 36px tall on every breakpoint; 44px for the mobile menu.</li>
  </ul>`;
  const block = (title, body) => `<section style="${st({ padding: `${SP.s32} 0`, borderTop: '1px solid ' + T.hair, display: 'flex', flexDirection: 'column', gap: SP.s16 })}"><h3 style="${H.h3}">${esc(title)}</h3>${body}</section>`;
  return wrap(head('Kith design system · foundations', 'Spacing and gaps', 'One scale (0, 2, 4, 8, 12, 16, 20, 24, 32, 48, 64) and named tokens for each job. Layout tokens change per breakpoint through CSS variables; component tokens stay fixed.') +
    block('Tokens by breakpoint', table) + block('Gap ladder', ladder) + block('Where they land', key + frames) + block('Rules', rules));
}

// ---------- colour ----------
const ROLES = [
  ['canvas', 'Page floor, map pane'], ['surface', 'Cards'], ['sunken', 'Tracks, tiles, expanded rows'], ['hair', 'Hairlines'], ['hair2', 'Strong hairlines, field borders'],
  ['ink', 'Text, primary buttons'], ['muted', 'Secondary text'], ['dim', 'Captions'], ['mint', 'Marker: offsets, on-switch track'], ['mintDark', 'Links'],
  ['online', 'Online dot'], ['offline', 'Offline dot'], ['critical', 'Errors'], ['warningText', 'Unsaved changes'], ['focus', 'Focus ring'], ['deep', 'Deep island'],
];
const fmtL = (v) => v ? `oklch(${(+v[0]).toFixed(2)} ${(+v[1]).toFixed(3)} ${Math.round(+v[2])})` : '';
function themeColumn(name, label, note) {
  const t = THEMES[name]; const c = t.colors; const ok = t.contrast.filter((r) => r[5]).length;
  const on = (bg) => bg; const ink = c.ink;
  const sw = ([k, job]) => `<div style="${st({ display: 'grid', gridTemplateColumns: '40px minmax(0, 1fr)', gap: G.inner, alignItems: 'center', padding: `${SP.s8} 0`, borderBottom: '1px solid ' + c.hair })}"><span style="${st({ width: '40px', height: '40px', borderRadius: '10px', background: c[k], boxShadow: 'inset 0 0 0 1px ' + c.hair2 })}"></span><span style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, minWidth: 0 })}"><span style="${st({ fontFamily: T.head, fontSize: '13px', fontWeight: 500, color: ink })}">${esc(k)} <span style="${st({ fontFamily: T.mono, fontSize: '12px', fontWeight: 400, color: c.dim })}">${c[k]}</span></span><span style="${st({ fontFamily: T.mono, fontSize: '11px', color: c.dim })}">${fmtL(t.oklch[k])}</span><span style="${st({ fontFamily: T.body, fontSize: '12px', color: c.muted })}">${esc(job)}</span></span></div>`;
  const data = `<div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: G.inline })}">${t.data.map((h, i) => `<div style="${st({ borderRadius: '10px', background: h, padding: SP.s8, boxShadow: 'inset 0 0 0 1px rgba(17,17,17,0.5)', display: 'flex', flexDirection: 'column', gap: G.text })}"><span style="${st({ fontFamily: T.head, fontSize: '12px', fontWeight: 500, color: c.onData })}">data-${i + 1}</span><span style="${st({ fontFamily: T.mono, fontSize: '10px', color: c.onData })}">${h}</span></div>`).join('')}</div>`;
  const tints = t.tints.length ? `<p style="${st({ fontFamily: T.head, fontSize: '13px', fontWeight: 500, color: ink, margin: `${SP.s16} 0 ${SP.s8}` })}">Card tints</p><div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: G.inline })}">${t.tints.map((h) => `<div style="${st({ borderRadius: '10px', background: h, padding: SP.s8, border: '1px solid ' + c.hair })}"><span style="${st({ fontFamily: T.mono, fontSize: '10px', color: c.ink })}">${h}</span></div>`).join('')}</div>` : '';
  const status = Object.entries({ Not: ['stNotFill', 'stNotDot', 'stNotFg', 'Not started'], Prog: ['stProgFill', 'stProgDot', 'stProgFg', 'In progress'], Canc: ['stCancFill', 'stCancDot', 'stCancFg', 'Cancelled'], Done: ['stDoneFill', 'stDoneDot', 'stDoneFg', 'Completed'] }).map(([, [f, d, g, l]]) => `<span style="${st({ display: 'inline-flex', alignItems: 'center', gap: G.inline, height: '26px', padding: `0 ${SP.s12}`, borderRadius: '999px', background: c[f], color: c[g], fontFamily: T.body, fontSize: '12px', fontWeight: 500 })}"><span style="${st({ width: '8px', height: '8px', borderRadius: '50%', background: c[d] })}"></span>${l}</span>`).join('');
  const sample = `<div style="${st({ background: c.surface, border: '1px solid ' + c.hair, borderRadius: '16px', padding: SP.s16, display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${st({ fontFamily: T.head, fontSize: '15px', fontWeight: 500, color: c.ink })}">Kavya Iyer <span style="${st({ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: c.online, verticalAlign: 'top' })}"></span></span><span style="${st({ fontFamily: T.body, fontSize: '13px', color: c.muted })}">Staff Engineer, Build Systems</span><span style="${st({ fontFamily: T.body, fontSize: '12px', color: c.dim })}">Bengaluru · 5:40 AM</span><span style="${st({ display: 'flex', gap: G.inline, marginTop: SP.s4 })}"><span style="${st({ height: '32px', padding: `0 ${SP.s16}`, borderRadius: '999px', background: c.ink, color: c.onInk, display: 'inline-flex', alignItems: 'center', fontFamily: T.head, fontSize: '13px', fontWeight: 500 })}">Ask KavyaLLM</span><span style="${st({ height: '32px', padding: `0 ${SP.s16}`, borderRadius: '999px', border: '1px solid ' + c.ink, color: c.ink, display: 'inline-flex', alignItems: 'center', fontFamily: T.head, fontSize: '13px', fontWeight: 500 })}">View profile</span></span><a style="${st({ fontFamily: T.body, fontSize: '13px', color: c.mintDark })}">#relay-help</a><span style="${st({ fontFamily: T.body, fontSize: '12px', color: c.critical })}">Couldn't reach Confluence.</span></div>`;
  return `<div style="${st({ background: c.canvas, borderRadius: '24px', padding: SP.s24, border: '1px solid ' + c.hair2, display: 'flex', flexDirection: 'column', gap: G.inner, minWidth: 0 })}">
    <div style="${st({ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: G.inline })}"><h3 style="${st({ fontFamily: T.head, fontSize: '20px', fontWeight: 500, margin: 0, color: ink })}">${esc(label)}</h3><span style="${st({ fontFamily: T.body, fontSize: '12px', color: c.stDoneFg, background: c.stDoneFill, padding: `${SP.s2} ${SP.s12}`, borderRadius: '999px', fontWeight: 500 })}">${ok} / ${t.contrast.length} pairs pass AA</span></div>
    <p style="${st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', color: c.muted, margin: 0 })}">${note}</p>
    ${sample}
    <div style="${st({ display: 'flex', flexWrap: 'wrap', gap: G.inline })}">${status}</div>
    <div>${ROLES.map(sw).join('')}</div>
    <p style="${st({ fontFamily: T.head, fontSize: '13px', fontWeight: 500, color: ink, margin: `${SP.s8} 0 0` })}">Data hues (text on them is always onData)</p>${data}${tints}
  </div>`;
}
function contrastTable(name) {
  const rows = THEMES[name].contrast;
  return `<table style="${st({ width: '100%', borderCollapse: 'collapse', background: T.surface })}"><thead><tr>${['Pair', 'Sample', 'Ratio', 'Needs', 'Use'].map(th).join('')}</tr></thead><tbody>${rows.map(([l, f, b, r, need, ok, use]) => `<tr>${td(mono(l))}${td(`<span style="${st({ display: 'inline-flex', alignItems: 'center', height: '24px', padding: `0 ${SP.s12}`, borderRadius: '6px', background: b, color: f, fontFamily: T.body, fontSize: '13px', fontWeight: 500, boxShadow: 'inset 0 0 0 1px rgba(127,127,127,0.25)' })}">Aa</span>`)}${td(mono(r + ':1'), { color: ok ? T.ink : T.critical })}${td(mono(need + ':1'), { color: T.dim })}${td(esc(use), { color: T.muted })}</tr>`).join('')}</tbody></table>`;
}
export function colorSheet() {
  const cols = `<div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: SP.s24, alignItems: 'start' })}">${themeColumn('light', 'Light', 'Default. Warm paper, white cards, colour only in data.')}${themeColumn('dark', 'Dark', 'Warm near-black (OKLCH L 0.17, hue 80). Surfaces step up in lightness, text steps down from L 0.95. Accents are raised in lightness to hold contrast. Inset shadow off.')}${themeColumn('play', 'Play', 'Warmer cream floor. Every card takes a pastel of a data hue (L about 0.94). Text stays ink, so it reads like light mode.')}</div>`;
  const how = `<ul style="${st({ margin: 0, paddingLeft: SP.s20, display: 'flex', flexDirection: 'column', gap: G.inline, fontFamily: T.body, fontSize: '15px', lineHeight: '22px', maxWidth: '980px' })}">
    <li>Every colour is defined in OKLCH in <span style="font-family:'DM Mono',monospace">tools/themes.py</span> and converted to sRGB hex. If a colour falls outside sRGB, chroma is reduced and lightness and hue are kept, so the colour keeps its weight.</li>
    <li>The script checks each text and UI pair against WCAG 2.2 AA (4.5:1 for text, 3:1 for UI marks) and refuses to write the theme if any pair fails.</li>
    <li>Dark mode is not an inversion. Lightness is set per role: surfaces at L 0.17 to 0.26, hairlines at 0.32 to 0.42, text at 0.74 to 0.95. Red, mint and focus blue move up to L 0.72 to 0.84 so they pass on the dark floor.</li>
    <li>Text on a data hue is always onData (near-black in every theme). Data marks carry a 50% ink outline in light and Play so the mark reaches 3:1 against the canvas.</li>
    <li>Status pills put a darker (light theme) or lighter (dark theme) shade of the same hue on its tint, never plain ink.</li>
  </ul>`;
  const block = (title, body) => `<section style="${st({ padding: `${SP.s32} 0`, borderTop: '1px solid ' + T.hair, display: 'flex', flexDirection: 'column', gap: SP.s16 })}"><h3 style="${H.h3}">${esc(title)}</h3>${body}</section>`;
  return wrap(head('Kith design system · foundations', 'Colour: light, dark and Play', 'Three themes from one set of roles. Defined in OKLCH, shipped as hex, every pair checked for contrast.') +
    block('Themes', cols) + block('How the themes are built', how) +
    block('Contrast: dark', contrastTable('dark')) + block('Contrast: Play', contrastTable('play')));
}
