// Static wireframe: every record comes from assets/data/*.json.
// Roles use the names found in Members.json; tabs appear in this order.
const ROLES = [
  { key: 'Referee', label: 'Referee', render: refereeTab },
  { key: 'Futsal Referee', label: 'Futsal Referee', render: refereeTab },
  { key: 'Coach', label: 'Referee Coach', render: coachTab },
  { key: 'Evaluation', label: 'Evaluation', render: evaluationTab },
  { key: 'Instruction', label: 'Instruction', render: instructionTab },
  { key: 'Administrator', label: 'Administration', render: adminTab },
  { key: 'Finance', label: 'Finance', render: financeTab },
];
const FRAMES = [[0, 'Today'], [3, 'Next 3 days'], [7, 'Next 7 days']];
const ICONS = { current: '✓', expiring: '!', expired: '✕' };
const LABELS = { current: 'Current', expiring: 'Expiring', expired: 'Expired' };

const $ = id => document.getElementById(id);
const data = {};
const state = { user: null, role: null, today: '', frame: 7, showReqs: false };

// ---------- helpers ----------
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
// Dates are handled as UTC midnight so a viewer's time zone never shifts the day.
const days = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
const fmtDate = (d, opts) => new Date(d).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', ...opts });
const longDate = d => fmtDate(d, { weekday: 'short', year: 'numeric' });
const fmtTime = t => { const [h, m] = t.split(':'); return `${h % 12 || 12}:${m} ${h < 12 ? 'AM' : 'PM'}`; };
const money = n => n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const person = name => data.demo.NameAliases[name] || name;
const isMe = name => name && person(name) === state.user.name;
const upcoming = list => list.filter(x => x.Date >= state.today)
  .sort((a, b) => `${a.Date}${a.Time || a.StartTime}`.localeCompare(`${b.Date}${b.Time || b.StartTime}`));
const dead = (text, cls = '') => `<a href="#" data-dead class="${cls}">${esc(text)}</a>`;
const when = x => `<span class="nowrap">${longDate(x.Date)}</span><small class="nowrap">${fmtTime(x.Time || x.StartTime)}${x.EndTime ? ' – ' + fmtTime(x.EndTime) : ''}</small>`;
const twoLine = (a, b) => `<span>${esc(a)}</span>${b ? `<small>${esc(b)}</small>` : ''}`;
const text = v => `<span>${esc(v) || '–'}</span>`;

