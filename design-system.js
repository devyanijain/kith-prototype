// Kith design system page (#/design-system). Every component, by tier, rendered from the same code the app uses,
// in all three modes (light, dark, play). Names follow the convention on the "Variants and naming" page.
import * as C from './components.js';
import { PEOPLE, PROJECTS, ME } from './data.js';
const { T, H, st, esc, icon, G, SP } = C;

const MODES = ['light', 'dark', 'play'];
const PID = 'PRJ02', PERSON = 'p017', OFF = Object.keys(PEOPLE).find((k) => !PEOPLE[k].online);
const TEAM = PEOPLE[PERSON].team;

// Render the same markup once per mode: switch the theme, render, switch back. Each panel paints its own canvas.
function inModes(render, { stack = false } = {}) {
  const back = T.theme || 'light'; const out = [];
  for (const m of MODES) { C.setTheme(m); out.push(`<div class="k-ds-mode" style="${st({ background: T.canvas, color: T.ink, border: '1px solid ' + T.hair, borderRadius: '16px', padding: SP.s20, display: 'flex', flexDirection: 'column', gap: SP.s12, minWidth: 0 })}"><span style="${st({ fontFamily: T.mono, fontSize: '11px', color: T.dim, textTransform: 'uppercase', letterSpacing: '0.04em' })}">${m}</span><div inert style="${st({ display: 'flex', flexDirection: 'column', gap: SP.s16, minWidth: 0 })}">${render()}</div></div>`); }
  C.setTheme(back);
  return `<div style="${st({ display: 'grid', gridTemplateColumns: stack ? 'minmax(0, 1fr)' : 'repeat(3, minmax(0, 1fr))', gap: SP.s16 })}">${out.join('')}</div>`;
}
// A labelled row of examples inside a mode panel.
const row = (label, html) => `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, minWidth: 0 })}"><span style="${st({ fontFamily: T.mono, fontSize: '11px', color: T.dim })}">${esc(label)}</span><div style="${st({ display: 'flex', gap: G.inline, flexWrap: 'wrap', alignItems: 'center', minWidth: 0 })}">${html}</div></div>`;
// Sheets and menus are fixed overlays in the app; here they sit in place.
const inPlace = (html) => html.replace(/position: fixed;/g, 'position: relative;').replace(/visibility: hidden;/g, '').replace(/position: absolute; top: 16px; right: 16px; bottom: 16px;/g, 'position: relative;').replace('<div class="k-sheet-scrim" data-action="sheet-close"></div>', '').replace('class="k-sheet"', 'class="k-ds-sheet"');

const VARIANTS = ['primary', 'secondary', 'tertiary', 'ghost', 'danger'];
const STATES = ['default', 'hover', 'pressed', 'focus', 'disabled'];

