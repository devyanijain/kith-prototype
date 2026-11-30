// Kith v2 prototype: hash router, question classifier, interactions.
import * as C from './components.js';
import * as CO from './company.js';
import * as DS from './design-system.js';
const answer = (qo, state) => (qo.noun === 'company' ? CO.companyAnswer(qo) : C.answerFor(qo, state));
import { PEOPLE, PROJECTS, TEAMS, DEPTS, QUESTIONS, HOME, PERSON_ABOUT, CHANGELOG, LLM_THREADS, LLM_OWNER, LLM_APPEARANCE, ME, LLM_ANSWERS, LLM_GROUPS, LLM_DOCS, TODAY, workingOn, localTime, overlapText, AROUND } from './data.js';

const root = document.getElementById('app');
const S = { dim: '3d', center: false, view: 'person', play: true, zoom: 1, pan: { x: 0, y: 0 }, anim: false, menu: false, search: false, hover: '', tl: undefined, range: undefined, cl: undefined, suggest: false, q: '', llm: { variant: 'a', info: false, thread: null, typing: false }, settings: {}, history: [] };

// ---------- classifier: noun picks layout, question word orders it ----------
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’']/g, "'").replace(/[?.!]/g, '').trim();
const W_WORDS = ['who', 'what', 'when', 'why', 'how', 'where', 'which'];
const BLOCKED = ['salary', 'salaries', 'paid', 'home address', 'where does .* live', 'dm', 'direct message', 'private message', 'religion', 'politic', 'vote', 'dating', 'relationship with', 'is .* gay', 'health', 'pregnan', 'what does .* think of', 'opinion of', 'race', 'racist', 'follow her', 'follow him', 'track'];
const COMPANY_WORDS = ['aster', 'company', 'pto', 'holiday', 'sales', 'revenue', 'founded', 'policy', 'benefits'];
export function classify(raw) {
  const q = norm(raw);
  const exact = QUESTIONS.find((x) => norm(x.q) === q);
  if (exact) return exact;
  if (BLOCKED.some((b) => new RegExp('\\b' + b).test(q))) return { noun: 'guard', kind: 'blocked', q: raw, reason: 'This is something Kith doesn\'t answer. It covers work context only: people\'s roles, projects, teams and how to reach them.', person: 'p027' };
  const w = W_WORDS.find((x) => q.startsWith(x + ' ') || q.includes(' ' + x + ' ')) || 'what';
  const ww = w === 'which' ? 'who' : w;
  // Full names first; a first name only counts when exactly one person has it.
  const words = new Set(q.split(/\s+/).map((x) => x.replace(/'s$/, '')));
  let people = Object.keys(PEOPLE).filter((id) => q.includes(norm(PEOPLE[id].name)));
  if (!people.length) { const byFirst = {}; Object.keys(PEOPLE).forEach((id) => { const f = norm(PEOPLE[id].name).split(' ')[0]; (byFirst[f] = byFirst[f] || []).push(id); }); people = Object.entries(byFirst).filter(([f, ids]) => ids.length === 1 && words.has(f)).map(([, ids]) => ids[0]); }
  const projects = Object.keys(PROJECTS).filter((id) => [PROJECTS[id].name, PROJECTS[id].fullName, ...(PROJECTS[id].aliases || [])].some((n) => n && q.includes(norm(n))));
  if (people.length && projects.length) return { noun: 'person+project', w: ww, subj: people, proj: projects[0], q: raw, a: `${people.map((p) => PEOPLE[p].name).join(' and ')} on ${PROJECTS[projects[0]].name}: ${PERSON_ABOUT[people[0]]}`, sources: 6 };
  if (projects.length) { const p = PROJECTS[projects[0]]; const match = QUESTIONS.find((x) => x.subj === projects[0] && x.w === ww); return { noun: 'project', w: ww, subj: projects[0], q: raw, a: match ? match.a : `${p.name}: ${p.about} ${PEOPLE[p.poc].name} is the point of contact.`, sources: match ? match.sources : 6 }; }
  if (people.length) { const id = people[0]; const match = QUESTIONS.find((x) => x.subj === id && x.w === ww); return { noun: 'person', w: ww, subj: id, q: raw, a: match ? match.a : PERSON_ABOUT[id], sources: match ? match.sources : 5 }; }
  if (CO.taskFor(q) || COMPANY_WORDS.some((k) => q.includes(k))) return { noun: 'company', w: ww, subj: 'aster', q: raw };
  if (q.split(' ').length <= 2 && !W_WORDS.some((x) => q.startsWith(x))) return { noun: 'guard', kind: 'ambiguous', q: raw, reason: `"${raw}" could mean several things at Aster. Try a full question, like "Who owns ${raw}?"`, person: 'p027' };
  return { noun: 'guard', kind: 'unknown', q: raw, reason: 'I couldn\'t find this in Aster\'s connected tools.', person: 'p027' };
}
// Search box: on focus, the three most recent searches. From three characters on, matching questions and people.
const RECENT = [...HOME.topQuestions];
export function suggestionsFor(text) {
  const t = norm(text || '');
  if (t.length < 3) return RECENT.slice(0, 3);
  const qs = QUESTIONS.filter((x) => x.noun !== 'company' && norm(x.q).includes(t)).map((x) => x.q);
  const ppl = Object.values(PEOPLE).filter((p) => norm(p.name).includes(t)).map((p) => `Who is ${p.name}?`);
  const m = [...new Set([...qs, ...ppl])].slice(0, 6);
  return m.length ? m : [`Ask "${text}"`];
}
const highlightFor = (qo) => {
  if (!qo) return [];
  if (qo.noun === 'person') return [qo.subj];
  if (qo.noun === 'person+project') return qo.subj;
  if (qo.noun === 'project') { const p = PROJECTS[qo.subj]; const ids = new Set([p.poc]); (CHANGELOG[qo.subj] || []).forEach((c) => ids.add(c.by)); return [...ids]; }
  return [];
};

// ---------- routes ----------
function parse() {
  const h = decodeURIComponent(location.hash.slice(1) || '/home');
  const [path, query] = h.split('?'); const parts = path.split('/').filter(Boolean);
  const params = new URLSearchParams(query || '');
  return { parts, params };
}
export function go(hash) { if (location.hash !== '#' + hash) { S.history.push(location.hash); location.hash = hash; } else render(); }

function render() {
  const { parts, params } = parse();
  const [r, a] = parts;
  { const key = parts.join('/') + '?' + (params.get('q') || ''); if (key !== S.routeKey) { S.routeKey = key; S.view = S.keepView || defaultView(); S.keepView = ''; } }
  let html = '';
  // Each person's LLM keeps its own conversation: switching people starts a fresh thread.
  if (r === 'llm' && S.llm.who !== (a || LLM_OWNER)) S.llm = { variant: S.llm.variant, info: false, thread: null, typing: false, who: a || LLM_OWNER };
  if (r === 'design-system') html = DS.designSystemPage(a || 'overview', { menuOpen: S.menu, searchOpen: S.search });
  else if (r === 'settings') html = C.settingsPage(a || 'personal', { ...S.settings, menuOpen: S.menu, searchOpen: S.search });
  else if (r === 'llm') html = C.llmPage(a || LLM_OWNER, { menuOpen: S.menu, searchOpen: S.search, heroBg: (a || LLM_OWNER) === LLM_OWNER && S.heroBg !== undefined ? (S.heroBg || C.TEAMS_HUE(LLM_OWNER)) : '', variant: 'a', owner: params.get('owner') === '1', info: S.llm.info, thread: S.llm.thread, typing: S.llm.typing, empty: params.get('empty') === '1' && !S.llm.thread, error: params.get('error') === '1' ? 'TomásLLM couldn\'t reach Confluence. The answer may be missing the release plan.' : '' });
  else {
    let panel = '', hl = [];
    if (r === 'ask' && params.get('q')) {
      const qo = classify(params.get('q')); hl = highlightFor(qo);
      panel = C.panelBar({ title: '' }) + (params.get('loading') === '1' ? loadingPanel(params.get('q')) : answer(qo, { tl: S.tl, range: S.range, cl: S.cl })) + C.disclaimer;
    } else if (r === 'person' && PEOPLE[a]) { hl = [a]; panel = C.panelBar() + C.personPanel(a) + C.disclaimer; }
    else if (r === 'team' && TEAMS[a]) { hl = Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === a); panel = C.panelBar() + C.teamPanel(a) + C.disclaimer; }
    else if (r === 'project' && PROJECTS[a]) { const qo = { noun: 'project', w: 'what', subj: a, q: '', a: PROJECTS[a].about + ' ' + PROJECTS[a].why, sources: 8 }; hl = highlightFor(qo); panel = C.panelBar() + C.projectAnswer(qo, { tl: S.tl, range: S.range, cl: S.cl }) + C.disclaimer; }
    else panel = `<div style="padding-top:${C.SP.s8}">${C.homePanel()}</div>` + C.disclaimer;
    html = C.appShell({ top: C.topBar({ q: S.q, suggestOpen: S.suggest, suggestions: suggestionsFor(S.q), page: r || 'home', menuOpen: S.menu, searchOpen: S.search }), page: r === 'llm' ? 'llm' : 'home', map: C.mapPane({ dim: S.dim, view: S.view, subject: subjectNow(), play: S.play, highlight: hl, hover: S.hover, wide: !r || r === 'home', zoom: S.zoom, size: S.mapSize || 'normal', legendOpen: !!S.legend }), panel });
  }
  const keep = !S.anim && S.lastHash === location.hash ? document.getElementById('k-panel')?.scrollTop : null;
  const ob = S.lastHash === location.hash && document.querySelector('.k-llm-body'); const llmPrev = ob ? { top: ob.scrollTop, n: ob.querySelectorAll('.k-user-msg').length } : null; S.lastHash = location.hash;
  root.innerHTML = html;
  bind();
  const pnl = document.getElementById('k-panel');
  if (pnl && keep != null) pnl.scrollTop = keep;
  if (pnl && S.anim) { pnl.classList.add('k-enter'); pnl.scrollTop = 0; pnl.addEventListener('animationend', () => pnl.classList.remove('k-enter'), { once: true }); S.anim = false; }
  if (r === 'llm') pinLastQuestion(llmPrev);
  if (r === 'ask' || r === 'person' || r === 'project' || r === 'team') { const h = document.querySelector('#k-panel h2, #k-panel [aria-label="Answer"]'); if (h && S.focusPanel) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); S.focusPanel = false; } }
  applyZoom();
  bindMap();
  animateSeg(); if (S.mapSwap) { const inner = document.querySelector('[data-zoom-inner]'); if (inner && !matchMedia('(prefers-reduced-motion: reduce)').matches) { inner.classList.add('k-map-swap'); if (!(S.dim === '3d' && isHome())) inner.classList.add('k-map-pop'); inner.addEventListener('animationend', (e) => { if (e.target === inner) inner.classList.remove('k-map-swap', 'k-map-pop'); }, { once: false }); } S.mapSwap = false; }
}
function hl3d() { const { parts, params } = parse(); return parts[0] === 'ask' ? highlightFor(classify(params.get('q') || '')) : parts[0] === 'person' ? [parts[1]] : []; }
const loadingPanel = (q) => C.loadingPanel(q);

