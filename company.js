// Company answers: three layout options for Devyani to choose from.
// Every option uses the same building blocks: hub contact, values, news, calendar, announcements, tool cards.
// Content comes from aster-data.json (company, rules with dates, Slack threads); tool names are placeholders to confirm.
import * as C from './components.js';
import { COMPANY, PEOPLE, TEAMS, RAW_DATA as RAW, TODAY } from './data.js';
const { T, H, G, SP, st, esc, icon, card, aiSummary, bento } = C;

const I = (d, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const TI = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M9 11h6M12 8v6"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  wallet: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M16 14.5h2"/>',
  book: '<path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M5 16a4 4 0 0 1 4-4h10"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 19h18"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  learn: '<path d="M3 9l9-5 9 5-9 5z"/><path d="M7 11v5c3 2 7 2 10 0v-5"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3z"/><circle cx="7.5" cy="13" r="1"/><circle cx="16.5" cy="13" r="1"/>',
  plane: '<path d="M10 14l-6 2v-2l6-4V5a2 2 0 0 1 4 0v5l6 4v2l-6-2v4l2 2h-8l2-2z"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>',
  people: '<circle cx="9" cy="9" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3 19c.8-3 3.2-4.5 6-4.5s5.2 1.5 6 4.5M15 15.5c2.6-.4 4.8.8 6 3.5"/>',
  megaphone: '<path d="M4 10v4h3l8 4V6l-8 4z"/><path d="M18 9.5a3.5 3.5 0 0 1 0 5"/>',
  news: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
};
const tileIcon = (k, s = 20) => I(TI[k], s);

// ---------- data ----------
const people = Object.values(TEAMS).find((t) => t.id === 'po-hrbp') || {};
export const HUB = {
  name: 'Aster Hub', url: 'hub.aster.uk', what: 'The intranet: handbook, policies, org news and every tool below.',
  slack: '#aster-all', help: people.channel || '#people-partners', email: 'people@aster.uk', owner: 'p009',
};
export const VALUES = [
  // Mission sentence written for the demo from the tagline; confirm or replace.
  { name: 'Mission', text: 'We build electric cars that keep getting better after they leave the plant, starting from the first line of code.', sub: `"${COMPANY.tagline}" · Founded ${COMPANY.founded} · ${COMPANY.headquarters}` },
  ...COMPANY.values.map((v) => ({ name: v.name, text: v.meaning })),
];
// Tool cards. tool = the system behind it (placeholders to confirm with Devyani).
export const TOOLS = [
  { key: 'mission', title: 'Mission & values', tool: 'aster.uk', icon: 'globe' },
  { key: 'health', title: 'Health benefits', tool: 'Benefits portal', icon: 'heart' },
  { key: 'leave', title: 'Request leave', tool: 'Workday', icon: 'calendar' },
  { key: 'pay', title: 'Pay and payslips', tool: 'Workday', icon: 'wallet' },
  // suggested
  { key: 'handbook', title: 'Employee handbook', tool: 'Aster Hub', icon: 'book', suggested: true },
  { key: 'it', title: 'IT help and laptops', tool: 'IT service desk', icon: 'laptop', suggested: true },
  { key: 'expenses', title: 'Expenses', tool: 'Expense tool', icon: 'receipt', suggested: true },
  { key: 'learning', title: 'Learning and onboarding', tool: 'Workday Learning', icon: 'learn', suggested: true },
  { key: 'fleet', title: 'Book an engineering car', tool: 'Benchbook', icon: 'car', suggested: true },
  { key: 'travel', title: 'Travel to another site', tool: 'Travel desk', icon: 'plane', suggested: true },
  { key: 'security', title: 'Security training', tool: 'Aster Hub', icon: 'shield', suggested: true },
  { key: 'directory', title: 'Who works where', tool: 'Kith', icon: 'people', suggested: true },
];
const d8 = (s) => new Date(s + 'T12:00:00Z');
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const md = (s) => `${MON[d8(s).getUTCMonth()]} ${d8(s).getUTCDate()}`;
// Calendar: dated company-wide windows from the rules, plus the Vela launch.
export const CALENDAR = [
  ...RAW.rules.filter((r) => r.time_window && r.time_window.start && r.time_window.end >= TODAY).map((r) => ({ start: r.time_window.start, end: r.time_window.end, title: r.time_window.label, where: r.scope })),
  { start: '2027-01-15', end: null, title: 'Aster Vela launch window opens', where: 'Q1 2027 · Midsize electric sedan, MY28' },
].sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);
// News: company-level product and site facts.
export const NEWS = [
  { title: 'Aster Vela is launching in Q1 2027', body: 'The MY28 midsize sedan is in its final software freeze at Plant 1.', date: '2026-11-02', tag: 'Product' },
  { title: 'Aster Lyra enters development', body: 'The MY29 compact SUV moves from concept to engineering.', date: '2026-10-14', tag: 'Product' },
  { title: 'Six sites, one release calendar', body: 'San Francisco, Newark, Casa Grande, Munich, Coventry and Bengaluru now share one OTA calendar.', date: '2026-09-30', tag: 'Company' },
];
// Announcements: from Slack threads that affect many people.
export const ANNOUNCEMENTS = [
  { title: 'Holiday OTA freeze starts Dec 15', by: 'p011', channel: '#ota-release', date: '2026-11-18', body: 'Last customer wave goes out Dec 11. Safety and security fixes only until Jan 5.' },
  { title: 'Kavya Iyer now runs Relay', by: 'p021', channel: '#relay-help', date: '2026-11-20', body: 'Since the September reorg. Tomás Ferreira stays the escalation point.' },
  { title: 'Plant 1 holiday shutdown', by: 'p004', channel: '#plant1-line-software', date: '2026-11-24', body: 'Dec 21 to Jan 4. Line software changes wait until the restart.' },
  { title: 'Welcome to this week\'s new hires', by: 'p027', channel: '#new-hires', date: '2026-11-30', body: 'Say hi to Nisha Varma, Product Designer on HMI & UX.' },
];

