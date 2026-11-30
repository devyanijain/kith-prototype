// Kith demo data: adapts aster-data.json (Devyani's Aster Motors dataset) into the shapes
// the components use. The JSON is the single source; nothing here invents people or facts.
// The AI summaries in QUESTIONS are written from the dataset's facts, rules and threads.
import RAW from './aster-data.json' with { type: 'json' };

export const RAW_DATA = RAW;
export const COMPANY = { ...RAW.company, short: 'Aster' };

// "Now" in the demo: Tuesday Dec 1, 2026, 2:10 PM Pacific (22:10 UTC).
export const TODAY = '2026-12-01';
export const NOW_UTC_MIN = 22 * 60 + 10;

const HUES = { 'data-1': '#E9E14B', 'data-2': '#F2914E', 'data-3': '#F0A9C6', 'data-4': '#9DB8E6', 'data-5': '#A4B86A', 'data-6': '#5DB8AC', 'data-7': '#D8B98E', 'data-8': '#A3AEBD' };
const TZ = {
  'America/Los_Angeles': { label: 'PST', h: -8 }, 'America/Phoenix': { label: 'MST', h: -7 },
  'Asia/Kolkata': { label: 'IST', h: 5.5 }, 'Europe/Berlin': { label: 'CET', h: 1 }, 'Europe/London': { label: 'GMT', h: 0 },
};
const REGION = { CA: 'California, US', AZ: 'Arizona, US', Germany: 'Bavaria, Germany', UK: 'England, UK', India: 'Karnataka, India' };
// Location is always written city, state or region code, three-letter country code: "Newark, CA, USA".
const PLACE = { CA: 'CA, USA', AZ: 'AZ, USA', Germany: 'BY, DEU', UK: 'ENG, GBR', India: 'KA, IND' };
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// ---------- departments and teams ----------
export const DEPTS = {};
for (const d of RAW.departments) DEPTS[d.id] = { id: d.id, name: d.name, hue: HUES[d.color_token], head: d.head_id, size: d.headcount, mission: d.mission };

export const TEAMS = {};
for (const t of RAW.teams) {
  const d = DEPTS[t.department_id];
  TEAMS[t.id] = { id: t.id, dept: t.department_id, name: t.name, hue: d.hue, lead: t.lead_id, size: t.headcount, city: t.home_city.split(',')[0], channel: t.slack_channel, email: t.team_email, norm: t.response_norm, rhythm: t.rhythm, about: `Part of ${d.name}. ${d.mission} ${t.rhythm}.` };
}
// Leadership groups for executives, who have no team in the dataset.
for (const d of Object.values(DEPTS)) TEAMS['lead-' + d.id] = { id: 'lead-' + d.id, dept: d.id, name: d.name + ' leadership', hue: d.hue, lead: d.head, size: 1, city: '', channel: '#leadership', email: 'leadership@' + RAW.company.email_domain, norm: 'Email for anything that needs a decision.', rhythm: '', about: d.mission, synthetic: true };
TEAMS['lead-exec'] = { id: 'lead-exec', dept: null, name: 'Executive team', hue: '#C9C1B2', lead: 'p001', size: 1, city: 'San Francisco', channel: '#leadership', email: 'leadership@' + RAW.company.email_domain, norm: 'Email for anything that needs a decision.', rhythm: '', about: RAW.company.tagline, synthetic: true };

// ---------- people ----------
const parseHours = (s) => { const [a, b] = s.split('–'); const m = (x) => { const [h, mm] = x.split(':').map(Number); return h * 60 + mm; }; return [m(a), m(b)]; };
const PREFERS = { 'Slack': 'slack', 'Slack huddle': 'slack', 'Email': 'email', 'Phone': 'phone', 'Jira ticket': 'jira' };
export const PEOPLE = {};
for (const p of RAW.people) {
  const tz = TZ[p.time_zone]; const [city, st] = p.city.split(', ');
  const [s, e] = parseHours(p.working_hours);
  const local = ((NOW_UTC_MIN + tz.h * 60) % 1440 + 1440) % 1440;
  const inHours = local >= s && local <= e;
  PEOPLE[p.id] = {
    id: p.id, name: p.name, role: p.role, level: p.level, team: p.team_id || (p.department_id ? 'lead-' + p.department_id : 'lead-exec'), dept: p.department_id,
    manager: p.manager_id, city, region: REGION[st] || st, place: `${city}, ${PLACE[st] || st}`, tz: tz.label, tzh: tz.h, hours: p.working_hours, hoursMin: [s, e],
    online: p.is_newcomer ? true : inHours && hash(p.id) % 5 !== 0, slack: p.slack, email: p.email,
    prefers: PREFERS[p.preferred_channel] || 'slack', prefersLabel: p.preferred_channel, phone: p.preferred_channel === 'Phone' ? 'Shared' : null,
    joined: p.start_date, you: !!p.is_newcomer, note: p.note || '',
  };
}
export const ME = (RAW.people.find((p) => p.is_newcomer) || RAW.people[0]).id;