// Segmented control: the ink thumb slides from the old option to the new one with a little overshoot.
function animateSeg() {
  const a = S.segAnim; S.segAnim = null; if (!a || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const grp = document.querySelector(`[data-seg="${a.action}"]`); if (!grp) return;
  const from = grp.querySelector(`[data-action="${a.action}:${a.from}"]`), to = grp.querySelector('[aria-pressed="true"]'); if (!from || !to) return;
  const g = grp.getBoundingClientRect(), f = from.getBoundingClientRect(), t = to.getBoundingClientRect();
  const thumb = document.createElement('span'); thumb.className = 'k-seg-thumb';
  Object.assign(thumb.style, { left: (f.left - g.left - 1) + 'px', top: (f.top - g.top - 1) + 'px', width: f.width + 'px', height: f.height + 'px' });
  const keepBg = to.style.background, keepFg = to.style.color; const onBg = getComputedStyle(to).backgroundColor, onFg = getComputedStyle(to).color, offFg = getComputedStyle(from).color;
  thumb.style.background = onBg; grp.prepend(thumb);
  to.style.setProperty('background', 'transparent', 'important'); to.style.setProperty('color', offFg, 'important');
  requestAnimationFrame(() => requestAnimationFrame(() => { thumb.style.transform = `translateX(${t.left - f.left}px)`; thumb.style.width = t.width + 'px'; to.style.setProperty('color', onFg, 'important'); }));
  const done = () => { if (!thumb.isConnected) return; thumb.remove(); to.style.removeProperty('background'); to.style.removeProperty('color'); to.style.background = keepBg; to.style.color = keepFg; };
  thumb.addEventListener('transitionend', done, { once: true }); setTimeout(done, 600);
}

// ---------- map: hover, drag, 3D spin ----------
// Drag pans when zoomed in (2D and 3D). In 3D at 1x, drag turns the map. Play/pause starts and stops the slow spin.
let raf = 0, r0 = 0.6, vel = 0, clock = 0, target = null, lastT = 0;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// Redraws replace the SVG, so a focused department is focused again afterwards (keyboard users keep their place).
let redrawing = false;
const draw3d = () => { const inner = document.querySelector('[data-zoom-inner]'); if (!inner || !mapIsCurrent()) return; const a = document.activeElement; const fid = a && inner.contains(a) ? a.getAttribute('data-hover') : ''; redrawing = true; inner.innerHTML = C.mapVisual({ dim: '3d', highlight: hlNow(), hover: S.hover, wide: isHome(), rot: r0, t: clock }); if (fid) inner.querySelector(`[data-hover="${fid}"]`)?.focus({ preventScroll: true }); redrawing = false; applyZoom(); };
function turnBy(d) { target = (target === null ? r0 : target) + d; vel = 0; if (still()) { r0 = target; target = null; draw3d(); } else startLoop(); }
function resetView() { S.zoom = 1; S.pan = { x: 0, y: 0 }; applyZoom(); let goal = 0.6; while (goal - r0 > Math.PI) goal -= Math.PI * 2; while (r0 - goal > Math.PI) goal += Math.PI * 2; target = goal; vel = 0; if (still()) { r0 = goal; target = null; draw3d(); } else startLoop(); }
// Turn a department to the front (its angle on the globe, facing the viewer).
function focusDept(id) { const ds = Object.values(DEPTS); const i = ds.findIndex((d) => d.id === id); if (i < 0) return; let goal = Math.PI / 2 - (i / ds.length) * Math.PI * 2; while (goal - r0 > Math.PI) goal -= Math.PI * 2; while (r0 - goal > Math.PI) goal += Math.PI * 2; target = goal; vel = 0; if (still()) { r0 = goal; target = null; draw3d(); } else startLoop(); }
// One loop drives the 3D map: the slow spin (Play), momentum after a drag, turning to a department, and the halos and arcs.
function startLoop() {
  cancelAnimationFrame(raf); lastT = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; const host = document.querySelector('[data-map]');
    if (!host || !(S.dim === '3d' && isHome())) return;
    const dragging = host.classList.contains('k-panning');
    if (!dragging) {
      if (target !== null) { r0 += (target - r0) * 0.12; if (Math.abs(target - r0) < 0.002) { r0 = target; target = null; } }
      else if (Math.abs(vel) > 0.0004) { r0 += vel; vel *= 0.94; }
      else if (S.play && !S.hover) r0 += 0.003;
    }
    if (S.play) clock += dt;
    draw3d();
    if (S.play || target !== null || Math.abs(vel) > 0.0004 || dragging) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}
function bindMap() {
  cancelAnimationFrame(raf);
  const host = document.querySelector('[data-map]'); if (!host) return;
  const three = S.dim === '3d' && isHome();
  let down = null;
  // A drag (mouse or finger) can start anywhere, dots included; it only takes the pointer once it moves, so a tap still opens the dot.
  host.onpointerdown = (e) => {
    if (S.zoom <= 1 && !three) return;
    down = { x: e.clientX, y: e.clientY, px: S.pan.x, py: S.pan.y, w: host.clientWidth, h: host.clientHeight, moved: false, id: e.pointerId };
  };
  host.onpointermove = (e) => {
    if (!down) return;
    if (!down.moved && Math.abs(e.clientX - down.x) + Math.abs(e.clientY - down.y) > 3) { down.moved = true; host.classList.add('k-panning'); try { host.setPointerCapture(down.id); } catch (_) {} if (S.hover) S.hover = ''; target = null; if (three && !still()) startLoop(); }
    if (!down.moved) return;
    if (S.zoom > 1) { S.pan = { x: down.px + (e.clientX - down.x) / down.w / S.zoom, y: down.py + (e.clientY - down.y) / down.h / S.zoom }; applyZoom(); }
    else if (three) { const d = (e.clientX - down.x) * 0.01; r0 += d; vel = d; down.x = e.clientX; draw3d(); }
  };
  // Letting go keeps the globe turning a little, then it slows to a stop.
  host.onpointercancel = host.onpointerup = () => { if (down?.moved) host.dataset.dragged = '1'; const was = down?.moved; down = null; host.classList.remove('k-panning'); setTimeout(() => delete host.dataset.dragged, 0); if (three && was && !still()) startLoop(); };
  // Hover card shows only while the pointer is on a dot or a department.
  host.onmouseover = (e) => { if (down?.moved) return; if (document.activeElement?.matches?.('[data-map] [data-hover^="d:"]')) return; const id = e.target.closest?.('[data-hover]')?.dataset.hover || ''; if (id !== S.hover) { S.hover = id; three ? draw3d() : redrawMap(); } };
  host.onmouseleave = () => { if (S.hover) { S.hover = ''; three ? draw3d() : redrawMap(); } };
  // Keyboard: arrows turn the 3D map, Home resets it, + and - zoom. Focusing a department shows its card and holds the spin.
  host.onkeydown = (e) => {
    if (three && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); turnBy(e.key === 'ArrowLeft' ? -0.45 : 0.45); }
    else if (three && e.key === 'Home') { e.preventDefault(); resetView(); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); S.zoom = Math.min(3, +(S.zoom + 0.5).toFixed(2)); applyZoom(); }
    else if (e.key === '-') { e.preventDefault(); S.zoom = Math.max(1, +(S.zoom - 0.5).toFixed(2)); applyZoom(); }
  };
  host.addEventListener('focusin', (e) => { const id = e.target.closest?.('[data-hover^="d:"]')?.dataset.hover; if (id && id !== S.hover) { S.hover = id; if (three && !redrawing) draw3d(); } });
  host.addEventListener('focusout', () => { if (redrawing) return; setTimeout(() => { if (!host.contains(document.activeElement) && S.hover.startsWith('d:')) { S.hover = ''; three ? draw3d() : redrawMap(); } }, 0); });
  if (three) { draw3d(); if (!still()) startLoop(); }
}