// ---------- blocks ----------
const tile = (k, size = 40, r = 12) => `<span style="${st({ width: size + 'px', height: size + 'px', borderRadius: r + 'px', background: T.sunken, color: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' })}">${tileIcon(k, Math.round(size * 0.5))}</span>`;
const arrow = `<span class="k-ref-arrow" aria-hidden="true" style="${st({ color: T.dim, display: 'flex' })}">${icon.arrowUR(18)}</span>`;
const kicker = (t) => `<span style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', fontWeight: 500, color: T.dim })}">${esc(t)}</span>`;

// Tool card: icon tile top left, diagonal arrow top right, title, the tool it opens.
export const toolCard = (t, { compact = false, highlight = false } = {}) => `<a href="#" class="k-tool" aria-label="${esc(t.title)}, opens ${esc(t.tool)}" style="${st({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gridTemplateRows: 'auto 1fr', gap: compact ? G.inline : G.inner, padding: compact ? SP.s12 : G.cardPad, minHeight: compact ? '0' : '132px', ...C.surface(highlight ? 'marked' : 'card', highlight ? { boxShadow: `4px 4px 0 ${T.mint}` } : {}), textDecoration: 'none', color: T.ink, boxSizing: 'border-box', minWidth: 0 })}">
  <span class="k-tool-ic" style="${st({ gridColumn: '1', gridRow: '1', display: 'flex' })}">${tile(t.icon, compact ? 32 : 40, compact ? 10 : 12)}</span>
  <span class="k-tool-ar" style="${st({ gridColumn: '2', gridRow: '1', display: 'flex', alignSelf: 'start' })}">${arrow}</span>
  <span class="k-tool-tx" style="${st({ gridColumn: '1 / -1', gridRow: '2', display: 'flex', flexDirection: 'column', gap: G.text, alignSelf: 'end', minWidth: 0 })}"><span style="${H.h4}">${esc(t.title)}</span><span style="${H.cap}">${esc(t.tool)}${t.suggested ? ' · suggested' : ''}</span></span>
</a>`;
const toolRow = (tools, { cols = 4, compact = false, title = 'Go to a tool', highlight = '' } = {}) => card(title, `<div class="k-tools" style="${st({ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: G.inner })}">${tools.map((t) => toolCard(t, { compact, highlight: t.key === highlight })).join('')}</div>`, { span: 'full', maxH: 2000, headRight: `<span style="${H.cap}">${tools.length} tools</span>` });