// The catalogue. name: canonical PascalCase name. code: the function in components.js. props: Property → values.
export const CATALOG = [
  // ---- Atoms ----
  { id: 'button', tier: 'Atoms', name: 'Button', code: 'Button (btn)', use: 'One action. Primary for the one main action in a view; secondary for supporting actions; tertiary for cancel and retry; ghost for quiet actions; danger for destructive ones. Primary always sits to the right of secondary.',
    props: [['variant', 'primary · secondary · tertiary · ghost · danger'], ['size', 'md (40px) · sm (32px)'], ['state', 'default · hover · pressed · focus · disabled'], ['hasIcon', 'iconLeading · iconTrailing']],
    render: () => VARIANTS.map((v) => row(v, STATES.map((s) => C.Button(s[0].toUpperCase() + s.slice(1), { kind: v, small: true, state: s === 'disabled' ? '' : s, disabled: s === 'disabled' })).join(''))).join('') + row('size md · with icon', C.Button('Add document', { kind: 'secondary', iconL: icon.upload(16) }) + C.Button('Send', { iconR: icon.send(16) })) },
  { id: 'icon-button', tier: 'Atoms', name: 'IconButton', code: 'IconButton (iconBtn)', use: 'An action shown only as an icon, always with an accessible label. Plain has no background, for toolbars inside cards.',
    props: [['variant', 'default · plain'], ['size', '40 · 32 · 28'], ['state', 'default · disabled']],
    render: () => row('default', C.IconButton(icon.info(20), 'About') + C.IconButton(icon.refresh(18), 'Reset the view') + C.IconButton(icon.expand(18), 'Expand')) + row('plain', C.IconButton(icon.close(18), 'Close', { plain: true }) + C.IconButton(icon.more(16), 'More', { size: 32, plain: true }) + C.IconButton(icon.eye(16), 'View', { size: 32, plain: true })) },
  { id: 'pill', tier: 'Atoms', name: 'Pill', code: 'Pill (pill)', use: 'A compact label or link: sources, topics, table labels. Not a toggle (use Chip).',
    props: [['variant', 'outline · soft · line · tint · filled'], ['size', 'md (32px) · sm (28px)'], ['hasIcon', 'iconLeading · iconTrailing']],
    render: () => ['outline', 'soft', 'line', 'tint', 'filled'].map((k) => row(k, C.Pill('Relay 2.0', { kind: k }) + C.Pill('Slack', { kind: k, small: true, iconL: C.logo('slack', 14) }))).join('') },
  { id: 'chip', tier: 'Atoms', name: 'Chip', code: 'Chip (chip)', use: 'One choice in a filter row, such as label tabs or timeline ranges.', props: [['state', 'default · selected']],
    render: () => row('default · selected', C.Chip('All', { active: true }) + C.Chip('Relay 2.0') + C.Chip('Process')) },
  { id: 'label', tier: 'Atoms', name: 'Label · AccessPill', code: 'Label (label) · AccessPill (accessPill)', use: 'Document labels and access groups in tables. Same chip; access adds a lock. "Everyone" is plain text.',
    props: [['type', 'label · access · everyone']], render: () => row('label', C.Label('Relay 2.0') + C.Label('Decisions')) + row('access', C.AccessPill('Leads group') + C.AccessPill('Everyone')) },
  { id: 'status-pill', tier: 'Atoms', name: 'StatusPill', code: 'StatusPill (statusPill)', use: 'A project status, shown only in the project header.', props: [['status', 'not-started · in-progress · completed · cancelled']],
    render: () => row('status', Object.keys(C.STATUS).map((k) => C.StatusPill(k)).join('')) },
  { id: 'status-dot', tier: 'Atoms', name: 'StatusDot', code: 'StatusDot (onlineDot)', use: 'Online or offline, right after a name at its top corner.', props: [['state', 'online · offline']],
    render: () => row('online · offline', `<span style="${H.h4}">${esc(PEOPLE[PERSON].name)}${C.StatusDot(PERSON)}</span><span style="${H.h4}">${esc(PEOPLE[OFF].name)}${C.StatusDot(OFF)}</span>`) },
  { id: 'avatar', tier: 'Atoms', name: 'Avatar', code: 'Avatar (avatar)', use: 'A person: initials on their team colour, or their photo.', props: [['size', '24 · 36 · 40 · 56']],
    render: () => row('sizes', [24, 36, 40, 56].map((s) => C.Avatar(PERSON, s)).join('')) },
  { id: 'switch', tier: 'Atoms', name: 'Switch', code: 'Switch (switchControl)', use: 'Turns one setting on or off. The knob slides; the track fades.', props: [['state', 'off · on'], ['size', 'md · sm']],
    render: () => row('off · on', C.Switch({ on: false, label: 'Off' }) + C.Switch({ on: true, label: 'On' })) },
  { id: 'text-field', tier: 'Atoms', name: 'TextField', code: 'TextField (field)', use: 'Every text input: label above, 40px field. Hint and error sit under it.', props: [['state', 'default · filled · error'], ['hasHint', 'true · false']],
    render: () => C.TextField('Name', '', { placeholder: 'Battery safety reviewers' }) + C.TextField('Email', 'nisha.v@aster.uk', { hint: 'Synced from Workday.' }) + C.TextField('Server URL', 'relay', { error: 'Start with https://' }) },
  { id: 'swatch', tier: 'Atoms', name: 'Swatch · IconTile · Skeleton', code: 'Swatch · IconTile · Skeleton', use: 'A colour mark for a team or department; the 40px sunken tile beside contact and time rows; a loading bar.', props: [['type', 'swatch · iconTile · skeleton']],
    render: () => row('swatch', C.Swatch('#E8DE5A', 14) + C.Swatch('#F08A4B', 14)) + row('iconTile', C.IconTile(icon.pin(20)) + C.IconTile(icon.clock(20)) + C.IconTile(C.logo('slack', 20))) + row('skeleton', `<div style="width:100%;display:flex;flex-direction:column;gap:${G.inline}">${C.Skeleton('80%')}${C.Skeleton('60%')}</div>`) },
  { id: 'icons', tier: 'Atoms', name: 'Icon', code: 'icon.<name>(size)', use: 'One line family: 24 grid, 1.5 stroke, round caps. Sizes 14 · 16 · 18 · 20.', props: [['size', '14 · 16 · 18 · 20']],
    render: () => `<div style="display:flex;flex-wrap:wrap;gap:${SP.s12};color:${T.ink}">${Object.keys(icon).map((k) => `<span title="${k}" style="display:inline-flex">${icon[k](20)}</span>`).join('')}</div>` },
  // ---- Molecules ----
  { id: 'segmented', tier: 'Molecules', name: 'SegmentedControl', code: 'SegmentedControl (segmented)', use: 'Two to four views of the same thing; the ink thumb slides to the choice.', props: [['type', 'text · iconOnly'], ['size', 'md (36px) · sm (28px)']],
    render: () => row('iconOnly', C.SegmentedControl([{ key: '3d', icon: icon.cube(18), label: '3D' }, { key: '2d', icon: icon.orbit(18), label: 'Circle chart' }], '3d', { iconOnly: true, aria: 'View' })) + row('text sm', C.SegmentedControl([{ key: 'Allow', label: 'Allow' }, { key: 'Restrict', label: 'Restrict' }], 'Allow', { size: 'sm', aria: 'Rule' })) },
  { id: 'toggle-button', tier: 'Molecules', name: 'ToggleButton · ZoomControl', code: 'ToggleButton · ZoomControl', use: 'Map controls in the same white shell: play or pause, zoom out and in.', props: [['state', 'off · on · disabled']],
    render: () => row('toggle', C.ToggleButton({ label: 'Pause', icon: icon.pause(18) }) + C.ToggleButton({ label: 'Play', icon: icon.play(18), disabled: true })) + row('zoom', C.ZoomControl()) },
  { id: 'search-field', tier: 'Molecules', stack: true, name: 'SearchField', code: 'SearchField (searchField)', use: 'The question bar: 1.5px ink border, magnifier submit on the right.', props: [['size', 'lg (48px) · md (44px)'], ['state', 'default · focus']],
    render: () => C.SearchField({ id: 'ds-s1', placeholder: 'Ask about anyone or anything at Aster…' }) + C.SearchField({ id: 'ds-s2', size: 'md', value: 'Who owns Relay 2.0?', focus: true }) },
  { id: 'question-pill', tier: 'Molecules', name: 'QuestionPill · QuestionList', code: 'QuestionPill · QuestionList', use: 'Suggested questions under a chat answer, stacked. Secondary text; ink on hover.', props: [['alignment', 'start · center']],
    render: () => C.QuestionList(['What is Anika working on?', 'How do I reach Anika?']) },
  { id: 'person-row', tier: 'Molecules', stack: true, name: 'PersonRow · TeamRow', code: 'PersonRow (personRow) · TeamRow (teamRow)', use: 'A person or team in a list. The whole row opens the page; a trailing action sits left of the chevron.', props: [['hasTrail', 'true · false'], ['hasDivider', 'true · false']],
    render: () => `<ul style="list-style:none;margin:0;padding:0">${C.PersonRow(PERSON, { sub: 'Prefers Slack', trail: C.Button('Ask AnikaLLM', { small: true, iconL: icon.sparkle(14) }) })}${C.PersonRow(OFF, { sub: 'Peer' })}</ul>${C.TeamRow(TEAM, { meta: 'Your team' })}` },
  { id: 'reference-row', tier: 'Molecules', stack: true, name: 'ReferenceRow', code: 'ReferenceRow (refRow)', use: 'A cited message, email, doc or link. Diagonal arrow on the far right.', props: [['hasMark', 'true · false'], ['hasDivider', 'true · false']],
    render: () => `<ul style="list-style:none;margin:0;padding:0">${C.ReferenceRow('Who owns Relay now?', '#relay-help · Nov 20, 2026', false, 48, C.logo('slack', 16))}${C.ReferenceRow('Benchbook booking guide', 'Confluence · Nov 10, 2026', true, 48)}</ul>` },
  { id: 'tiles', tier: 'Molecules', name: 'PersonTile · TeamTile', code: 'PersonTile · TeamTile', use: 'People and teams in a carousel row.', props: [['caption', 'relationship · none']],
    render: () => `<div style="display:flex;gap:${SP.s16}">${C.PersonTile(PERSON, 'Peer')}${C.TeamTile(TEAM)}</div>` },
  { id: 'pagination', tier: 'Molecules', name: 'Pagination', code: 'Pagination (pagerArrows) · PaginationDots (pagerDots)', use: 'Arrows either side of a carousel, dots under it. Disabled arrows use the shared disabled variant.', props: [['state', 'enabled · disabled'], ['position', 'header · sides']],
    render: () => row('first page · middle', C.Pagination({ key: 'ds', page: 1, total: 3 }) + C.Pagination({ key: 'ds2', page: 2, total: 3 })) + row('dots', C.PaginationDots({ key: 'ds', page: 2, total: 3, always: true })) },
  { id: 'choice', tier: 'Molecules', stack: true, name: 'ChoicePills · SwitchRow · MoreButton', code: 'ChoicePills · SwitchRow · MoreButton', use: 'Pick one option; a labelled setting with a switch; show more items in a list.', props: [['type', 'choice · switchRow · more']],
    render: () => C.ChoicePills('ds-fs', ['Small', 'Default', 'Large'], 'Default') + C.SwitchRow('Reduce motion', false, 'Turns off map rotation and panel slides.') + C.MoreButton('ds', 3, false) },
  { id: 'save-bar', tier: 'Molecules', stack: true, name: 'SaveBar', code: 'SaveBar (saveBarHTML)', use: 'Cancel then Save at the bottom right of a settings page; "Unsaved changes" appears on the left.', props: [['state', 'clean · dirty']],
    render: () => C.SaveBar(false).replace('position: sticky;', '') + C.SaveBar(true).replace('position: sticky;', '') },
  { id: 'menu', tier: 'Molecules', name: 'Menu', code: 'Menu (popMenu)', use: 'Row actions and choices. Pinned under the button that opened it; drawn outside scrolling tables.', props: [['hasIcon', 'true · false']],
    render: () => inPlace(C.Menu('ds-menu', [['Rename', 'x', icon.edit(16)], ['Delete', 'y', icon.close(16)]])) },
  // ---- Organisms ----
  { id: 'card', tier: 'Organisms', name: 'Card', code: 'Card (card)', use: 'Every bento cell: heading section and content section, 20px radius, fits content up to 450px.', props: [['span', 'half · full'], ['tone', 'default · marked']], stack: true,
    render: () => C.Card('Your team', C.TeamRow(TEAM, { meta: 'HMI & UX' }), { span: 'full' }) },
  { id: 'summary-card', tier: 'Organisms', name: 'SummaryCard', code: 'SummaryCard (aiSummary)', use: 'Always the first card: the question in grey, then the answer.', props: [['label', 'AI summary · Not enough to answer']], stack: true,
    render: () => C.SummaryCard({ q: 'Who owns Relay 2.0?', a: 'Kavya Iyer has run Relay day to day since the September reorg.', sources: 7 }) },
  { id: 'contact-card', tier: 'Organisms', name: 'ContactCard · TimeAndLocationCard', code: 'ContactCard · TimeAndLocationCard', use: 'How and when to reach someone. Call is disabled when no phone is shared.', props: [['emphasis', 'true · false']], stack: true,
    render: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:${SP.s16}">${C.TimeAndLocationCard(PERSON, { span: 'auto' })}${C.ContactCard(PERSON, { span: 'auto' })}</div>` },
  { id: 'people-card', tier: 'Organisms', name: 'PeopleCard · ReferencesCard', code: 'PeopleCard (pocCard) · ReferencesCard', use: 'Point of contact with Ask [Name]LLM in the row, then more people; references grouped by tool.', props: [['span', 'half · full']], stack: true,
    render: () => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:${SP.s16}">${C.PeopleCard(PID, { span: 'auto' })}${C.ReferencesCard(PID, { span: 'auto' })}</div>` },
  { id: 'timeline', tier: 'Organisms', name: 'Timeline', code: 'Timeline (timeline)', use: 'Milestones over a range. Labels never overlap; the full name is on hover and in the details.', props: [['size', 'full · compact'], ['range', '1W · 1M · 6M · 1Y']], stack: true,
    render: () => C.Timeline(PID, {}) },
  { id: 'teams-involved', tier: 'Organisms', name: 'TeamsInvolvedCard', code: 'TeamsInvolvedCard (teamsInvolved)', use: 'Team tiles in a carousel; arrows and dots always shown.', props: [['span', 'half · full']], stack: true,
    render: () => C.TeamsInvolvedCard(PROJECTS[PID].teams, { span: 'full' }) },
  { id: 'sheet', tier: 'Organisms', name: 'Sheet', code: 'Sheet (sheet)', use: 'Slides in on the right for a source, a message, a document or a short form. Esc closes it.', props: [['type', 'source · compose · document · form']],
    render: () => inPlace(C.sourceSheet('Kavya: Me since the September reorg.', '#relay-help · Nov 20, 2026', 'Slack')) },
  { id: 'org-tree', tier: 'Organisms', name: 'OrgTree', code: 'OrgTree (orgTree)', use: 'The answer\'s team, one row per person: name with status dot, role, then city · time · zone. No hover card.', props: [['state', 'default · selected']],
    render: () => `<div style="max-width:320px">${C.OrgTree(PERSON)}</div>` },
  { id: 'map-3d', tier: 'Organisms', name: 'Map3D', code: 'Map3D (map3d)', use: 'The home map: department halos, shared-project arcs, keyboard turning and focus.', props: [['state', 'default · department hover · focus']],
    render: () => C.Map3D([], 0.6, 320, {}) },
];

const TIERS = ['Atoms', 'Molecules', 'Organisms'];
const PAGES = [['overview', 'Overview'], ['naming', 'Variants and naming'], ['color', 'Color'], ['type', 'Type'], ['spacing', 'Spacing and shape']];

const navLink = (id, label, active) => `<a href="#/design-system/${id}" aria-current="${active ? 'page' : 'false'}" class="k-navitem" style="${st({ display: 'block', padding: `${SP.s8} ${SP.s12}`, borderRadius: '10px', textDecoration: 'none', fontFamily: T.body, fontSize: '13px', lineHeight: '20px', color: active ? T.ink : T.muted, background: active ? T.surface : 'transparent', border: '1px solid ' + (active ? T.hair : 'transparent'), fontWeight: active ? 500 : 400 })}">${esc(label)}</a>`;
const navGroup = (title, items, cur, strong = false) => `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.text })}"><p style="${st({ fontFamily: T.mono, fontSize: strong ? '12px' : '11px', fontWeight: strong ? 500 : 400, color: strong ? T.ink : T.dim, textTransform: 'uppercase', letterSpacing: '0.04em', margin: `${SP.s16} ${SP.s12} ${SP.s4}` })}">${title}</p>${[...items].sort((a, b) => a[1].localeCompare(b[1])).map(([id, label]) => navLink(id, label, id === cur)).join('')}</div>`;

const propTable = (props) => `<table style="${st({ borderCollapse: 'collapse', fontFamily: T.body, fontSize: '13px', width: '100%', maxWidth: '760px' })}"><thead><tr>${['Property', 'Values'].map((h) => `<th style="${st({ textAlign: 'left', padding: `${SP.s8} ${SP.s12}`, borderBottom: '1px solid ' + T.hair2, fontWeight: 500 })}">${h}</th>`).join('')}</tr></thead><tbody>${props.map(([p, v]) => `<tr><td style="${st({ padding: `${SP.s8} ${SP.s12}`, borderBottom: '1px solid ' + T.hair, fontFamily: T.mono, fontSize: '12px' })}">${esc(p)}</td><td style="${st({ padding: `${SP.s8} ${SP.s12}`, borderBottom: '1px solid ' + T.hair })}">${esc(v)}</td></tr>`).join('')}</tbody></table>`;

function componentPage(c) {
  const figma = `${c.name.split(' · ')[0]} / ${c.props.map(([p]) => p[0].toUpperCase() + p.slice(1)).join(' / ')} / Mode`;
  return `<header style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, marginBottom: SP.s24 })}"><span style="${H.cap}">${c.tier}</span><h2 style="${H.h2}">${esc(c.name)}</h2><p style="${st({ ...{}, maxWidth: '760px' })};${H.b1}">${esc(c.use)}</p>
    <p style="${H.b2m}">Code: <code style="${st({ fontFamily: T.mono, fontSize: '12px' })}">${esc(c.code)}</code> · Figma: <code style="${st({ fontFamily: T.mono, fontSize: '12px' })}">${esc(figma)}</code></p></header>
    <h3 style="${H.h3};margin:0 0 ${SP.s12}">Properties</h3>${propTable(c.props)}
    <h3 style="${H.h3};margin:${SP.s32} 0 ${SP.s12}">In every mode</h3>${inModes(c.render, { stack: c.stack })}`;
}

const tokenRows = [['color.text.primary', 'T.ink'], ['color.text.secondary', 'T.muted'], ['color.text.tertiary', 'T.dim'], ['color.bg.canvas', 'T.canvas'], ['color.bg.surface', 'T.surface'], ['color.bg.sunken', 'T.sunken'], ['color.border.subtle', 'T.hair'], ['color.border.strong', 'T.hair2'], ['color.accent.mint', 'T.mint'], ['color.status.online', 'T.online'], ['color.status.offline', 'T.offline'], ['color.feedback.critical', 'T.critical'], ['color.focus', 'T.focus']];
function foundation(id) {
  if (id === 'color') return `<header style="margin-bottom:${SP.s24}"><span style="${H.cap}">Foundations</span><h2 style="${H.h2}">Color</h2><p style="${H.b1};max-width:760px">Semantic tokens say what a colour is for. Each resolves to a different value per mode.</p></header>` +
    inModes(() => tokenRows.map(([n, k]) => { const v = T[k.slice(2)]; return `<div style="${st({ display: 'flex', alignItems: 'center', gap: G.inner })}"><span style="${st({ width: '32px', height: '32px', borderRadius: '8px', background: v, border: '1px solid ' + T.hair, flex: 'none' })}"></span><span style="${st({ display: 'flex', flexDirection: 'column', minWidth: 0 })}"><span style="${st({ fontFamily: T.mono, fontSize: '12px', color: T.ink })}">${n}</span><span style="${st({ fontFamily: T.mono, fontSize: '11px', color: T.dim })}">${k} · ${esc(String(v))}</span></span></div>`; }).join(''));
  if (id === 'type') return `<header style="margin-bottom:${SP.s24}"><span style="${H.cap}">Foundations</span><h2 style="${H.h2}">Type</h2><p style="${H.b1};max-width:760px">Headings in Plus Jakarta Sans, body in DM Sans, numbers and dates in DM Mono. Token: type.&lt;role&gt;.&lt;size&gt;.</p></header>` +
    inModes(() => [['type.heading.1 (H.h1)', H.h1, 'Components'], ['type.heading.2 (H.h2)', H.h2, 'Good afternoon'], ['type.heading.3 (H.h3)', H.h3, 'Relay 2.0'], ['type.heading.4 (H.h4)', H.h4, 'Point of contact'], ['type.body.md (H.b1)', H.b1, 'Kavya has run Relay since September.'], ['type.body.sm (H.b2)', H.b2, 'Engineering Fleet Coordinator'], ['type.body.sm.secondary (H.b2m)', H.b2m, 'Newark · 2:10 PM · PST'], ['type.caption (H.cap)', H.cap, 'AI summary · 7 sources']].map(([n, s, t]) => row(n, `<span style="${s}">${t}</span>`)).join(''));
  return `<header style="margin-bottom:${SP.s24}"><span style="${H.cap}">Foundations</span><h2 style="${H.h2}">Spacing and shape</h2><p style="${H.b1};max-width:760px">Primitive spacing is numbered (space.8 = 8px). Semantic gaps name the job. Every padding, margin and gap uses one of these.</p></header>` +
    propTable([['space.2 · .4 · .8 · .12 · .16 · .20 · .24 · .32 · .48 · .64', 'SP.s2 … SP.s64 · CSS --k-s2 … --k-s64'], ['space.text (2)', 'G.text: between stacked text lines'], ['space.group (4)', 'G.group: inside a control group, between chips in a cell'], ['space.inline (8)', 'G.inline: icon to label, pill to pill'], ['space.list (8)', 'G.list: between rows'], ['space.inner (12)', 'G.inner: between blocks inside a card'], ['space.cards (16)', 'G.cards: between cards'], ['space.section (32)', 'G.section: between page sections'], ['radius.card (20) · radius.tile (16) · radius.field (10) · radius.pill (999)', 'surface() kinds and controls'], ['elevation.card · .tile · .outline · .marked · .menu · .sunken · .dashed · .ink · .deep · .hero · .line · .bubble', 'surface(kind)']]) +
    `<h3 style="${H.h3};margin:${SP.s32} 0 ${SP.s12}">Surfaces in every mode</h3>` + inModes(() => ['card', 'tile', 'outline', 'marked', 'menu', 'sunken', 'dashed', 'ink'].map((k) => `<div style="${st({ ...C.surface(k), padding: SP.s12, fontFamily: T.mono, fontSize: '12px' })}">elevation.${k}</div>`).join(''));
}
const overview = () => `<header style="${st({ display: 'flex', flexDirection: 'column', gap: G.inline, marginBottom: SP.s24 })}"><span style="${H.cap}">Kith · Aster Motors</span><h2 style="${H.h2}">Design System</h2><p style="${H.b1}">As per need basis only</p></header>
  <p style="${H.b1};max-width:760px">Every piece of Kith is built from these parts, rendered here from the same code the app runs, in light, dark and play. Foundations are the tokens. Atoms are single controls, molecules combine atoms, organisms are whole cards and views.</p>
  <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:${SP.s16};margin-top:${SP.s24}">${TIERS.map((t) => `<a href="#/design-system/${CATALOG.find((c) => c.tier === t).id}" style="${st({ ...C.surface('card'), padding: SP.s20, textDecoration: 'none', color: T.ink, display: 'flex', flexDirection: 'column', gap: G.inline })}"><span style="${H.h3}">${t}</span><span style="${H.b2m}">${CATALOG.filter((c) => c.tier === t).length} components</span></a>`).join('')}</div>`;
const naming = () => `<header style="margin-bottom:${SP.s24}"><span style="${H.cap}">Guidelines</span><h2 style="${H.h2}">Variants and naming</h2><p style="${H.b1};max-width:760px">Names say what a thing is, never where it is used. Broad to specific; modifiers last.</p></header>
  <h3 style="${H.h3};margin:0 0 ${SP.s12}">Components</h3>${propTable([['Format', 'Singular noun, PascalCase: Button, PersonRow, SummaryCard. Code uses the same name.'], ['Tier', 'Atoms (one control) · Molecules (atoms together) · Organisms (cards and views). Tiers organise this page; they are not part of the name.'], ['Figma', 'Component / Variant / Size / State / Mode, e.g. Button / Secondary / Small / Disabled / Dark']])}
  <h3 style="${H.h3};margin:${SP.s32} 0 ${SP.s12}">Properties and values</h3>${propTable([['variant', 'primary · secondary · tertiary · ghost · danger (buttons); outline · soft · line · tint · filled (pills)'], ['size', 'sm · md · lg'], ['state', 'default · hover · pressed · focus · disabled · selected (one list everywhere; "active" and "on" are not used)'], ['mode', 'light · dark · play'], ['booleans', 'has… or show…: hasIcon, hasDivider, hasTrail'], ['format', 'Property=Value in Figma (Variant=Secondary, Size=Small)']])}
  <h3 style="${H.h3};margin:${SP.s32} 0 ${SP.s12}">Tokens</h3>${propTable([['Pattern', 'category.property.variant.state, e.g. color.text.secondary, color.bg.surface, space.inline'], ['Primitive', 'Raw values, numbered, no intent: space.8, radius.20'], ['Semantic', 'Named for the job, point at primitives: space.inline → space.8; color.border.subtle'], ['Mapping', 'T.ink → color.text.primary · T.muted → color.text.secondary · T.dim → color.text.tertiary · T.hair → color.border.subtle · T.hair2 → color.border.strong · T.sunken → color.bg.sunken · G.inline → space.inline · surface(\'menu\') → elevation.menu']])}`;

export function designSystemPage(sel = 'overview', { menuOpen = false, searchOpen = false } = {}) {
  const c = CATALOG.find((x) => x.id === sel);
  const main = c ? componentPage(c) : sel === 'naming' ? naming() : ['color', 'type', 'spacing'].includes(sel) ? foundation(sel) : overview();
  const nav = `<nav aria-label="Design system" class="k-snav" style="${st({ width: '248px', flex: 'none', borderRight: '1px solid ' + T.hair, padding: `${SP.s24} ${SP.s16}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: G.text })}">
    <p style="${st({ fontFamily: T.head, fontSize: '20px', fontWeight: 500, margin: `0 ${SP.s12} ${SP.s4}`, color: T.ink })}">Design System</p><p style="${H.cap};margin:0 ${SP.s12}">As per need basis only</p>
    ${navGroup('Guidelines', PAGES.slice(0, 2), sel)}${navGroup('Foundations', PAGES.slice(2), sel)}${TIERS.map((t) => navGroup(t, CATALOG.filter((x) => x.tier === t).map((x) => [x.id, x.name]), sel, true)).join('')}</nav>`;
  return `<div class="k-app" style="${st({ width: '100%', minHeight: '100vh', display: 'flex', flexDirection: 'column', background: T.canvas, color: T.ink, fontFamily: T.body })}">${C.topBar({ page: 'design-system', menuOpen, searchOpen })}<div class="k-split" style="${st({ flex: 1, display: 'flex' })}">${nav}<main id="k-ds" style="${st({ flex: 1, minWidth: 0, padding: `${SP.s32} ${SP.s48} ${SP.s64}`, boxSizing: 'border-box' })}">${main}</main></div></div>`;
}