// ---------- settings: access page ----------
// The first change takes a snapshot, so Cancel can put groups and "who can ask" back exactly as they were.
// What you typed, matched to a directory name if there is one (exact, then starts with, then contains).
function resolveWho(v) { const k = v.trim().toLowerCase(); if (!k) return ''; const all = C.accessEntries(); const hit = all.find((e) => e.name.toLowerCase() === k) || all.find((e) => e.name.toLowerCase().startsWith(k)) || all.find((e) => e.name.toLowerCase().includes(k)); return hit ? hit.name : v.trim(); }
// Adding to include takes the name off exclude (and the other way round), so a name is never in both.
const whoList = (target) => target === 'ask' ? C.ACCESS_WHO : LLM_GROUPS[+target.slice(1)];
const whoInput = (target) => document.getElementById('k-who-' + target);
// Adding to include takes the name off exclude (and the other way round), so a name is never in both.
function addWho(target, side, name) {
  const obj = whoList(target); if (!obj) return; touchAccess();
  const other = side === 'include' ? 'exclude' : 'include';
  obj[other] = obj[other].filter((x) => x !== name); if (!obj[side].includes(name)) obj[side].push(name);
  render(); whoInput(target)?.focus({ preventScroll: true });
}
function closeWho() { document.querySelectorAll('.k-who-menu').forEach((m) => m.remove()); }
function bindAccess() {
  document.querySelectorAll('input[id^="k-who-"]').forEach((inp) => {
    const target = inp.id.slice(6); const obj = () => whoList(target) || { include: [], exclude: [] };
    const show = () => { closeWho(); const html = C.whoMenu(target, inp.value, [...obj().include, ...obj().exclude]); if (html) inp.closest('label').parentElement.insertAdjacentHTML('beforeend', html); };
    inp.addEventListener('input', show);
    inp.addEventListener('focus', () => { if (inp.value) show(); });
    inp.addEventListener('blur', () => setTimeout(closeWho, 120));
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeWho(); return; }
      if (e.key !== 'Enter') return; e.preventDefault(); const v = resolveWho(inp.value); if (v) addWho(target, 'include', v);
    });
  });
  const gn = document.getElementById('k-grp-name');
  if (gn) {
    gn.focus({ preventScroll: true });
    const done = () => { const g = LLM_GROUPS[S.settings.grpRename]; if (g && gn.value.trim() !== g.name) { touchAccess(); g.name = gn.value.trim(); } S.settings.grpRename = undefined; render(); };
    gn.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); done(); } if (e.key === 'Escape') { S.settings.grpRename = undefined; render(); } });
    gn.addEventListener('blur', () => { if (S.settings.grpRename !== undefined) done(); });
  }
}
// Keep focus in the input while picking from its suggestions.
document.addEventListener('mousedown', (e) => { if (e.target.closest('.k-who-menu')) e.preventDefault(); });