// Hub contact: the company's own front door.
export const hubCard = ({ span = 'full', horizontal = true } = {}) => {
  const row = (ic, label, value, last) => C.refRow(esc(value), label, horizontal || last, 40, ic);
  const logoTile = (l) => `<span style="${st({ width: '40px', height: '40px', borderRadius: '12px', background: T.sunken, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: 'none' })}">${l}</span>`;
  return card('Contact', `<ul class="k-hub-rows" style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: horizontal ? 'row' : 'column', gap: horizontal ? G.section : G.group, flexWrap: 'wrap' })}">${row(tile('globe'), 'Hub · ' + HUB.what.split(':')[0], HUB.url)}${row(logoTile(C.logo('slack', 20)), 'Company channel', HUB.slack)}${row(logoTile(C.logo('slack', 20)), 'Ask People Partners', HUB.help)}${row(logoTile(C.logo('gmail', 20)), 'Email', HUB.email, true)}</ul>`, { span, headRight: `<span style="${H.cap}">Owned by People Ops</span>` });
};
// Values: three cards (mission + the two values).
const valueCard = (v, i) => `<article style="${st({ ...C.surface(i === 0 ? 'ink' : 'card'), color: i === 0 ? T.onInk : T.ink, padding: G.cardPad, display: 'flex', flexDirection: 'column', gap: G.inline, minWidth: 0 })}"><span style="${st({ fontFamily: T.body, fontSize: '12px', fontWeight: 500, color: i === 0 ? T.onInkMuted : T.dim })}">${i === 0 ? 'Mission' : 'Value'}</span><span style="${st({ fontFamily: T.head, fontSize: i === 0 ? '20px' : '18px', lineHeight: i === 0 ? '26px' : '24px', fontWeight: 500, letterSpacing: '-0.3px' })}">${esc(i === 0 ? v.text : v.name)}</span><span style="${st({ fontFamily: T.body, fontSize: '13px', lineHeight: '20px', color: i === 0 ? T.onInkMuted : T.muted })}">${esc(i === 0 ? v.sub : v.text)}</span></article>`;
export const valuesRow = ({ title = 'Mission and values' } = {}) => `<section aria-label="${esc(title)}" style="${st({ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: G.inner })}"><h4 style="${H.h4}">${esc(title)}</h4><div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: G.cards })}">${VALUES.map(valueCard).join('')}</div></section>`;
export const newsCard = ({ span = 'half' } = {}) => card('Recent news', `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.group })}">${NEWS.map((n, i) => C.refRow(esc(n.title), n.body, i === NEWS.length - 1, 62, '', '', { top: `<span style="${st({ display: 'flex', gap: G.inline, alignItems: 'center' })}">${C.pill(n.tag, { kind: 'tint', small: true })}<span style="${H.cap}">${md(n.date)}</span></span>`, wrapSub: true, align: 'flex-start' })).join('')}</ul>`, { span });
export const calendarCard = ({ span = 'half' } = {}) => card('Company calendar', `<ol style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: G.list })}">${CALENDAR.map((e) => { const d = d8(e.start); return `<li style="${st({ display: 'grid', gridTemplateColumns: '52px minmax(0, 1fr)', gap: G.inner, alignItems: 'center' })}"><span style="${st({ width: '52px', height: '52px', borderRadius: '14px', background: T.sunken, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' })}"><span style="${st({ fontFamily: T.body, fontSize: '11px', fontWeight: 500, color: T.dim, textTransform: 'uppercase' })}">${MON[d.getUTCMonth()]}</span><span style="${st({ fontFamily: T.mono, fontSize: '18px', lineHeight: '20px', color: T.ink })}">${d.getUTCDate()}</span></span><span style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, minWidth: 0 })}"><span style="${H.h4}">${esc(e.title)}</span><span class="k-fit" style="${st({ fontFamily: T.body, fontSize: '12px', lineHeight: '16px', color: T.dim, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' })}">${e.end ? md(e.start) + ' to ' + md(e.end) + ' · ' : ''}${esc(e.where)}</span></span></li>`; }).join('')}</ol>`, { span, headRight: `<span style="${H.cap}">Next 5</span>` });
const annCard = (a) => `<article style="${st({ ...C.surface('card'), padding: G.cardPad, display: 'flex', flexDirection: 'column', gap: G.inline, minWidth: 0 })}"><span style="${st({ display: 'flex', alignItems: 'center', gap: G.inline })}">${C.avatar(a.by, 28)}<span style="${st({ display: 'flex', flexDirection: 'column', minWidth: 0 })}"><span style="${st({ fontFamily: T.body, fontSize: '12px', fontWeight: 500 })}">${esc(PEOPLE[a.by].name)}</span><span style="${H.cap}">${esc(a.channel)} · ${md(a.date)}</span></span></span><span style="${H.h4}">${esc(a.title)}</span><span style="${H.b2m}">${esc(a.body)}</span></article>`;
export const announcementsRow = ({ cols = 4, title = 'Announcements' } = {}) => `<section aria-label="${esc(title)}" style="${st({ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: G.inner })}"><div style="${st({ display: 'flex', alignItems: 'center', justifyContent: 'space-between' })}"><h4 style="${H.h4}">${esc(title)}</h4><span style="${H.cap}">From company-wide Slack channels</span></div><div style="${st({ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: G.cards })}">${ANNOUNCEMENTS.slice(0, cols === 2 ? 2 : 4).map(annCard).join('')}</div></section>`;
const companyHead = () => `<div style="${st({ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: G.cards, padding: `${SP.s8} 0` })}"><span aria-hidden="true" style="${st({ width: '56px', height: '56px', borderRadius: '16px', background: T.ink, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: T.onInk, fontFamily: T.head, fontSize: '24px', fontWeight: 500 })}">A</span><div style="${st({ display: 'flex', flexDirection: 'column', gap: G.text })}"><h2 style="${H.h2}">${esc(COMPANY.name)}</h2><p style="${H.b2m}">${COMPANY.sites.length} sites · ${Object.keys(PEOPLE).length} people · Founded ${COMPANY.founded}</p></div></div>`;

// ---------- company answers (option A, chosen) ----------
// Base order: summary, company header, contact, news + calendar, announcements, tools, mission and values last.
// The question word reorders the middle; a task question pulls the matching tools up under the summary.
const sum = (qo) => aiSummary({ q: qo.q, a: qo.a, sources: qo.sources });
const TASKS = [[/leave|time off|pto|vacation|holiday/, 'leave'], [/pay|salary slip|payslip|paid on/, 'pay'], [/benefit|health|insurance|dental/, 'health'], [/laptop|it help|password|computer/, 'it'], [/expense|reimburse/, 'expenses'], [/engineering car|book a car|fleet/, 'fleet'], [/travel|flight|trip/, 'travel'], [/learn|training|onboard/, 'learning'], [/handbook|policy|policies|ships|decide/, 'handbook'], [/mission|values/, 'mission'], [/security/, 'security']];
export const taskFor = (q) => { const t = (q || '').toLowerCase(); const m = TASKS.find(([re]) => re.test(t)); return m ? m[1] : ''; };
const leaders = () => { const ids = ['p001', ...Object.values(RAW.departments || []).map((d) => d.head_id).filter(Boolean)].filter((v, i, a) => PEOPLE[v] && a.indexOf(v) === i).slice(0, 9); return card('Leadership', `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: `${G.group} ${G.cards}` })}">${ids.map((id) => C.personRow(id, { size: 36, last: true })).join('')}</ul>`, { span: 'full' }); };
const sites = () => card('Sites', `<ul style="${st({ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column' })}">${COMPANY.sites.map((x, i, a) => `<li style="${st({ display: 'flex', alignItems: 'center', gap: G.inner, padding: `${SP.s12} 0`, borderBottom: i < a.length - 1 ? '1px solid ' + T.hair : 'none' })}">${tile('globe', 36, 10)}<span style="${st({ display: 'flex', flexDirection: 'column', gap: G.text, minWidth: 0 })}"><span style="${H.h4}">${esc(x.city)}</span><span style="${H.cap}">${esc(x.role)}</span></span></li>`).join('')}</ul>`, { span: 'half' });
export const COMPANY_ANSWERS = {
  who: `${PEOPLE.p001 ? PEOPLE.p001.name + ' is CEO.' : ''} Each of Aster's 8 departments has its own head; Samuel Brooks runs People Ops. For anything about pay, leave or benefits, ask People Partners in ${HUB.help}.`,
  what: `Aster makes electric cars. The Aster Vela, a midsize sedan for model year 2028, launches in Q1 2027. The Aster Lyra, a compact SUV for 2029, is in development.`,
  when: `Aster was founded in ${COMPANY.founded} in ${COMPANY.headquarters}. This month is freeze season: the MY28 software freeze runs Dec 8 to 19, the holiday OTA freeze Dec 15 to Jan 5, and Plant 1 shuts down Dec 21 to Jan 4.`,
  why: `They protect two different things. The MY28 software freeze (Dec 8 to 19) locks what Plant 1 flashes onto new Vela cars before launch. The holiday OTA freeze (Dec 15 to Jan 5) stops updates to customer cars while teams are away. Safety and security fixes can still go out with sign-off.`,
  how: `Customer releases go through the Release Board on Tuesdays at 10:00 PT. Anything touching safety needs Functional Safety sign-off, and certified functions need Homologation. The rules are in the handbook in ${HUB.name}.`,
  where: `Aster has ${COMPANY.sites.length} sites: headquarters in ${COMPANY.headquarters}, vehicle engineering in Newark, Plant 1 in Casa Grande, and engineering teams in Munich, Coventry and Bengaluru.`,
};
// One-line answers for task questions; the tool card does the rest.
const TASK_ANSWERS = {
  leave: `Request leave in Workday under Time Off; your manager approves it. Plant 1 shuts down Dec 21 to Jan 4. Questions go to ${HUB.help}.`,
  pay: 'Payslips and pay dates are in Workday under Pay. Aster pays twice a month. Questions go to People Partners.',
  health: 'Benefits are in the Benefits portal: medical, dental and vision. Changes outside open enrolment need a life event.',
  it: 'Ask the IT service desk for a laptop, access or a password reset. Most requests are picked up the same day.',
  expenses: 'Submit expenses in the expense tool within 30 days, with receipts. Your manager approves them.',
  fleet: 'Book engineering cars and Bench 3 in Benchbook. Anika Rao runs the queue and confirms within a day.',
  travel: 'Book travel to another site through the travel desk. Check the site calendar for freezes and shutdowns first.',
  learning: 'Onboarding and courses are in Workday Learning. Your first-week checklist is there too.',
  handbook: `Policies live in the employee handbook in ${HUB.name}.`,
  mission: `${COMPANY.name} builds electric cars that keep getting better after they leave the plant, starting from the first line of code.`,
  security: 'Security training is in Aster Hub. Finish it in your first two weeks.',
};
export function companyAnswer(qo) {
  const task = taskFor(qo.q);
  const q = { ...qo, a: qo.a || (task && TASK_ANSWERS[task]) || COMPANY_ANSWERS[qo.w] || COMPANY_ANSWERS.what, sources: qo.sources || (task ? 3 : 6) };
  const pull = task ? [TOOLS.find((t) => t.key === task), ...TOOLS.filter((t) => t.key !== task).slice(0, 3)] : [];
  const tools = () => toolRow(TOOLS, { cols: 4 }); const values = () => valuesRow();
  const doFirst = () => toolRow(pull, { cols: 4, title: 'Do it now', highlight: task });
  const order = {
    what:  () => [companyHead(), newsCard(), calendarCard(), announcementsRow(), hubCard(), tools(), values()],
    who:   () => [companyHead(), leaders(), hubCard(), announcementsRow(), tools(), values()],
    when:  () => [companyHead(), calendarCard(), newsCard(), announcementsRow(), hubCard(), tools(), values()],
    why:   () => [calendarCard(), newsCard(), announcementsRow(), hubCard(), tools(), values()],
    how:   () => [calendarCard(), hubCard({ span: 'half', horizontal: false }), announcementsRow(), tools(), values()],
    where: () => [companyHead(), sites(), hubCard({ span: 'half', horizontal: false }), tools(), values()],
  }[qo.w] || (() => [companyHead(), hubCard(), newsCard(), calendarCard(), announcementsRow(), tools(), values()]);
  const body = order();
  return bento([sum(q), ...(task ? [doFirst()] : []), ...body]);
}

// ---------- the three options ----------// ---------- the three options ----------
const Q = { q: 'What should I know about Aster?', a: `${COMPANY.name} builds electric cars from San Francisco and five other sites. The Vela sedan launches in Q1 2027, so December is freeze season: the MY28 software freeze runs Dec 8 to 19 and the holiday OTA freeze Dec 15 to Jan 5. For anything about pay, leave or benefits, start in ${HUB.name} or ask in ${HUB.help}.`, sources: 9 };
const core = TOOLS.filter((t) => !t.suggested);

// A · Stacked: reads top to bottom in the order she listed.
export const optionA = (qo = Q) => bento([
  sum(qo), companyHead(), hubCard(),
  newsCard(), calendarCard(), announcementsRow(), toolRow(TOOLS, { cols: 4 }), valuesRow(),
]);
// B · Task first: tools straight under the summary, then what's happening, values last.
export const optionB = (qo = Q) => bento([
  aiSummary({ q: qo.q, a: qo.a, sources: qo.sources }), toolRow(TOOLS, { cols: 6, compact: true, title: 'Get something done' }),
  calendarCard(), newsCard(), announcementsRow({ cols: 2 }), hubCard({ span: 'half', horizontal: false }), valuesRow(),
]);
// C · Two columns: what's happening on the left (wide), the company card on the right (narrow, sticky).
export const optionC = (qo = Q) => {
  const left = `<div style="${st({ display: 'flex', flexDirection: 'column', gap: G.cards, minWidth: 0 })}">${aiSummary({ q: qo.q, a: qo.a, sources: qo.sources, span: 'full' })}<div style="${st({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: G.cards })}">${calendarCard()}${newsCard()}</div>${announcementsRow({ cols: 2 })}${toolRow(TOOLS, { cols: 3 })}</div>`;
  const right = `<aside aria-label="About Aster" style="${st({ display: 'flex', flexDirection: 'column', gap: G.cards, minWidth: 0 })}">${card('', `${companyHead().replace('grid-column: 1 / -1; ', '')}<p style="${st({ fontFamily: T.head, fontSize: '18px', lineHeight: '24px', fontWeight: 500, margin: `${SP.s12} 0 0` })}">${esc(COMPANY.tagline)}</p>`, { span: 'full' })}${hubCard({ horizontal: false })}${VALUES.slice(1).map((v, i) => valueCard(v, i + 1)).join('')}</aside>`;
  return `<div class="k-company-c" style="${st({ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: G.cards, alignItems: 'start' })}">${left}${right}</div>`;
};
// Same layout A answering a task question: the matching tool card is pulled up and highlighted.
export const optionATask = () => bento([
  aiSummary({ q: 'How do I request time off?', a: `Request leave in Workday under Time Off; your manager approves it. Plant 1 shuts down Dec 21 to Jan 4, so leave in that window is already covered for Casa Grande. Questions go to ${HUB.help}.`, sources: 4 }),
  toolRow([TOOLS.find((t) => t.key === 'leave'), TOOLS.find((t) => t.key === 'handbook'), TOOLS.find((t) => t.key === 'pay'), TOOLS.find((t) => t.key === 'health')], { cols: 4, title: 'Do it now', highlight: 'leave' }),
  calendarCard({ span: 'half' }), hubCard({ span: 'half', horizontal: false }),
]);