// Time helpers (all relative to "now" and to the signed-in newcomer).
const fmtClock = (min) => { min = ((min % 1440) + 1440) % 1440; let h = Math.floor(min / 60), m = Math.round(min % 60); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(m).padStart(2, '0')} ${ap}`; };
export const localTime = (id) => fmtClock(NOW_UTC_MIN + PEOPLE[id].tzh * 60);
// "Anika is in the same time zone as you. Overlaps 10:00 AM to 5:00 PM your time."
export function overlapText(id) {
  const me = PEOPLE[ME], p = PEOPLE[id]; const fn = p.name.split(' ')[0];
  const diff = p.tzh - me.tzh;
  const where = diff === 0 ? `${fn} is in the same time zone as you` : `${fn} is ${Math.abs(diff)} ${Math.abs(diff) === 1 ? 'hour' : 'hours'} ${diff > 0 ? 'ahead of' : 'behind'} you`;
  const s = p.hoursMin[0] - diff * 60, e = p.hoursMin[1] - diff * 60;
  const os = Math.max(s, me.hoursMin[0]), oe = Math.min(e, me.hoursMin[1]);
  const ov = oe - os > 0 ? `Overlaps ${fmtClock(os)} to ${fmtClock(oe)} your time` : 'Your working hours don\'t overlap';
  return `${where}. ${ov}.`;
}

// ---------- projects ----------
const STATUS = { 'in progress': 'in-progress', 'completed': 'completed', 'not started': 'not-started', 'cancelled': 'cancelled' };
const SYSTEM_FOR = { PRJ03: 'sys-relay', PRJ04: 'sys-ledger', PRJ05: 'sys-ledger', PRJ06: 'sys-manifest', PRJ07: 'sys-benchbook', PRJ14: 'sys-wrench' };
export const SYSTEMS = Object.fromEntries(RAW.systems.map((s) => [s.id, s]));
export const PROJECTS = {};
for (const p of RAW.projects) {
  const [short, sub] = p.name.includes(':') ? p.name.split(/:\s*/) : [p.name, ''];
  const ms = p.milestones.map((m) => [m.date, m.name, '']);
  const thread = RAW.slack_threads.find((t) => t.project_id === p.id);
  const t0 = TEAMS[p.team_ids[0]];
  const end = p.date_ended || (ms.length ? ms[ms.length - 1][0] : p.date_started);
  PROJECTS[p.id] = {
    id: p.id, name: short, fullName: p.name, subtitle: sub, phase: p.phase, status: STATUS[p.status], start: p.date_started, end, ended: !!p.date_ended,
    poc: p.owner_id, teams: p.team_ids, channel: thread ? thread.channel : t0.channel, email: t0.email,
    about: sub ? `${sub[0].toUpperCase() + sub.slice(1)}. ${p.summary}` : p.summary, why: p.why, milestones: ms, sot: [],
    aliases: [short.toLowerCase(), p.name.toLowerCase()],
  };
}
// Extra search aliases people actually type.
PROJECTS.PRJ02.aliases.push('my28', 'software freeze', 'vela launch');
PROJECTS.PRJ05.aliases.push('ledger p0'); PROJECTS.PRJ06.aliases.push('manifest');
PROJECTS.PRJ10.aliases.push('heat pump'); PROJECTS.PRJ12.aliases.push('audio ecu'); PROJECTS.PRJ15.aliases.push('flashing station', 'eol flashing');
PROJECTS.PRJ07.aliases.push('hil bench', 'bench expansion'); PROJECTS.PRJ08.aliases.push('bms');

// Facts and rules, linked to projects and people.
export const FACTS = RAW.facts;
export const RULES = Object.fromEntries(RAW.rules.map((r) => [r.id, r]));
const ruleProjects = { R01: ['PRJ01'], R02: ['PRJ02'], R03: ['PRJ02'], R05: ['PRJ10'], R07: ['PRJ11'], R11: ['PRJ12', 'PRJ03'], R12: ['PRJ01'], R16: ['PRJ04'], R09: ['PRJ07'], R10: ['PRJ07'] };
const factProjects = (f) => { const s = new Set(); for (const a of f.about) { if (PROJECTS[a]) s.add(a); if (ruleProjects[a]) ruleProjects[a].forEach((x) => s.add(x)); if (a === 'sys-relay') s.add('PRJ03'); } return [...s]; };

// Official documents: the project's system, plus connected (non-Slack, non-email) sources about it.
for (const p of Object.values(PROJECTS)) {
  const sys = SYSTEM_FOR[p.id] ? SYSTEMS[SYSTEM_FOR[p.id]] : null;
  if (sys) p.sot.push([sys.name, 'Aster tool · ' + sys.what.split(':')[0]]);
  for (const f of FACTS) if (factProjects(f).includes(p.id) && f.source_type === 'connected' && !/^Slack|^Email/.test(f.source)) {
    const [tool, ...rest] = f.source.split(': '); const title = rest.join(': ') || tool;
    if (!p.sot.some((x) => x[0] === title)) p.sot.push([title, tool + ' · updated ' + f.date]);
  }
  // Rules owned by the project's teams are official too, then each team's space and the release tracker.
  for (const r of RAW.rules) if (p.teams.includes(r.owner_team_id)) p.sot.push([r.id + ' · ' + r.blocked_action, 'Rule · approver ' + (PEOPLE[r.required_approver_id] ? PEOPLE[r.required_approver_id].name : 'TBD') + (r.time_window ? ' · ' + r.time_window.label : '')]);
  p.sot.push([p.name + ' brief', 'Confluence · ' + TEAMS[p.teams[0]].name + ' · owned by ' + PEOPLE[p.poc].name]);
  p.sot.push([p.name + ' milestone tracker', 'Jira · ' + p.id + ' board']);
  for (const tid of p.teams.slice(1)) p.sot.push([TEAMS[tid].name + ' working agreement', 'Confluence · ' + TEAMS[tid].name]);
}

// ---------- change logs (last 30 days, from Slack threads and dated facts) ----------
const day = (iso) => iso.slice(0, 10);
const within30 = (d) => { const diff = (new Date(TODAY) - new Date(d)) / 864e5; return diff >= 0 && diff <= 30; };
const messages = (tid) => RAW.slack_messages.filter((m) => m.thread_id === tid).sort((a, b) => a.seq - b.seq);
export const CHANGELOG = {};
for (const p of Object.values(PROJECTS)) {
  const out = [];
  for (const t of RAW.slack_threads.filter((t) => t.project_id === p.id)) {
    const ms = messages(t.id); const last = ms[ms.length - 1];
    if (last && within30(day(last.ts))) out.push({ date: day(last.ts), title: t.title, by: last.author_id, source: 'Slack · ' + t.channel, body: last.text });
  }
  for (const f of FACTS) if (factProjects(f).includes(p.id) && within30(f.date)) {
    const by = f.about.find((a) => PEOPLE[a]) || p.poc;
    out.push({ date: f.date, title: f.statement.length > 64 ? f.statement.slice(0, 62).replace(/\s\S*$/, '') + '…' : f.statement, by, source: f.source, body: f.statement + (f.conflicts_with ? ' Another source disagrees.' : '') });
  }
  out.sort((a, b) => b.date.localeCompare(a.date));
  if (out.length) CHANGELOG[p.id] = out;
}

// ---------- references ----------
const short70 = (s) => s; // full text: list rows fit it to one or two lines (fitTitle in components.js)
const refFromFact = (f) => { const t = /^Slack/.test(f.source) ? 'Slack' : /^Email/.test(f.source) ? 'Gmail' : 'Docs and work tools'; const src = f.source.replace(/^(Slack|Email): /, ''); return [t, short70(f.statement), src, f.date]; };
export const REFS = {};
for (const p of Object.values(PROJECTS)) {
  const r = [];
  for (const t of RAW.slack_threads.filter((t) => t.project_id === p.id)) r.push(['Slack', t.title, t.channel + ' · ' + t.message_count + ' messages', day(t.started_at)]);
  for (const f of FACTS) if (factProjects(f).includes(p.id)) r.push(refFromFact(f));
  for (const t of RAW.slack_threads.filter((t) => t.project_id === p.id)) for (const m of messages(t.id).slice(1)) r.push(['Slack', short70(PEOPLE[m.author_id].name.split(' ')[0] + ': ' + m.text), t.channel + ' · reply in ' + short70(t.title), day(m.ts)]);
  for (const tid of p.teams) r.push(['Slack', TEAMS[tid].name, TEAMS[tid].channel, '']);
  r.push(['Gmail', p.name + ' weekly update', TEAMS[p.teams[0]].email + ' · from ' + PEOPLE[p.poc].name, '']);
  REFS[p.id] = r;
}
for (const person of Object.values(PEOPLE)) {
  const r = [];
  const threads = RAW.slack_threads.filter((t) => RAW.slack_messages.some((m) => m.thread_id === t.id && m.author_id === person.id));
  for (const t of threads) r.push(['Slack', t.title, t.channel, day(t.started_at)]);
  for (const f of FACTS) if (f.about.includes(person.id)) r.push(refFromFact(f));
  const team = TEAMS[person.team];
  for (const m of RAW.slack_messages.filter((m) => m.author_id === person.id)) { const t = RAW.slack_threads.find((x) => x.id === m.thread_id); r.push(['Slack', short70(m.text), t.channel + ' · in ' + short70(t.title), day(m.ts)]); }
  for (const pr of Object.values(PROJECTS).filter((x) => x.poc === person.id)) r.push(['Docs and work tools', pr.name + ' brief', 'Confluence · owner']);
  if (team && !team.synthetic) { r.push(['Slack', 'Team channel', team.channel, '']); r.push(['Gmail', team.name + ' list', team.email, '']); }
  REFS[person.id] = r;
}
for (const t of Object.values(TEAMS)) {
  const r = [['Slack', 'Team channel', t.channel, '']];
  for (const th of RAW.slack_threads.filter((x) => x.channel === t.channel)) r.push(['Slack', th.title, th.channel, day(th.started_at)]);
  for (const f of FACTS) if (f.about.includes(t.id)) r.push(refFromFact(f));
  REFS['team-' + t.id] = r;
}

// ---------- about and around ----------
const ownedProjects = (id) => Object.values(PROJECTS).filter((p) => p.poc === id);
const actualSystems = (id) => RAW.systems.filter((s) => s.owner_actual_id === id);
export function personAbout(id) {
  const p = PEOPLE[id]; const t = TEAMS[p.team];
  const parts = [`${p.role}${t && !t.synthetic ? ' on ' + t.name : ''}, based in ${p.city}.`];
  const own = ownedProjects(id).filter((x) => x.status === 'in-progress');
  if (own.length) parts.push(`Owns ${own.map((x) => x.name).slice(0, 2).join(' and ')}.`);
  const sys = actualSystems(id);
  if (sys.length) parts.push(`Runs ${sys.map((s) => s.name).join(' and ')} day to day.`);
  if (p.note && parts.length < 3) parts.push(p.note.endsWith('.') ? p.note : p.note + '.');
  return parts.slice(0, 3).join(' ');
}
export const PERSON_ABOUT = new Proxy({}, { get: (_, id) => (PEOPLE[id] ? personAbout(id) : '') });
// What someone works on right now: projects in progress that they own first, then in-progress projects their team is on.
export function workingOn(id) {
  const p = PEOPLE[id]; const live = Object.values(PROJECTS).filter((x) => x.status === 'in-progress');
  const mine = live.filter((x) => x.poc === id), team = live.filter((x) => x.poc !== id && x.teams.includes(p.team));
  return [...mine, ...team].slice(0, 3);
}
// About, in words: the summary, then what they work on right now and what to ask them about (from their LLM topics).
const andList = (xs) => { const sep = xs.some((x) => x.includes(',')) ? '; ' : ', '; return xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(sep) + (sep === '; ' ? '; and ' : ' and ') + xs[xs.length - 1]; };
const NAMES = () => new Set([...RAW.systems.map((x) => x.name.split(' ')[0]), ...Object.values(PROJECTS).map((x) => x.name.split(' ')[0])]);
const inSentence = (t) => { const w = t.split(' '); return w.length > 1 && /^[a-z]/.test(w[1]) && !NAMES().has(w[0]) ? t[0].toLowerCase() + t.slice(1) : t; };
export function personAboutFull(id) {
  const fn = PEOPLE[id].name.split(' ')[0]; const now = workingOn(id).map((x) => x.name), ask = askAbout(id).map(inSentence);
  return [personAbout(id), now.length ? `Right now ${fn} is working on ${andList(now)}.` : '', ask.length ? `Ask ${fn} about ${andList(ask)}.` : ''].filter(Boolean).join(' ');
}
// What to ask someone about: the topics their LLM lists, else the systems they run and their team's area.
export function askAbout(id) {
  if (LLM_TOPICS[id]) return LLM_TOPICS[id].slice(0, 5);
  const t = TEAMS[PEOPLE[id].team];
  return [...new Set([...actualSystems(id).map((s) => s.name), t ? t.name : ''])].filter(Boolean).slice(0, 4);
}

export function around(id) {
  const p = PEOPLE[id]; const out = []; const seen = new Set([id]);
  const add = (pid, rel) => { if (PEOPLE[pid] && !seen.has(pid)) { seen.add(pid); out.push([pid, rel]); } };
  if (id === ME) { add('p021', 'Meet this week'); add('p017', 'Meet this week'); }
  if (p.manager) add(p.manager, 'Manager');
  for (const f of FACTS) if (f.about.includes(id)) f.about.filter((a) => PEOPLE[a]).forEach((a) => add(a, 'Works with'));
  RAW.people.filter((x) => x.manager_id === id).slice(0, 4).forEach((x) => add(x.id, 'Direct report'));
  const myProjects = Object.values(PROJECTS).filter((x) => x.poc === id || x.teams.includes(p.team));
  for (const pr of myProjects) if (pr.poc !== id) add(pr.poc, 'On ' + pr.name);
  RAW.people.filter((x) => x.team_id === p.team && x.id !== id).slice(0, 6).forEach((x) => add(x.id, 'Peer'));
  return out.slice(0, 12);
}
export const AROUND = new Proxy({}, { get: (_, id) => (PEOPLE[id] ? around(id) : []) });

// ---------- home (for the newcomer) ----------
export const HOME = {
  topQuestions: ['Who is responsible for Relay 2.0?', 'Who is Anika Rao?', 'When does the MY28 software freeze end?'],
  recent: [
    { date: '2026-11-30', title: 'Welcome to HMI & UX: starting on Relay 2.0', project: 'PRJ03', by: 'p027' },
    { date: '2026-11-21', title: 'Kavya Iyer owns Relay since the September reorg', project: 'PRJ03', by: 'p021' },
    { date: '2026-11-15', title: 'MY28 HMI assets frozen until Mar 31', project: null, team: 'd-hmi', by: 'p027' },
  ],
};

// ---------- questions: noun x question word, answers written from the dataset ----------
export const QUESTIONS = [
  { id: 'who-person', w: 'who', noun: 'person', subj: 'p017', q: 'Who is Anika Rao?', a: 'Anika Rao is an Engineering Fleet Coordinator on Software Platform in Newark. She runs the engineering-car queue and Bench 3 bookings in Benchbook, even though the fleet policy still names Tomás Ferreira. Your manager suggested you meet her this week.', sources: 6 },
  { id: 'who-project', w: 'who', noun: 'project', subj: 'PRJ03', q: 'Who is responsible for Relay 2.0?', a: 'Tomás Ferreira owns Relay 2.0 on paper, but he is on Ledger P0 follow-ups through December. Kavya Iyer has run Relay day to day since the September reorg, so start with her. Software Platform, Embedded Software India and HMI & UX are on the project.', sources: 7 },
  { id: 'who-company', w: 'who', noun: 'company', subj: 'aster', q: 'Who leads Aster?', sources: 0 },
  { id: 'what-person', w: 'what', noun: 'person', subj: 'p021', q: "What is Kavya Iyer's role?", a: 'Kavya Iyer is a Staff Engineer, Build Systems on Embedded Software India in Bengaluru. She has owned Relay since the September reorg and takes platform questions while Tomás is on Ledger P0 follow-ups.', sources: 5 },
  { id: 'what-project', w: 'what', noun: 'project', subj: 'PRJ01', q: 'What is Atlas?', a: 'Atlas is the OTA 3.0 delivery pipeline: delta OTA bundles signed per ECU and staged by fleet tier. It cuts download size by about 60% and makes R156 records automatic. Priya Raman owns it. The engineering-car pilot started November 3, and the first customer wave is planned for January 12, 2027.', sources: 9 },
  { id: 'what-company', w: 'what', noun: 'company', subj: 'aster', q: 'What does Aster make?', sources: 0 },
  { id: 'when-person', w: 'when', noun: 'person', subj: 'p021', q: 'When did Kavya Iyer take over Relay?', a: 'Kavya took over Relay after the September reorg. Daniel Osei routed platform questions to her and Anika on October 3 in #vs-platform. The Relay page in Confluence still names Tomás; it was last updated in April.', sources: 3 },
  { id: 'when-project', w: 'when', noun: 'project', subj: 'PRJ02', q: 'When does the MY28 software freeze end?', a: 'Sources disagree. The Plant 1 production calendar says the MY28 software freeze ends December 19, but the pinned message in #my28-launch says December 22. The pinned message is newer. Rosa Delgado decides freeze exceptions in practice, so confirm with her.', sources: 4 },
  { id: 'when-company', w: 'when', noun: 'company', subj: 'aster', q: 'When was Aster founded?', sources: 0 },
  { id: 'why-person', w: 'why', noun: 'person', subj: 'p010', q: 'Why is Tomás Ferreira hard to reach this month?', a: 'Tomás is on Ledger P0 follow-ups through December, after the incident that pulled every platform engineer for three weeks. Daniel Osei asked for platform questions to go to Kavya Iyer and Anika Rao until then.', sources: 4 },
  { id: 'why-project', w: 'why', noun: 'project', subj: 'PRJ15', q: 'Why was the EOL flashing station upgrade cancelled?', a: 'The EOL flashing station upgrade was stopped on August 21 for budget. The Ledger P0 fixes covered the main issue it was meant to solve. Wesley Grant owned it.', sources: 3 },
  { id: 'why-company', w: 'why', noun: 'company', subj: 'aster', q: 'Why does Aster have two freezes in December?', sources: 0 },
  { id: 'how-person', w: 'how', noun: 'person', subj: 'p020', q: 'How can I reach Mira Kovač?', a: "Email Mira Kovač or open a Jira ticket: Functional Safety prefers both to Slack and asks for 5 working days' notice before a review. She is in Munich, 9 hours ahead, and your working hours don't overlap. Her sign-off is the one that counts in safety case reviews.", sources: 4 },
  { id: 'how-project', w: 'how', noun: 'project', subj: 'PRJ05', q: 'How did the Ledger P0 get fixed?', a: 'The team found the root cause on September 16: the Plant 1 flashing station was writing stale software versions to Ledger. They backfilled all 2,100 affected VINs by October 2. Tomás Ferreira led it, and it pulled every platform engineer for three weeks.', sources: 4 },
  { id: 'how-company', w: 'how', noun: 'company', subj: 'aster', q: 'How does Aster decide what ships?', sources: 0 },
  { id: 'where-person', w: 'where', noun: 'person', subj: 'p028', q: 'Where is Sneha Kulkarni based?', a: "Sneha Kulkarni is in Bengaluru, 13.5 hours ahead of you. It's 3:40 AM there now, and your working hours don't overlap, so email her: it's her preferred channel.", sources: 3 },
  { id: 'where-project', w: 'where', noun: 'project', subj: 'PRJ06', q: 'Where is the source of truth for Manifest?', a: 'Today it is a spreadsheet that OTA, Homologation and End-of-Line edit at once. Manifest replaces it on February 15, 2027. Until then, Priya Raman owns the matrix, and release questions go in #ota-release.', sources: 4 },
  { id: 'where-company', w: 'where', noun: 'company', subj: 'aster', q: "Where are Aster's sites?", sources: 0 },
  { id: 'two-noun', w: 'what', noun: 'person+project', subj: ['p028'], proj: 'PRJ12', q: "What is Sneha Kulkarni's role in the audio ECU migration?", a: "Sneha owns the audio ECU test suite for the migration. The latest audio build passed with conditions on November 26, so it can't go to engineering cars until she signs off in Relay. Arjun Menon owns the project.", sources: 5, roles: [['p028', 'Owns the audio ECU test suite and signs off flagged builds'], ['p025', 'Owns the project']] },
  { id: 'two-noun-role', w: 'what', noun: 'person+project', subj: ['p010', 'p011'], proj: 'PRJ01', q: 'What did Tomás Ferreira and Priya Raman work on together?', a: "Tomás Ferreira and Priya Raman work together on Atlas, the OTA 3.0 delivery pipeline. Priya owns it from OTA & Software Delivery, and Tomás's Software Platform team builds and tests the bundles. It is in its engineering-car pilot now.", sources: 6, roles: [['p011', 'Owns Atlas and the customer release board'], ['p010', 'Software Platform builds and tests the bundles']] },
];

// ---------- [Name]LLM ----------
export const LLM_OWNER = 'p010';
export const LLM_TOPICS = {
  p010: ['Relay 2.0', 'Ledger P0', 'Engineering fleet policy', 'Benchbook', 'Atlas'],
  p011: ['Atlas', 'Manifest', 'Release Board', 'Holiday OTA freeze'],
  p021: ['Relay', 'Build systems', 'Pass with conditions'],
  p017: ['Engineering-car queue', 'Benchbook', 'Bench 3'],
  p024: ['Relay 2.0 design', 'HMI & UX'],
};
export const LLM_THREADS = {
  p010: [
    { from: 'user', text: 'Who should I ask about Relay while you are on Ledger follow-ups?' },
    { from: 'llm', text: 'Kavya Iyer owns Relay day to day since the September reorg. For engineering-car slots and Bench 3, book through Anika Rao in Benchbook. I stay the escalation point.', sources: [['Slack', 'Who owns Relay now?', '#relay-help'], ['Slack', 'Ledger P0 retro', '#vs-platform']] },
  ],
};
LLM_THREADS.p021 = [
  { from: 'user', text: 'What does "pass with conditions" mean on a Relay run?' },
  { from: 'llm', text: 'The suite passed, but a test flagged as known-flaky or waived failed. The build can move on only after the suite owner signs off in Relay. Audio and infotainment suites need Sneha Kulkarni.', sources: [['Slack', 'Who owns Relay now?', '#relay-help'], ['Docs and work tools', 'Relay results guide', 'Confluence · Platform']] },
  { from: 'user', text: 'Can I ship a Relay build on a Friday afternoon?' },
  { from: 'llm', text: 'Not to customer cars. Friday rollouts after noon Pacific need Priya Raman, and the holiday OTA freeze starts December 15. Engineering cars are fine.', sources: [['Slack', 'Friday afternoon rollout?', '#vs-ota']] },
];
// Shortcuts each LLM offers under its answers.
export const LLM_SHORTCUTS = {
  p010: ['Who owns Relay now?', 'How do I book an engineering car?', 'What happened in the Ledger P0?'],
  p024: ['What is Nisha working on?', 'How do I reach Nisha?', 'Who on HMI & UX should I ask instead?'],
  p021: ['How do I read a Relay result?', 'Who signs off flagged suites?', 'What changes in Relay 2.0?'],
};
// Answers each LLM gives to the questions people ask it, grounded in the facts and threads in the dataset.
// First match wins. Generic questions (working on, reach, ask instead) are answered from the person's own data in app.js.
export const LLM_ANSWERS = {
  p021: [
    [/read|result/i, { text: 'Each Relay run shows one row per suite: pass, fail, or pass with conditions. Pass with conditions means a suite flagged a known issue but did not block. Open the flag to see which suite raised it and who owns that suite.', sources: [['Slack', 'Audio build: pass with conditions', '#infotainment'], ['Docs and work tools', 'Relay', 'Build, test and deploy dashboard']] }],
    [/sign|flag/i, { text: 'The owner of the flagged suite signs off in Relay. Until they do, a pass-with-conditions build cannot go to engineering cars. If the owner is out, ask in #relay-help and I will find who covers.', sources: [['Slack', 'Audio build: pass with conditions', '#infotainment'], ['Slack', 'Who owns Relay now?', '#relay-help']] }],
    [/2\.0|change|new/i, { text: 'Relay 2.0 redesigns how engineers pick ECUs, read results and clear pass with conditions. 300+ people use Relay every day and lose time decoding conditional results; 2.0 puts the flag, the suite owner and the sign-off on one screen.', sources: [['Docs and work tools', 'Relay 2.0 brief', 'Confluence'], ['Slack', 'Who owns Relay now?', '#relay-help']] }],
    [/own|relay/i, { text: 'I have owned Relay day to day since the September reorg. Tomás Ferreira is still listed as owner on paper and stays the escalation point.', sources: [['Slack', 'Who owns Relay now?', '#relay-help']] }],
  ],
  p017: [
    [/book|car|slot|queue/i, { text: 'Book engineering cars in Benchbook and I confirm the slot within a day. The old page that says Tomás approves slots is out of date; the queue runs through me.', sources: [['Slack', 'Booking an engineering car this week?', '#eng-fleet'], ['Docs and work tools', 'Benchbook', 'Booking sheet']] }],
    [/bench ?3|hil|bench/i, { text: 'Bench 3, the full-vehicle HIL bench, needs a Benchbook slot since November. The other HIL benches are open, no booking needed.', sources: [['Slack', 'Is bench 3 bookable or open?', '#bench-hil-blr'], ['Docs and work tools', 'Benchbook', 'Booking sheet']] }],
    [/holiday|shutdown|pickup|casa grande|december/i, { text: 'Plant 1 shuts down December 21 to January 4, so there are no engineering-car pickups in Casa Grande in that window. Newark pickups carry on as normal.', sources: [['Docs and work tools', 'Plant 1 holiday shutdown', 'Company calendar']] }],
  ],
  p011: [
    [/freeze|holiday/i, { text: 'The holiday OTA freeze starts December 12; the last customer wave goes out December 11. Only safety and security fixes go out during the freeze, with Functional Safety and Cybersecurity sign-off.', sources: [['Slack', 'Holiday OTA freeze start', '#ota-release']] }],
    [/friday|rollout/i, { text: 'No customer OTA rollouts start after 12:00 PT on Fridays. Start before noon or wait until Monday.', sources: [['Slack', 'Friday afternoon rollout?', '#ota-release']] }],
    [/atlas/i, { text: 'Atlas is the OTA 3.0 delivery pipeline: delta bundles signed per ECU and staged by fleet tier. It cuts download size by about 60% and makes R156 records automatic.', sources: [['Docs and work tools', 'Atlas brief', 'Confluence']] }],
    [/manifest|which build|tier/i, { text: 'Manifest is the delivery matrix: which build goes to which fleet tier, region and model year. Check it before you ask for a rollout.', sources: [['Docs and work tools', 'Manifest', 'Software delivery matrix']] }],
  ],
  p024: [
    [/freeze|asset|change/i, { text: 'MY28 HMI assets have been frozen since November 15. Changes need Jasmine Cole and a homologation check.', sources: [['Slack', 'MY28 HMI freeze', '#design-hmi']] }],
  ],
};
// Hero background each owner picked in Settings > My LLM > Appearance. Unset means the team hue.
export const LLM_APPEARANCE = { p010: '#9DB8E6' };
// Chat banner per person: background (a sample image key or none for the team colour), layout, a line about them.
export const LLM_BANNER = {
  p010: { bg: 'circuit', layout: 'left', kicker: 'Senior Manager, Software Platform · Newark', intro: "Hi, I'm Tomás's LLM. I'm on Ledger P0 follow-ups through December, so I answer Relay, fleet and platform questions here first." },
  p021: { bg: 'waves', layout: 'center', kicker: 'Staff Engineer, Build Systems · Bengaluru', intro: "Hi, I'm Kavya's LLM. Ask me how to read a Relay run, who signs off flagged suites, or what changes in Relay 2.0." },
  p017: { bg: 'dusk-road', layout: 'left', kicker: 'Engineering fleet · Newark', intro: '' },
  p011: { bg: 'hills', layout: 'center', kicker: 'Director, OTA & Software Delivery', intro: "Hi, I'm Priya's LLM. Ask me about Atlas, release windows and the holiday freeze." },
  p024: { layout: 'center', avatar: 'pen', avatarColor: '#F4F1EA', kicker: 'Product Designer, HMI & UX', intro: "Hi, I'm Nisha's LLM. I'm new here: ask me what I'm working on in Relay 2.0." },
};
// A longer answer with more than four sources (shows the two-column source layout).
LLM_THREADS.p010.push(
  { from: 'user', text: 'What do I need to know before shipping a Relay build this month?' },
  { from: 'llm', text: 'Three things. Book engineering cars through Anika in Benchbook. The holiday OTA freeze starts December 15, so customer waves stop after December 11. And builds marked pass with conditions need the suite owner to sign off in Relay first.', sources: [['Slack', 'Who owns Relay now?', '#relay-help'], ['Slack', 'Booking an engineering car this week?', '#eng-fleet'], ['Slack', 'Holiday OTA freeze start', '#ota-release'], ['Docs and work tools', 'R01 · Holiday OTA freeze', 'Rule · OTA'], ['Docs and work tools', 'Engineering fleet policy', 'Confluence'], ['Gmail', 'Relay 2.0 weekly update', 'vs-platform@aster.uk']] },
);
export const LLM_DOCS = [
  { id: 'd1', title: 'Ledger P0 retro', added: '2026-10-03', updated: '2026-10-03', labels: ['Ledger'], access: ['Everyone'] },
  { id: 'd2', title: 'Engineering fleet policy', added: '2026-03-10', updated: '2026-03-10', labels: ['Process'], access: ['Everyone'] },
  { id: 'd3', title: 'Relay 2.0 research notes', added: '2026-11-14', updated: '2026-11-20', labels: ['Relay 2.0'], access: ['Software Platform', 'HMI & UX'] },
  { id: 'd4', title: 'Relay ownership handover', added: '2026-09-30', updated: '2026-11-21', labels: ['Relay 2.0', 'Decisions'], access: ['Leads group'] },
  { id: 'd5', title: 'Benchbook booking guide', added: '2026-11-10', updated: '2026-11-10', labels: ['Process'], access: ['Everyone'] },
];
export const LLM_GROUPS = [
  { name: 'Leads group', mode: 'Allow', include: ['Daniel Osei', 'Priya Raman', 'Harish Prasad', 'Kavya Iyer'], exclude: [] },
  { name: 'Relay 2.0 partners', mode: 'Allow', include: ['Software Platform (CI/CD)', 'Embedded Software India', 'HMI & UX Design'], exclude: ['Contractors'] },
];