// Switches animate in place: the new state's styles are copied onto the live element, so the knob slides and the
// track fades instead of the switch being redrawn.
function flipSwitch(el) {
  const on = el.getAttribute('aria-checked') !== 'true'; const t = document.createElement('div');
  t.innerHTML = C.switchControl({ on, label: el.getAttribute('aria-label'), action: el.dataset.action, icon: el.firstElementChild?.innerHTML || '' });
  const nb = t.firstElementChild; el.setAttribute('aria-checked', on); el.style.cssText = nb.style.cssText; if (el.firstElementChild && nb.firstElementChild) el.firstElementChild.style.cssText = nb.firstElementChild.style.cssText;
  return on;
}
// ---------- sheets ----------
// Sheets live in their own root outside #app, so the page under them never re-renders or re-animates.
const SH = { kind: '' };
function sheetRoot() { let r = document.getElementById('k-sheet-root'); if (!r) { r = document.createElement('div'); r.id = 'k-sheet-root'; document.body.appendChild(r); } return r; }
function openSheet(html, { still = false } = {}) {
  const r = sheetRoot(); r.innerHTML = html; const sh = r.firstElementChild; if (!sh) return;
  if (still) sh.classList.add('k-still');
  else { const f = sh.querySelector('input, textarea'); setTimeout(() => (f || sh.querySelector('[data-action="sheet-close"]:not(.k-sheet-scrim)'))?.focus({ preventScroll: true }), 80); }
}
function closeSheet() {
  const r = document.getElementById('k-sheet-root'); const sh = r && r.firstElementChild; SH.kind = ''; if (!sh) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { r.innerHTML = ''; return; }
  sh.classList.remove('k-still'); sh.classList.add('k-out'); setTimeout(() => sh.remove(), 220);
}
const sheetField = (k) => document.getElementById('k-sheet-' + k);
function compose(kind, to, label, id = '') { Object.assign(SH, { kind: 'compose', to: label, via: kind }); openSheet(C.composeSheet(kind, to, label, id)); }
// A cited row, card or source pill: teams, people and projects open their page; channels and addresses open a
// message; anything else (a Slack message, email thread, doc or rule) opens in the source sheet.
function openRef(a) {
  const t = document.createElement('textarea'); t.innerHTML = (a.getAttribute('aria-label') || a.textContent || '').replace(/^Open /, ''); t.innerHTML = t.value; const title = t.value.trim();
  const find = (o) => Object.entries(o).find(([, x]) => x.name === title);
  const team = find(TEAMS); if (team) return go('/team/' + team[0]);
  const person = find(PEOPLE); if (person) return go('/person/' + person[0]);
  const proj = find(PROJECTS); if (proj) return go('/project/' + proj[0]);
  if (/^#[\w.-]+$/.test(title)) return compose('slack', title, title);
  if (/^[^\s@]+@[^\s@]+$/.test(title)) return compose('email', title, title);
  const head = a.closest('ul')?.previousElementSibling?.textContent || ''; const html = a.innerHTML.toLowerCase();
  const group = /Slack/.test(head) || html.includes('slack') ? 'Slack' : /Gmail/.test(head) || html.includes('gmail') ? 'Gmail' : /Teams/.test(head) ? 'Teams' : 'Docs';
  const sub = a.textContent.replace(title, '').replace(/\s+/g, ' ').trim();
  Object.assign(SH, { kind: 'source', title, app: group === 'Docs' ? '' : group });
  openSheet(C.sourceSheet(title, sub, group));
}
// ---------- settings: documents, integrations, rules ----------
// The first change on a settings page takes a snapshot, so Cancel puts everything back as it was at the last save.
function touchAccess() { if (!S.settings.snap) S.settings.snap = JSON.stringify({ g: LLM_GROUPS, w: C.ACCESS_WHO, d: LLM_DOCS, l: C.DOC_LABELS, r: C.MY_RULES, u: [...C.LLM_USE] }); S.settings.dirty = true; }
function restoreAccess() {
  if (!S.settings.snap) return; const o = JSON.parse(S.settings.snap);
  LLM_GROUPS.splice(0, LLM_GROUPS.length, ...o.g); C.ACCESS_WHO.include = o.w.include; C.ACCESS_WHO.exclude = o.w.exclude;
  LLM_DOCS.splice(0, LLM_DOCS.length, ...o.d); C.DOC_LABELS.splice(0, C.DOC_LABELS.length, ...o.l); C.MY_RULES.do = o.r.do; C.MY_RULES.dont = o.r.dont;
  C.LLM_USE.clear(); o.u.forEach((x) => C.LLM_USE.add(x));
}
function markDirty() { touchAccess(); const bar = document.querySelector('.k-savebar'); if (bar && !bar.dataset.dirty) bar.outerHTML = C.saveBarHTML(true); }
const selectedDocs = () => (S.settings.selected || []).map((id) => LLM_DOCS.find((d) => d.id === id)).filter(Boolean);
function refreshAccessSheet(added = '') { render(); if (SH.kind === 'access') openSheet(C.accessSheet(SH.ids, { justAdded: added }), { still: true }); }
let docN = 0;
function addDocs(files) {
  const names = [...files].map((f) => f.name).filter(Boolean); if (!names.length) return;
  touchAccess();
  const ids = names.map((n) => { const id = 'u' + (++docN); LLM_DOCS.unshift({ id, title: n.replace(/\.[^.]+$/, ''), added: TODAY, updated: TODAY, labels: [], access: [] }); return id; });
  S.settings.label = 'All'; render();
  toast(names.length === 1 ? `Added ${names[0]}. Choose who it's available to.` : `Added ${names.length} documents. Choose who they're available to.`);
  Object.assign(SH, { kind: 'access', ids }); openSheet(C.accessSheet(ids));
}
document.getElementById('k-file')?.addEventListener('change', (e) => { addDocs(e.target.files); e.target.value = ''; });
// New label from the field under the tabs; it's also added to any selected documents.
function addLabel() {
  const nl = document.getElementById('k-new-label'); const v = nl ? nl.value.trim() : ''; if (!v) { nl?.focus(); toast('Name the label first'); return; }
  if (!C.DOC_LABELS.some((l) => l.toLowerCase() === v.toLowerCase())) { touchAccess(); C.DOC_LABELS.push(v); }
  const name = C.DOC_LABELS.find((l) => l.toLowerCase() === v.toLowerCase()); const docs = selectedDocs();
  if (docs.length) { touchAccess(); docs.forEach((d) => { if (!d.labels.includes(name)) d.labels.push(name); }); }
  S.settings.newLabel = false; render(); toast(docs.length ? `Labelled ${docs.length === 1 ? docs[0].title : docs.length + ' documents'} ${name}` : `Added the ${name} label`);
}
// Popover menus pin under the button that opened them; they're drawn outside the scrolling table so nothing clips them.
function placePops() {
  document.querySelectorAll('.k-pop').forEach((m) => {
    const b = document.querySelector(`[data-action="${m.dataset.anchor}"]`); if (!b) { m.remove(); return; }
    const r = b.getBoundingClientRect(); const w = m.offsetWidth, h = m.offsetHeight;
    const top = r.bottom + 4 + h > innerHeight - 8 ? r.top - h - 4 : r.bottom + 4;
    Object.assign(m.style, { top: top + 'px', left: Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px', visibility: 'visible' });
  });
}
addEventListener('scroll', () => { if (document.querySelector('.k-pop')) placePops(); }, true);
function bindSettings() {
  document.querySelectorAll('tbody input[data-row-id]').forEach((cb) => cb.addEventListener('change', () => { const sel = new Set(S.settings.selected || []); cb.checked ? sel.add(cb.dataset.rowId) : sel.delete(cb.dataset.rowId); S.settings.selected = [...sel]; render(); }));
  const all = document.querySelector('input[data-sel-all]');
  if (all) {
    const rows = [...document.querySelectorAll('tbody input[data-row-id]')]; const on = rows.filter((r) => r.checked).length;
    all.checked = rows.length > 0 && on === rows.length; all.indeterminate = on > 0 && on < rows.length;
    all.addEventListener('change', () => { const ids = rows.map((r) => r.dataset.rowId); const sel = new Set(S.settings.selected || []); ids.forEach((id) => (all.checked ? sel.add(id) : sel.delete(id))); S.settings.selected = [...sel]; render(); });
  }
  const nl = document.getElementById('k-new-label');
  if (nl) { nl.focus({ preventScroll: true }); nl.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addLabel(); } if (e.key === 'Escape') { S.settings.newLabel = false; render(); } }); }
  const re = document.getElementById('k-rule'); if (re) { re.focus({ preventScroll: true }); re.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-action^="rule-save:"]')?.click(); } }); }
  const oq = document.getElementById('k-oq'); if (oq) { oq.focus({ preventScroll: true }); oq.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); document.querySelector('[data-action^="oq-send:"]')?.click(); } }); }
  placePops();
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.querySelector('#k-sheet-root .k-sheet:not(.k-out)')) closeSheet(); });