// cols: [heading, row => html]. ARIA roles keep table semantics when rows stack on phones.
function table(rows, cols, emptyText) {
  if (!rows.length) return `<p class="empty">${emptyText}</p>`;
  return `<table role="table"><thead role="rowgroup"><tr role="row">${cols.map(c => `<th role="columnheader" scope="col">${c[0]}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${rows.map(r => `<tr role="row">${cols.map(c => `<td role="cell" data-label="${c[0]}">${c[1](r)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const card = (title, body, extra = '') =>
  `<section class="card"><div class="card-head"><h2>${title}</h2>${extra}</div>${body}</section>`;

// ---------- license ----------
function statusOf(date) {
  const left = days(state.today, date);
  return left < 0 ? 'expired' : left <= data.demo.ExpiringWithinDays ? 'expiring' : 'current';
}
function licenseCard(m) {
  const reqs = Object.entries(m.Expiry).map(([key, date]) => ({ key, date, status: statusOf(date) }));
  // The headline status is the worst status among the requirements.
  const overall = ['expired', 'expiring', 'current'].find(s => reqs.some(r => r.status === s));
  const items = reqs.map(r => {
    const def = data.requirements[r.key] || { Label: r.key };
    const name = def.CourseUrl ? `<a href="${esc(def.CourseUrl)}" target="_blank" rel="noopener">${esc(def.Label)}</a>` : esc(def.Label);
    return `<li><div>${name}<small>${r.status === 'expired' ? 'Expired' : 'Expires'} ${fmtDate(r.date, { year: 'numeric' })}</small></div>
      <span class="status ${r.status}"><span aria-hidden="true">${ICONS[r.status]}</span>${LABELS[r.status]}</span></li>`;
  }).join('');
  return card('License status', `<p class="license-name">${esc(m.License)}</p>
    <button class="license-btn ${overall}" data-reqs aria-expanded="${state.showReqs}" aria-controls="reqs">
      <i aria-hidden="true">${ICONS[overall]}</i><span>${LABELS[overall]}</span><small>${state.showReqs ? 'Hide' : 'Show'} requirements</small></button>
    <ul class="reqs" id="reqs" ${state.showReqs ? '' : 'hidden'}>${items}</ul>
    ${m['Upgrade Eligible'] === 'yes' ? dead('Apply for Upgrade', 'btn upgrade') : ''}`);
}

// ---------- shared tables ----------
const MATCH_ROLES = ['Referee', 'Assistant Referee 1', 'Assistant Referee 2', '4th Official'];
const matchCols = [
  ['Date', when],
  ['Match', m => dead(m['Game Number'], 'nowrap')],
  ['Position', m => text(MATCH_ROLES.find(r => isMe(m[r])))],
  ['Competition', m => twoLine(m.League, m.Level)],
  ['Venue', m => twoLine(m.Venue, m.City)],
  ['Notes', m => text(m.Notes)],
];
// "N/A" means the slot is not needed; null means it is open.
const slots = c => [c.Instructor1, c.Instructor2, c.Instructor3].filter(i => i !== 'N/A');
const staffing = c => {
  const all = slots(c), names = all.filter(Boolean);
  return twoLine(names.length ? names.map(person).join(', ') : 'None assigned', `${names.length} of ${all.length} filled`);
};
const classCols = [
  ['Date', when],
  ['Session', c => twoLine(c.Name, `${c.Type}, class ${c.Number}`)],
  ['Venue', c => text(c.Venue)],
];
const educationCard = (title, license) => card(title,
  table(upcoming(data.classes).filter(c => c['Eligible Levels'].includes(license)),
    [...classCols, ['Registration', () => dead('Register', 'btn')]],
    'No upcoming sessions are open to your license level.'));
const evalCols = [
  ['Date', when],
  ['Evaluation', e => twoLine(e.Number, e.Purpose)],
  ['Official', e => text(e.Official)],
  ['Match', e => dead(e['Game Number'], 'nowrap')],
  ['Venue', e => text(e.Venue)],
];

// ---------- tabs ----------
function refereeTab(m) {
  // Matches.json is outdoor only; a "Discipline": "Futsal" field would route a match to the futsal tab.
  const discipline = m.Role === 'Futsal Referee' ? 'Futsal' : 'Outdoor';
  const matches = upcoming(data.matches).filter(x => (x.Discipline || 'Outdoor') === discipline
    && MATCH_ROLES.some(r => isMe(x[r])) && days(state.today, x.Date) <= state.frame);
  const seg = `<div class="seg" role="group" aria-label="Timeframe">${FRAMES.map(([n, label]) =>
    `<button data-frame="${n}" aria-pressed="${state.frame === n}">${label}</button>`).join('')}</div>`;
  return `<div class="grid split">${licenseCard(m)}<div class="stack">
    ${card('Upcoming matches', table(matches, matchCols, 'No matches in this timeframe.')
      + `<p class="chart-note">${dead('View full schedule in Assignr')}</p>`, seg)}
    ${educationCard('Upcoming education', m.License)}</div></div>`;
}
function coachTab(m) {
  return `<div class="grid split">${licenseCard(m)}<div class="stack">
    ${card('Evaluation assignments', table(upcoming(data.evaluations).filter(e => isMe(e.Coach)), evalCols, 'No upcoming evaluation assignments.'))}
    ${card('Mentoring assignments', table(upcoming(data.matches).filter(x => isMe(x['Mentor/Coach'])),
      [matchCols[0], matchCols[1], ['Referee', x => text(x.Referee)], matchCols[3], matchCols[4]], 'No upcoming mentoring assignments.'))}
    ${card('Instruction assignments', table(upcoming(data.classes).filter(c => slots(c).some(isMe)), classCols, 'No upcoming instruction assignments.'))}
    ${educationCard('Education for coaches and mentors', m.License)}</div></div>`;
}
function evaluationTab() {
  const all = upcoming(data.evaluations);
  return `<div class="stack">
    ${card('Requests without a coach', table(all.filter(e => !e.Coach), [...evalCols, ['Action', () => dead('Assign coach', 'btn')]], 'Every request has a coach.'))}
    ${card('Upcoming evaluations', table(all, [...evalCols, ['Coach', e => text(e.Coach || 'Not assigned')]], 'No upcoming evaluations.'))}</div>`;
}
function instructionTab() {
  const all = upcoming(data.classes), education = all.filter(c => c.Type !== 'Fitness');
  return `<div class="stack">
    ${card('Sessions without instructors', table(education.filter(c => !slots(c).some(Boolean)),
      [...classCols, ['Action', () => dead('Assign instructor', 'btn')]], 'Every session has an instructor.'))}
    ${card('Upcoming education sessions', table(education, [...classCols, ['Instructors', staffing]], 'No upcoming education sessions.'))}
    ${card('Upcoming fitness testing', table(all.filter(c => c.Type === 'Fitness'), [...classCols, ['Instructors', staffing]], 'No upcoming fitness tests.'))}</div>`;
}
const stat = (label, n) => `<div class="stat"><b>${n.toLocaleString('en-US')}</b>${esc(label)}</div>`;
function adminTab() {
  return `<div class="stack">
    ${card('Current referee registrations', `<div class="stats">${Object.entries(data.org.Registrations).map(([k, n]) => stat(k, n)).join('')}</div>`)}
    ${card('Pending registrations', `<div class="stats">${stat('Total pending', data.org.PendingRegistrations)}</div>`)}</div>`;
}
function financeTab() {
  const f = data.org.Finance;
  // One shared scale, so bar lengths compare across both charts.
  const max = Math.max(...Object.values(f).flatMap(x => [x.Actual, x.Budget]));
  const bar = (label, n, cls) => `<div title="${label}: ${money(n)}"><div class="bar-label"><span>${label}</span><b>${money(n)}</b></div>
    <div class="bar-track"><div class="bar ${cls}" style="width:${n / max * 100}%"></div></div></div>`;
  const chart = (name, x) => card(name, `<div class="chart">${bar('Year to date', x.Actual, '')}${bar('Budget', x.Budget, 'budget')}</div>
    <p class="chart-note">${Math.round(x.Actual / x.Budget * 100)}% of budget</p>`);
  return `<div class="grid two">${Object.entries(f).map(([k, x]) => chart(k, x)).join('')}</div>`;
}

// ---------- rendering ----------
const roles = () => ROLES.filter(r => state.user.records.some(m => m.Role === r.key));
function render() {
  const mine = roles();
  if (!mine.some(r => r.key === state.role)) state.role = mine[0].key;
  $('userName').textContent = state.user.name;
  $('userRoles').innerHTML = mine.map(r => r.label).join(' <span class="star" aria-hidden="true">★</span> ');
  $('tabs').innerHTML = mine.map((r, i) => `<button role="tab" id="tab${i}" data-role="${r.key}" aria-controls="panel"
    aria-selected="${r.key === state.role}" tabindex="${r.key === state.role ? 0 : -1}">${r.label}</button>`).join('');
  const role = mine.find(r => r.key === state.role);
  $('main').innerHTML = `<div id="panel" role="tabpanel" aria-labelledby="tab${mine.indexOf(role)}">${role.render(state.user.records.find(m => m.Role === role.key))}</div>`;
}
function selectRole(key) {
  state.role = key; state.showReqs = false; render();
  const tab = document.querySelector('[role=tab][aria-selected=true]');
  tab.focus(); tab.scrollIntoView({ inline: 'nearest', block: 'nearest' });
}
function toast(message) {
  const t = $('toast'); t.textContent = message; t.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => t.classList.remove('show'), 2500);
}

// ---------- navigation ----------
const wide = matchMedia('(min-width: 1024px)');
let pinned = localStorage.getItem('navPinned') === '1', open = false;
function syncNav() {
  const docked = pinned && wide.matches;
  document.body.classList.toggle('pinned', docked);
  document.body.classList.toggle('nav-open', open && !docked);
  $('nav').inert = !(open || docked);
  $('menuBtn').setAttribute('aria-expanded', open || docked);
  $('pinBtn').setAttribute('aria-pressed', pinned);
}
function setPinned(v) { pinned = v; localStorage.setItem('navPinned', v ? '1' : '0'); open = false; syncNav(); }
function setOpen(v) { open = v; syncNav(); (v ? $('navHome') : $('menuBtn')).focus(); }
$('menuBtn').onclick = () => (pinned && wide.matches) ? setPinned(false) : setOpen(!open);
$('pinBtn').onclick = () => { setPinned(!pinned); $(pinned ? 'pinBtn' : 'menuBtn').focus(); };
$('scrim').onclick = () => setOpen(false);
$('navHome').onclick = e => { e.preventDefault(); if (open) setOpen(false); scrollTo(0, 0); };
wide.onchange = () => { open = false; syncNav(); };
syncNav();

// ---------- events ----------
document.addEventListener('click', e => {
  const el = e.target.closest('[data-dead], [data-role], [data-frame], [data-reqs]');
  if (!el) return;
  if ('dead' in el.dataset) { e.preventDefault(); toast('This link is not connected in the wireframe.'); }
  else if (el.dataset.role) selectRole(el.dataset.role);
  else if (el.dataset.frame) { state.frame = +el.dataset.frame; render(); document.querySelector(`[data-frame="${state.frame}"]`).focus(); }
  else { state.showReqs = !state.showReqs; render(); document.querySelector('[data-reqs]').focus(); }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && open) return setOpen(false);
  if (e.target.getAttribute('role') !== 'tab') return;
  const keys = roles().map(r => r.key), i = keys.indexOf(state.role), last = keys.length - 1;
  const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[e.key];
  if (next !== undefined) { e.preventDefault(); selectRole(keys[next]); }
});
$('demoDate').onchange = e => { if (e.target.value) { state.today = e.target.value; render(); } };

// ---------- start ----------
async function load(file) {
  const r = await fetch(`assets/data/${file}.json`, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`${file}.json: ${r.status}`);
  return r.json();
}
(async () => {
  const files = { members: 'Members', matches: 'Matches', classes: 'Classes', evaluations: 'Evaluations', requirements: 'Requirements', org: 'Organization', demo: 'Demo' };
  await Promise.all(Object.entries(files).map(async ([k, f]) => { data[k] = await load(f); }));
  // Members.json has one row per role; rows sharing an ID are one person, named by the first row.
  const users = new Map();
  for (const m of [...data.members, ...data.demo.ExtraMembers]) {
    if (!users.has(m.ID)) users.set(m.ID, { name: m.Name, records: [] });
    users.get(m.ID).records.push(m);
  }
  $('userSelect').innerHTML = [...users].map(([id, u]) => `<option value="${id}">${esc(u.name)}</option>`).join('');
  $('userSelect').onchange = e => { state.user = users.get(+e.target.value); state.role = null; state.showReqs = false; render(); };
  state.user = users.get(+$('userSelect').value);
  state.today = $('demoDate').value = data.demo.DemoDate;
  render();
})().catch(err => {
  $('userName').textContent = 'Dashboard data did not load';
  $('main').innerHTML = `<p>${esc(err.message)}. Open the page through a web server, and check the files in assets/data.</p>`;
});