// ---------- events ----------
function bind() {
  document.querySelectorAll('[data-form="ask"]').forEach((ask) => {
    const input = ask.querySelector('input');
    if (input.id === 'k-ask') {
      input.addEventListener('focus', () => { if (!S.suggest) { S.suggest = true; S.q = input.value; rerenderKeepFocus(); } });
      input.addEventListener('input', () => { S.q = input.value; rerenderKeepFocus(); });
    }
    input.addEventListener('keydown', (e) => { if (e.key === 'Escape') { S.suggest = false; S.search = false; render(); } });
    ask.addEventListener('submit', (e) => { e.preventDefault(); const v = input.value.trim(); if (v) { S.search = false; submitAsk(v); } });
  });
  bindAccess(); bindSettings();
  const llmForm = document.querySelector('[data-form="llm"]');
  if (llmForm) llmForm.addEventListener('submit', (e) => { e.preventDefault(); const v = llmForm.querySelector('input').value.trim(); if (v) llmAsk(v); });
  document.querySelectorAll('[data-drop]').forEach((z) => {
    z.addEventListener('dragover', (e) => { e.preventDefault(); if (!S.settings.dragging) { S.settings.dragging = true; render(); } });
    z.addEventListener('dragleave', () => { S.settings.dragging = false; render(); });
    z.addEventListener('drop', (e) => { e.preventDefault(); S.settings.dragging = false; if (e.dataTransfer.files.length) addDocs(e.dataTransfer.files); else render(); });
  });
  document.querySelectorAll('input[name="theme"]').forEach((r) => r.addEventListener('change', () => { const v = r.closest('label').textContent.trim().toLowerCase(); applyTheme(v === 'system' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : v); toast((v === 'system' ? 'Following your system' : v[0].toUpperCase() + v.slice(1)) + ' theme'); }));
  document.querySelectorAll('main input, main textarea').forEach((el) => { if (location.hash.includes('settings') && !el.matches('[id^="k-who-"], #k-grp-name, #k-new-label, #k-rule, #k-oq, [data-use], [data-row-id], [data-sel-all]')) el.addEventListener('input', markDirty); });
}
// The map on screen still belongs to the old page for a moment after the address changes; don't redraw it until the page has rendered.
const mapIsCurrent = () => { const p = document.querySelector('.k-map'); return !p || p.classList.contains('k-map-home') === isHome(); };
function redrawMap() { const m = document.querySelector('[data-zoom-inner]'); if (!m || !mapIsCurrent()) return; m.innerHTML = C.mapVisual({ dim: S.dim, view: S.view, subject: subjectNow(), highlight: hlNow(), hover: S.hover, wide: isHome() }); applyZoom(); }
// Zoom inside the map box: change the SVG viewBox, so the map never grows behind the panel. Drag to pan when zoomed in.
function applyZoom() {
  if (S.zoom <= 1) S.pan = { x: 0, y: 0 };
  document.querySelectorAll('[data-zoom-inner] > svg').forEach((svg) => {
    if (!svg.dataset.vb) svg.dataset.vb = svg.getAttribute('viewBox');
    const [x, y, w, h] = svg.dataset.vb.split(/\s+/).map(Number); const z = S.zoom; const nw = w / z, nh = h / z;
    const cx = Math.min(Math.max(x + (w - nw) / 2 - S.pan.x * w, x), x + w - nw), cy = Math.min(Math.max(y + (h - nh) / 2 - S.pan.y * h, y), y + h - nh);
    svg.setAttribute('viewBox', `${cx} ${cy} ${nw} ${nh}`);
  });
}
// Chat: the newest question sits at the top of the thread; a spacer makes room below it.
// Pin the newest question near the top. Only a newly sent question glides there; typing dots, streamed text and sources
// re-render in place at the same scroll position, so the thread doesn't jump back to the top and slide down on every update.
function pinLastQuestion(prev) {
  const body = document.querySelector('.k-llm-body'); if (!body) return;
  const qs = body.querySelectorAll('.k-user-msg'); const last = qs[qs.length - 1]; if (!last || !S.llm.thread) return;
  const thread = body.querySelector('.k-thread') || body.firstElementChild;
  let sp = body.querySelector('.k-spacer'); if (!sp) { sp = document.createElement('div'); sp.className = 'k-spacer'; sp.setAttribute('aria-hidden', 'true'); thread.after(sp); }
  sp.style.height = '0px';
  const top = last.getBoundingClientRect().top - body.getBoundingClientRect().top - 16;
  // Room below the thread so the question can reach the top, measured from where the content ends (scrollHeight never drops below the box).
  const end = sp.getBoundingClientRect().top - body.getBoundingClientRect().top + (parseFloat(getComputedStyle(body).paddingBottom) || 0);
  const need = top + body.clientHeight - end; sp.style.height = Math.max(0, need) + 'px';
  const fresh = !prev || qs.length > prev.n;
  body.style.scrollBehavior = 'auto';
  if (fresh) {
    if (prev) body.scrollTop = prev.top;
    body.style.scrollBehavior = '';
    body.scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  } else { body.scrollTop = prev.top; body.style.scrollBehavior = ''; }
}
// Move to a new answer: fade the old panel out to the left, then slide the new one in.
function transitionTo(hash) {
  const pnl = document.getElementById('k-panel');
  if (!pnl || matchMedia('(prefers-reduced-motion: reduce)').matches) { S.anim = true; go(hash); return; }
  pnl.classList.add('k-leave'); setTimeout(() => { S.anim = true; go(hash); }, 140);
}
// The answer's subject: the person the map is about (primary). "You" is shown as secondary.
const subjectNow = () => { const { parts, params } = parse(); const [r, a] = parts;
  if (r === 'person') return a; if (r === 'team') return TEAMS[a]?.lead; if (r === 'project') return PROJECTS[a]?.poc;
  if (r === 'ask' && params.get('q')) { const qo = classify(params.get('q')); if (!qo) return ''; if (qo.noun === 'project' && PROJECTS[qo.subj]) return PROJECTS[qo.subj].poc; if (qo.noun === 'team' && TEAMS[qo.subj]) return TEAMS[qo.subj].lead; if (qo.noun === 'person') return qo.subj; return highlightFor(qo)[0] || ''; }
  return ''; };
const isHome = () => { const r = parse().parts[0]; return !r || r === 'home'; };
const hlNow = () => { const { parts } = parse(); return parts[0] === 'team' ? Object.keys(PEOPLE).filter((k) => PEOPLE[k].team === parts[1]) : hl3d(); };
function rerenderKeepFocus() { const pos = document.getElementById('k-ask')?.selectionStart; render(); const i = document.getElementById('k-ask'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch (_) {} } }
function submitAsk(v) {
  if (v.startsWith('Ask "')) v = v.slice(5, -1);
  { const k = RECENT.indexOf(v); if (k > -1) RECENT.splice(k, 1); RECENT.unshift(v); }
  S.suggest = false; S.q = v; S.tl = undefined; S.range = undefined; S.cl = undefined; S.focusPanel = true;
  transitionTo('/ask?q=' + encodeURIComponent(v) + '&loading=1');
  // The loading screen and the answer are one step: the answer replaces the loading entry, so Back goes straight home.
  setTimeout(() => { const h = '/ask?q=' + encodeURIComponent(v); if (location.hash.includes('loading=1')) { history.replaceState(null, '', '#' + h); render(); } else go(h); }, 840);
}
// An LLM's answer: its own answers first, then the questions anyone can ask about a person (working on, reach, ask instead).
function llmAnswer(who, v) {
  const p = PEOPLE[who]; if (!p) return null; const fn = p.name.split(' ')[0];
  const own = (LLM_ANSWERS[who] || []).find(([re]) => re.test(v)); if (own) return own[1];
  if (/working on|work on|busy with/i.test(v)) { const w = workingOn(who).map((x) => x.name); return { text: w.length ? `${fn} is working on ${w.join(' and ').replace(/ and (?=.* and )/g, ', ')} right now. ${PERSON_ABOUT[who].split('. ').slice(1).map((x) => fn + ' ' + x[0].toLowerCase() + x.slice(1)).join('. ')}`.trim() : PERSON_ABOUT[who], sources: [['Docs and work tools', fn + '\'s projects', 'Kith']] }; }
  if (/reach|contact|message|email|slack/i.test(v)) return { text: `${fn} prefers ${p.prefersLabel || 'Slack'}: ${p.slack} on Slack, or ${p.email}. It's ${localTime(who)} ${p.tz} for ${fn} now. ${overlapText(who)}`, sources: [['Docs and work tools', fn + '\'s profile', 'Kith']] };
  if (/ask instead|someone else|who else|who should i ask/i.test(v)) { const alt = (AROUND[who] || []).find(([id, rel]) => rel === 'Manager' || rel === 'Peer'); return alt ? { text: `If ${fn} is busy, ask ${PEOPLE[alt[0]].name} (${PEOPLE[alt[0]].role}), ${alt[1] === 'Manager' ? fn + "'s manager" : 'who works with ' + fn + ' on ' + TEAMS[p.team].name}.`, sources: [['Docs and work tools', TEAMS[p.team].name, 'Team page']] } : null; }
  return null;
}
function llmAsk(v) {
  const who = parse().parts[1] || LLM_OWNER; const fn = (PEOPLE[who] || PEOPLE[LLM_OWNER]).name.split(' ')[0];
  const base = S.llm.thread || (LLM_THREADS[who] || []).slice();
  S.llm.thread = base.concat([{ from: 'user', text: v }]); S.llm.typing = true; render();
  setTimeout(() => {
    S.llm.typing = false;
    const known = llmAnswer(who, v) || (who !== 'p010' ? { text: `Here's what ${fn} has shared about that: it's covered in ${fn}'s ${(C.LLM_TOPICS_OF ? '' : '')}team docs. For anything more specific, message ${fn} directly.`, sources: [['Docs and work tools', fn + '\'s shared notes', 'Confluence']] } : /relay|own/i.test(v) ? { text: 'Kavya Iyer has run Relay day to day since the September reorg. I am still listed as owner on paper, but send Relay questions and access requests to her.', sources: [['Slack', 'Who owns Relay now?', '#relay-help'], ['Docs and work tools', 'Relay ownership', 'Confluence · Platform']] }
      : /car|book|slot|bench/i.test(v) ? { text: 'Anika Rao runs the engineering-car queue. Book in Benchbook; she confirms slots within a day. The old Confluence page saying I approve slots is out of date.', sources: [['Slack', 'Engineering car for audio ECU build', '#vs-platform'], ['Docs and work tools', 'Engineering fleet policy', 'Confluence']] }
      : /ledger|p0|incident/i.test(v) ? { text: 'The Ledger P0 is closed. Follow-ups run through December, which is why my replies are slow. The postmortem is in Confluence.', sources: [['Docs and work tools', 'Ledger P0 postmortem', 'Confluence · Platform']] }
      : /freeze|holiday|release/i.test(v) ? { text: 'The holiday OTA freeze runs December 15 to January 5. Only safety and security fixes with Functional Safety and Cybersecurity sign-off go out. Priya Raman approves.', sources: [['Docs and work tools', 'R01 · Holiday OTA freeze', 'Rule · OTA']] }
      : { text: `I don't have anything on that in what ${fn} shared. I've sent the question to ${fn}'s queue, and you can message them on Slack.`, sources: null });
    S.llm.thread = S.llm.thread.concat([{ from: 'llm', ...known }]); render();
  }, 900);
}
function applyTheme(name) { C.setTheme(name); document.documentElement.dataset.theme = name; try { localStorage.setItem('kith-theme', name); } catch (_) {} render(); }
try { const saved = localStorage.getItem('kith-theme'); if (saved && saved !== 'light') { C.setTheme(saved); document.documentElement.dataset.theme = saved; } } catch (_) {}
// Appearance: keep the settings state and the live profile/hero in step, so the chat shows the change at once.
function applyAppearance(key, val) {
  const st_ = S.settings; const prof = C.PROFILE[LLM_OWNER] = C.PROFILE[LLM_OWNER] || { type: 'initials' };
  const pick = (list, k) => (list.find((x) => x.key === k) || list[0]).src;
  const upload = (cb) => { const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/png,image/jpeg'; f.onchange = () => { const file = f.files[0]; if (!file) return; const r = new FileReader(); r.onload = () => cb(r.result); r.readAsDataURL(file); }; f.click(); };
  if (key === 'avType') { st_.avType = val; prof.type = val; if (val === 'image' && !prof.src) prof.src = C.STOCK_AVATAR[0].src; }
  if (key === 'avColor') { st_.avColor = val === 'team' ? '' : val; prof.color = st_.avColor; }
  if (key === 'sticker') { st_.sticker = val; prof.sticker = val; prof.type = 'sticker'; }
  if (key === 'avSrc') { st_.avSrc = pick(C.STOCK_AVATAR, val); prof.src = st_.avSrc; prof.type = 'image'; }
  if (key === 'avUpload') return upload((src) => { st_.avType = 'image'; st_.avSrc = src; Object.assign(prof, { type: 'image', src }); render(); toast('Photo uploaded'); });
  if (key === 'bgMode') { st_.bgMode = val; if (val === 'image') { st_.bgSrc = st_.bgSrc || C.STOCK_BG[0].src; LLM_APPEARANCE[LLM_OWNER] = { src: st_.bgSrc }; S.heroBg = undefined; } else { LLM_APPEARANCE[LLM_OWNER] = S.heroBg || ''; } }
  if (key === 'bgSrc') { st_.bgSrc = pick(C.STOCK_BG, val); LLM_APPEARANCE[LLM_OWNER] = { src: st_.bgSrc }; S.heroBg = undefined; }
  if (key === 'bgUpload') return upload((src) => { st_.bgMode = 'image'; st_.bgSrc = src; LLM_APPEARANCE[LLM_OWNER] = { src }; S.heroBg = undefined; render(); toast('Background uploaded'); });
  render(); toast('Appearance updated');
}
function toast(msg) { const t = document.createElement('div'); t.setAttribute('role', 'status'); t.className = 'k-toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600); }

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-map]')?.dataset.dragged) { e.preventDefault(); return; }
  if (S.settings && S.settings.grpMenu !== undefined && !e.target.closest('[role="menu"], [data-action^="grp-menu"]')) { S.settings.grpMenu = undefined; if (!e.target.closest('[data-action]')) { render(); return; } }
  const el = e.target.closest('[data-action]');
  if (S.legend && !e.target.closest('.k-legend-wrap')) { S.legend = false; if (!el) { render(); return; } }
  if (!el && (S.settings.menu || S.settings.bulkLabel) && !e.target.closest('.k-pop')) { S.settings.menu = ''; S.settings.bulkLabel = false; render(); }
  if (!el) { const ref = e.target.closest('a[href="#"]'); if (ref && !ref.closest('.k-dev')) { e.preventDefault(); openRef(ref); return; } }
  if (!el) { if (S.suggest && !e.target.closest('[data-form="ask"]')) { S.suggest = false; render(); } return; }
  const [act, ...rest] = el.dataset.action.split(':'); const arg = rest.join(':');
  e.preventDefault();
  if (/^grp\d+$/.test(act)) { const i = +act.slice(3), g = LLM_GROUPS[i]; if (g && g.mode !== arg) { touchAccess(); S.segAnim = { action: act, from: g.mode }; g.mode = arg; render(); } return; }
  switch (act) {
    case 'home': S.q = ''; S.suggest = false; S.navAnim = 'close'; go('/home'); break;
    case 'back': S.navAnim = 'back'; history.length > 1 ? history.back() : go('/home'); break;
    case 'ask': submitAsk(arg); break;
    case 'mapsize': S.mapSize = arg; S.hover = ''; render(); setTimeout(() => document.querySelector(arg === 'min' ? '[data-action="mapsize:normal"]' : arg === 'max' ? '[data-action="mapsize:normal"]' : '[data-action="mapsize:max"]')?.focus(), 0); break;
    case 'legend': S.legend = !S.legend; render(); document.querySelector('[data-action="legend"]')?.focus(); break;
    case 'map-reset': resetView(); break;
    case 'focus-dept': if (document.querySelector('[data-map]')?.dataset.dragged) break; focusDept(arg); break;
    case 'person': S.focusPanel = true; if (el.closest('.k-map')) S.keepView = S.view; transitionTo('/person/' + arg); break;
    case 'channel': { const t = TEAMS[arg]; if (t) compose('slack', t.channel, t.channel); break; }
    case 'team': S.focusPanel = true; transitionTo('/team/' + arg); break;
    case 'project': S.tl = undefined; S.cl = undefined; S.range = undefined; transitionTo('/project/' + arg); break;
    case 'dim': if (arg !== S.dim) { S.segAnim = { action: 'dim', from: S.dim }; S.mapSwap = true; } S.dim = arg; S.hover = ''; S.zoom = 1; render(); break;
    case 'view': if (arg !== S.view) { S.segAnim = { action: 'view', from: S.view }; S.mapSwap = true; } S.view = arg; S.hover = ''; S.zoom = 1; render(); break;
    case 'play': S.play = !S.play; render(); break;
    case 'zoom': S.zoom = arg === 'in' ? Math.min(3, +(S.zoom + 0.5).toFixed(2)) : arg === 'out' ? Math.max(1, +(S.zoom - 0.5).toFixed(2)) : 1; applyZoom(); break;
    case 'dept': S.center = false; render(); break;
    case 'expand': C.EXPANDED.has(arg) ? C.EXPANDED.delete(arg) : C.EXPANDED.add(arg); render(); break;
    case 'sw': flipSwitch(el); markDirty(); break;
    case 'use': { const on = flipSwitch(el); touchAccess(); on ? C.LLM_USE.add(arg) : C.LLM_USE.delete(arg); setTimeout(() => render(), 280); break; }
    case 'hero': S.heroBg = arg === 'team' ? '' : arg; S.settings.heroBg = S.heroBg; S.settings.bgMode = 'color'; LLM_APPEARANCE[LLM_OWNER] = S.heroBg; render(); toast('Appearance updated'); break;
    case 'ap': { const [key, ...v] = arg.split(':'); const val = v.join(':'); applyAppearance(key, val); break; }
    case 'page': { const i = arg.lastIndexOf(':'); C.PAGES[arg.slice(0, i)] = +arg.slice(i + 1); render(); break; }
    case 'navgroup': { const { parts } = parse(); const inGroup = (parts[1] || '').startsWith(arg + '-'); const cur = C.NAV_OPEN[arg] !== undefined ? C.NAV_OPEN[arg] : inGroup; C.NAV_OPEN[arg] = !cur; render(); break; }
    case 'menu': S.menu = !S.menu; render(); break;
    case 'search-toggle': S.search = !S.search; render(); if (S.search) setTimeout(() => document.getElementById('k-ask-m')?.focus(), 30); break;
    case 'nav': S.menu = false; ({ home: () => go('/home'), ask: () => { go('/home'); setTimeout(() => document.getElementById('k-ask')?.focus(), 50); }, llm: () => go('/llm/' + LLM_OWNER), 'llm-owner': () => go('/llm/' + LLM_OWNER + '?owner=1'), settings: () => go('/settings/personal'), me: () => go('/person/' + ME), mellm: () => go('/llm/' + ME + '?owner=1&v=c') })[arg](); break;
    case 'tl': { const [, i] = arg.split(':'); S.tl = +i === S.tl ? -1 : +i; render(); break; }
    case 'tlr': { const [, r] = arg.split(':'); S.range = r; render(); break; }
    case 'cl': { const [, i] = arg.split(':'); S.cl = S.cl === +i ? -1 : +i; render(); break; }
    case 'settings': S.settings = { selected: [], heroBg: S.heroBg }; go('/settings/' + arg); break;
    case 'save': { const blank = LLM_GROUPS.findIndex((g) => !g.name.trim()); if (location.hash.includes('llm-access') && blank > -1) { S.settings.grpRename = blank; render(); toast('Name the new group before saving'); break; } S.settings.dirty = false; S.settings.snap = undefined; S.settings.changed = undefined; render(); toast('Saved'); break; }
    case 'cancel': restoreAccess(); S.settings = { selected: [] }; render(); toast('Changes discarded'); break;
    case 'llm': S.llm = { variant: S.llm.variant, info: false, thread: null, typing: false }; go('/llm/' + arg + '?v=' + S.llm.variant); break;
    case 'llm-info': S.llm.info = !S.llm.info; render(); break;
    case 'llm-clear': S.llm.thread = []; S.llm.typing = false; render(); toast('Conversation cleared'); break;
    case 'llm-ask': llmAsk(arg); break;
    case 'llm-variant': S.llm.variant = arg; { const { parts, params } = parse(); params.set('v', arg); go('/' + parts.join('/') + '?' + params.toString()); } break;
    case 'llm-label': S.settings.label = arg; render(); break;
    case 'grp-new': { touchAccess(); LLM_GROUPS.push({ name: '', mode: 'Allow', include: [], exclude: [] }); S.settings.grpMenu = undefined; S.settings.grpRename = LLM_GROUPS.length - 1; render(); document.getElementById('k-grp-name')?.scrollIntoView({ block: 'center', behavior: 'smooth' }); break; }
    case 'grp-rename': S.settings.grpRename = +arg; S.settings.grpMenu = undefined; render(); break;
    case 'grp-menu': S.settings.grpMenu = S.settings.grpMenu === +arg ? undefined : +arg; render(); break;
    case 'grp-del': { const g = LLM_GROUPS[+arg]; touchAccess(); LLM_GROUPS.splice(+arg, 1); S.settings.grpMenu = undefined; render(); toast('Deleted ' + (g && g.name ? g.name : 'the new group') + '. Save to keep the change.'); break; }
    case 'who-rm': { const [target, side, ...n] = arg.split(':'); const obj = whoList(target); if (obj) { touchAccess(); obj[side] = obj[side].filter((x) => x !== n.join(':')); render(); } break; }
    case 'who-add': { const [target, side] = arg.split(':'); const inp = whoInput(target); const v = resolveWho(inp ? inp.value : ''); if (!v) { inp?.focus(); toast('Type a name or team first'); break; } addWho(target, side, v); break; }
    case 'who-pick': { const [target, ...n] = arg.split(':'); const inp = whoInput(target); if (inp) { inp.value = n.join(':'); inp.focus(); } closeWho(); break; }
    case 'contact': { const [id, kind] = arg.split(':'); const p = PEOPLE[id]; if (!p) break; compose(kind, kind === 'slack' ? p.slack : kind === 'email' ? p.email : '+1 (480) 555-0142', p.name, id); break; }
    case 'sheet-close': closeSheet(); break;
    case 'sheet-send': { const m = sheetField('msg'); if (!m || !m.value.trim()) { m?.focus(); toast('Write a message first'); break; } const to = SH.to; closeSheet(); toast(`Sent to ${to}${arg === 'email' ? ' by email' : ' on Slack'}`); break; }
    case 'sheet-call': { const to = SH.to; closeSheet(); toast(arg === 'huddle' ? `Starting a Slack huddle with ${to}` : `Calling ${to}`); break; }
    case 'sheet-ask': { const t = SH.title; closeSheet(); submitAsk(t); break; }
    case 'sheet-open': { const app = SH.app; closeSheet(); toast(app ? `Opening in ${app}` : 'Opening the document'); break; }
    case 'doc-view': { const d = LLM_DOCS.find((x) => x.id === arg); if (d) { SH.kind = 'doc'; openSheet(C.docSheet(d)); } break; }
    case 'doc-access': { const ids = arg.split(','); const swap = SH.kind === 'doc'; Object.assign(SH, { kind: 'access', ids }); S.settings.justAdded = ''; openSheet(C.accessSheet(ids), { still: swap }); break; }
    case 'doc-access-add': { touchAccess(); LLM_DOCS.filter((d) => SH.ids.includes(d.id)).forEach((d) => { d.access = arg === 'Everyone' ? ['Everyone'] : d.access.filter((x) => x !== 'Everyone'); if (!d.access.includes(arg)) d.access.push(arg); }); S.settings.justAdded = SH.ids.length === 1 ? SH.ids[0] + ':' + arg : ''; refreshAccessSheet(arg); break; }
    case 'doc-access-remove': { touchAccess(); LLM_DOCS.filter((d) => SH.ids.includes(d.id)).forEach((d) => { d.access = d.access.filter((x) => x !== arg); }); S.settings.justAdded = ''; refreshAccessSheet(); break; }
    case 'doc-menu': S.settings.menu = S.settings.menu === arg ? '' : arg; S.settings.bulkLabel = false; render(); break;
    case 'doc-rename': { const d = LLM_DOCS.find((x) => x.id === arg); S.settings.menu = ''; render(); if (d) { SH.kind = 'rename'; openSheet(C.renameSheet(d)); } break; }
    case 'doc-rename-save': { const d = LLM_DOCS.find((x) => x.id === arg); const v = sheetField('name')?.value.trim(); if (!v) { sheetField('name')?.focus(); toast('Give the document a name'); break; } if (d && v !== d.title) { touchAccess(); d.title = v; d.updated = TODAY; } closeSheet(); render(); break; }
    case 'doc-del': { const i = LLM_DOCS.findIndex((d) => d.id === arg); if (i < 0) break; touchAccess(); const [d] = LLM_DOCS.splice(i, 1); S.settings.menu = ''; S.settings.selected = (S.settings.selected || []).filter((x) => x !== arg); render(); toast(`Deleted ${d.title}. Cancel to bring it back.`); break; }
    case 'label-new': S.settings.newLabel = true; render(); break;
    case 'label-add': addLabel(); break;
    case 'label-cancel': S.settings.newLabel = false; render(); break;
    case 'bulk-label': S.settings.bulkLabel = !S.settings.bulkLabel; S.settings.menu = ''; render(); break;
    case 'bulk-label-set': { const docs = selectedDocs(); const allHave = docs.every((d) => d.labels.includes(arg)); touchAccess(); docs.forEach((d) => { d.labels = allHave ? d.labels.filter((l) => l !== arg) : d.labels.includes(arg) ? d.labels : [...d.labels, arg]; }); render(); break; }
    case 'sel-clear': S.settings.selected = []; S.settings.bulkLabel = false; render(); break;
    case 'int': { const [n, state] = arg.split(':'); C.INT_STATE[n] = state; closeSheet(); render(); toast(state === 'connected' ? `Connected ${n}` : `Disconnected ${n}`); break; }
    case 'int-manage': SH.kind = 'manage'; openSheet(C.manageSheet(arg)); break;
    case 'server-new': SH.kind = 'server'; openSheet(C.serverSheet()); break;
    case 'server-add': { const n = sheetField('name'), u = sheetField('url'); const name = n.value.trim(), url = u.value.trim(); if (!name) { n.focus(); toast('Give the server a name'); break; } if (!/^https?:\/\/\S+$/.test(url)) { u.focus(); toast('Add the server URL, starting with https://'); break; } C.MCP_SERVERS.push({ name, url }); closeSheet(); render(); toast(`Added ${name}`); break; }
    case 'server-del': { const i = C.MCP_SERVERS.findIndex((m) => m.name === arg); if (i > -1) C.MCP_SERVERS.splice(i, 1); closeSheet(); render(); toast(`Removed ${arg}`); break; }
    case 'server-manage': SH.kind = 'manage'; openSheet(C.manageSheet(arg, { custom: true })); break;
    case 'sessions-out': { const n = C.SECURITY.sessions.length - 1; C.SECURITY.sessions = C.SECURITY.sessions.slice(0, 1); render(); toast(`Signed out of ${n} other session${n === 1 ? '' : 's'}`); break; }
    case 'log-view': SH.kind = 'log'; openSheet(C.logSheet()); break;
    case 'export': C.SECURITY.exported = true; render(); toast('Export requested'); break;
    case 'rules-company': SH.kind = 'rules'; openSheet(C.companyRulesSheet()); break;
    case 'rule-edit': S.settings.ruleEdit = arg; render(); break;
    case 'rule-cancel': S.settings.ruleEdit = ''; render(); break;
    case 'rule-save': { const [k, i] = arg.split(':'); const ta = document.getElementById('k-rule'); const v = ta ? ta.value.trim() : ''; if (!v) { ta?.focus(); toast('Write the rule first'); break; } touchAccess(); if (i === 'new') C.MY_RULES[k].push(v); else C.MY_RULES[k][+i] = v; S.settings.ruleEdit = ''; render(); break; }
    case 'rule-del': { const [k, i] = arg.split(':'); touchAccess(); C.MY_RULES[k].splice(+i, 1); S.settings.ruleEdit = ''; render(); break; }
    case 'oq-answer': C.OQ.answering = +arg; render(); break;
    case 'oq-cancel': C.OQ.answering = -1; render(); break;
    case 'oq-send': { const ta = document.getElementById('k-oq'); if (!ta || !ta.value.trim()) { ta?.focus(); toast('Write an answer first'); break; } const id = (location.hash.split('/')[2] || '').split('?')[0]; const [who, q] = (id === ME ? C.OWNER_QUEUE.mine : C.OWNER_QUEUE.llm)[+arg]; C.OWNER_ANSWERED.add(q); C.OQ.answering = -1; render(); toast(`Sent your answer to ${who}`); break; }
    case 'more': toast('Showing 3 more people on ' + (PROJECTS[arg]?.name || 'this project')); break;
    case 'llm-add': document.getElementById('k-file')?.click(); break;
  }
});
document.addEventListener('mouseover', (e) => { const d = e.target.closest('.k-tl-dot'); if (d) { d.setAttribute('data-tip', '1'); } });
// Back, close, and any move between home (map 75%) and an answer (map 25%) morph the two columns into place
// with a view transition: the map widens or narrows while the panel slides, instead of a jump cut.
let lastHome = isHome(), lastLLM = parse().parts[0] === 'llm';
// Answer map default: the team org chart for a team or project, the circle chart for a person.
const defaultView = () => { const { parts, params } = parse(); const [r] = parts; if (r === 'team' || r === 'project') return 'org'; if (r === 'ask' && params.get('q')) { const qo = classify(params.get('q')); return qo && (qo.noun === 'project' || qo.noun === 'team') ? 'org' : 'person'; } return 'person'; };
window.addEventListener('hashchange', () => {
  S.menu = false; const home = isHome(); const llm = parse().parts[0] === 'llm';
  // Opening someone's LLM pushes it in from the right; leaving it (back or close) slides it back out to the right.
  const kind = llm && !lastLLM ? 'push' : !llm && lastLLM ? 'pop' : S.navAnim || (home !== lastHome ? 'morph' : '');
  lastHome = home; lastLLM = llm; S.navAnim = '';
  if (kind && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.dataset.vt = kind; const t = document.startViewTransition(() => render()); t.finished.finally(() => delete document.documentElement.dataset.vt); }
  else render();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.menu) { S.menu = false; render(); } });
render();
addEventListener('hashchange', () => { if (document.querySelector('#k-sheet-root .k-sheet')) closeSheet(); });

// Esc restores a maximized map. Enter or Space activates SVG buttons (departments, org chart rows) like real buttons.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && S.legend) { S.legend = false; render(); document.querySelector('[data-action="legend"]')?.focus(); return; }
  if (e.key === 'Escape' && S.mapSize === 'max' && !document.querySelector('#k-sheet-root .k-sheet:not(.k-out)')) { S.mapSize = 'normal'; render(); document.querySelector('[data-action="mapsize:max"]')?.focus(); return; }
  if ((e.key === 'Enter' || e.key === ' ') && e.target instanceof Element && e.target.matches('[role="button"][data-action]:not(button):not(a)')) { e.preventDefault(); e.target.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
