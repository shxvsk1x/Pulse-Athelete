/* =========================================================
   PULSE — pilot numbers: daily usage counts, in-app feedback, and an admin Usage page
   Usage docs hold counts only (no food names, weights, notes or chats), one per person per day.
   Only Pulse admins can list them. Feedback goes to the admins too.
   ========================================================= */

/* ---------- usage: one small doc per person per day ---------- */
const USAGE = { last: '' };
function usageCounts(st, ds) {
  if (!st || !st.log) return { sessions: 0, food: 0, drinks: 0, checkins: 0 };
  const L = st.log;
  return {
    sessions: (L.sessions || []).filter(x => x.date === ds).length,
    food: ((L.food || {})[ds] || []).length,
    drinks: ((L.drinks || {})[ds] || []).length + ((L.water || {})[ds] ? 1 : 0),
    checkins: (L.check || {})[ds] ? 1 : 0
  };
}
async function usagePing() {
  const u = Cloud.user;
  if (!u || !u.uid) return;
  if (u.role === 'student' && (!REAL || !REAL.profile || (S && S.sample))) return;
  const ds = today(), c = u.role === 'student' ? usageCounts(REAL, ds) : { sessions: 0, food: 0, drinks: 0, checkins: 0 };
  const doc = Object.assign({ uid: u.uid, role: u.role || '', school: u.school || '', date: ds }, c);
  const key = JSON.stringify(doc);
  if (key === USAGE.last) return;
  try { await Cloud.gput('usage', u.uid + '_' + ds, Object.assign({ at: Date.now() }, doc)); USAGE.last = key; } catch (e) {}
}
/* students: after every sync. Everyone: when Pulse opens and when it comes back to the screen. */
{ const _sn = Sync.now; Sync.now = async function () { const r = await _sn.apply(this, arguments); usagePing(); return r; }; }
setTimeout(usagePing, 4000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') setTimeout(usagePing, 1500); });

/* ---------- feedback ---------- */
const FB_LIKES = ['Training plan', 'Exercise videos', 'Food and water tracking', 'Coach view', 'Results and pins', 'Ask Pulse', 'Friends and streaks', 'Leaderboard'];
function feedbackModal() {
  const u = Cloud.user;
  if (!u) { toast('Log in to send feedback.', { type: 'err' }); return; }
  const stars = [1, 2, 3, 4, 5].map(n => `<label class="chip" style="cursor:pointer"><input type="radio" name="fb-rate" value="${n}" style="margin-right:6px">${n}</label>`).join(' ');
  const nps = Array.from({ length: 11 }, (_, n) => `<option value="${n}">${n}</option>`).join('');
  openModal({ title: 'How is Pulse working for you?', sub: 'Two minutes. It goes to the people building Pulse and helps decide what to fix next.', size: 560,
    body: `<div class="field"><label>Overall, how useful is Pulse? (1 is not useful, 5 is very useful)</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${stars}</div></div>
      <div class="field" style="margin-top:12px"><label for="fb-nps">How likely are you to tell a teammate about Pulse? (0 to 10)</label><select class="input" id="fb-nps" style="width:auto"><option value="">Pick a number</option>${nps}</select></div>
      <div class="field" style="margin-top:12px"><label>What do you use most?</label><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px">${FB_LIKES.map((k, i) => `<label class="chip" style="cursor:pointer"><input type="checkbox" class="fb-like" value="${esc(k)}" style="margin-right:6px">${esc(k)}</label>`).join('')}</div></div>
      <div class="field" style="margin-top:12px"><label for="fb-good">What is working well?</label><textarea class="input" id="fb-good" rows="2" maxlength="500"></textarea></div>
      <div class="field" style="margin-top:12px"><label for="fb-fix">What is missing or annoying?</label><textarea class="input" id="fb-fix" rows="2" maxlength="500"></textarea></div>
      <p class="err" id="fb-err" role="alert" hidden></p>
      <p class="muted" style="font-size:12.5px;margin-top:8px">Your name is not shown with your answers on the admin page. Your school, role and grade are.</p>`,
    actions: [{ label: 'Cancel' }, { label: 'Send feedback', kind: 'btn-primary', fn: async () => {
      const e = $('#fb-err'), r = document.querySelector('input[name="fb-rate"]:checked'), npsV = $('#fb-nps').value;
      if (!r) { e.hidden = false; e.textContent = 'Pick a number from 1 to 5.'; return false; }
      const doc = { by: u.uid, role: u.role || '', school: u.school || '', grade: String((S && S.profile && S.profile.grade) || u.grade || '').slice(0, 3),
        rating: +r.value, nps: npsV === '' ? -1 : +npsV, likes: $$('.fb-like').filter(x => x.checked).map(x => x.value).slice(0, 8),
        good: $('#fb-good').value.trim().slice(0, 500), fix: $('#fb-fix').value.trim().slice(0, 500), at: Date.now() };
      try {
        await Cloud.gput('feedback', 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), doc);
        if (REAL && !REAL.sample) { REAL.feedbackAt = Date.now(); if (S === REAL) save(); else store.set(stateKey(), REAL); }
        store.set('pulse.feedbackAt', Date.now());
        toast('Thank you. Your feedback was sent.'); if (UI.screen === 'app') refresh();
      } catch (x) { e.hidden = false; e.textContent = x.message || 'Could not send. Try again.'; return false; }
    } }] });
}
function feedbackRow() {
  return `<div class="set-row"><div><b>Give feedback</b><span>Tell the people building Pulse what works and what is missing.</span></div><button class="btn btn-ghost btn-sm" data-act="feedback">${IC.chat}Give feedback</button></div>`;
}
/* a gentle prompt on Today after three active days, at most once every two weeks */
function activeDays(st) {
  const L = st.log, set = new Set();
  (L.sessions || []).forEach(x => set.add(x.date));
  Object.keys(L.food || {}).forEach(d => { if ((L.food[d] || []).length) set.add(d); });
  Object.keys(L.drinks || {}).forEach(d => { if ((L.drinks[d] || []).length) set.add(d); });
  Object.keys(L.check || {}).forEach(d => set.add(d));
  return set.size;
}
function feedbackPrompt() {
  if (!S || S.sample || !Cloud.user || !S.log) return '';
  const last = Math.max(S.feedbackAt || 0, S.feedbackSnooze || 0, store.get('pulse.feedbackAt') || 0);
  if (Date.now() - last < 14 * 864e5 || activeDays(S) < 3) return '';
  return `<section class="card card-pad c-12"><div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap;justify-content:space-between"><div><h3 style="margin:0 0 4px">How is Pulse going?</h3><p class="muted" style="margin:0;font-size:14px">You have used Pulse on ${activeDays(S)} days. Two minutes of feedback helps us fix the right things.</p></div>
    <div style="display:flex;gap:8px"><button class="btn btn-quiet btn-sm" data-act="feedback-later">Later</button><button class="btn btn-primary btn-sm" data-act="feedback">Give feedback</button></div></div></section>`;
}
{ const _t = VIEWS.today; VIEWS.today = () => { const h = _t(), c = feedbackPrompt(); if (!c) return h; const m = '<div class="dash stagger">'; return h.includes(m) ? h.replace(m, m + c) : h; }; }
{ const _p = VIEWS.profile; VIEWS.profile = () => { const h = _p(), m = '<p class="muted c-12" style="font-size:12.5px;max-width:60em">Pulse gives general'; if (S.sample || !Cloud.user) return h;
  const card = `<section class="card c-12"><div class="card-h"><h3>Feedback</h3></div><div class="card-b settings">${feedbackRow()}</div></section>`; return h.includes(m) ? h.replace(m, card + m) : h; }; }
{ const _ca = coachAccount; coachAccount = function () { return _ca().replace(/(<p class="muted c-12"[^>]*>)/, `<section class="card c-12"><div class="card-b settings">${feedbackRow()}</div></section>$1`); }; }
{ const _ta = trainerAccount; trainerAccount = function () { return _ta().replace(/(<p class="muted c-12"[^>]*>)/, `<section class="card c-12"><div class="card-b settings">${feedbackRow()}</div></section>$1`); }; }

/* ---------- admin: Usage page ---------- */
const US = { loaded: false, loading: false, usage: [], feedback: [], users: [], err: '' };
async function usageLoad() {
  US.loading = true;
  try {
    const [u, f, users] = await Promise.all([Cloud.gquery('usage', []), Cloud.gquery('feedback', []), Cloud.gquery('users', [])]);
    US.usage = u; US.feedback = f.sort((a, b) => b.at - a.at); US.users = users; US.err = '';
  } catch (e) { US.err = e.message || 'Could not load usage.'; }
  US.loading = false; US.loaded = true;
}
function usageStats() {
  const days = n => iso(addDays(new Date(), -n));
  const d7 = days(6), d28 = days(27);
  const recent = US.usage.filter(r => r.date >= d28);
  const ids = (rows, role) => new Set(rows.filter(r => !role || r.role === role).map(r => r.uid));
  const sum = (rows, k) => rows.reduce((t, r) => t + (+r[k] || 0), 0);
  const students = US.users.filter(u => u.role === 'student'), coaches = US.users.filter(u => u.role === 'coach');
  const schools = new Set(US.users.filter(u => u.school).map(u => u.school));
  const wau = ids(US.usage.filter(r => r.date >= d7), 'student').size, mau = ids(recent, 'student').size;
  /* retention: students who signed up 7 or more days ago and were active in the last 7 days */
  const old = students.filter(u => u.createdAt && u.createdAt < Date.now() - 7 * 864e5), act7 = ids(US.usage.filter(r => r.date >= d7), 'student');
  const kept = old.filter(u => act7.has(u.id)).length;
  const fb = US.feedback, rated = fb.filter(x => x.rating), npsList = fb.filter(x => x.nps >= 0);
  const avg = rated.length ? (rated.reduce((t, x) => t + x.rating, 0) / rated.length) : 0;
  const nps = npsList.length ? Math.round(100 * (npsList.filter(x => x.nps >= 9).length - npsList.filter(x => x.nps <= 6).length) / npsList.length) : null;
  const daily = Array.from({ length: 28 }, (_, i) => { const d = days(27 - i); return { d, n: ids(US.usage.filter(r => r.date === d), 'student').size }; });
  const studentDays = US.usage.filter(r => r.role === 'student');
  return { students: students.length, coaches: coaches.length, schools: schools.size, wau, mau, old: old.length, kept, avg, nps, fbN: fb.length, daily,
    sessions: sum(recent.filter(r => r.role === 'student'), 'sessions'), food: sum(recent, 'food'), drinks: sum(recent, 'drinks'), checkins: sum(recent, 'checkins'),
    activeDays: studentDays.length, firstDay: studentDays.reduce((m, r) => !m || r.date < m ? r.date : m, '') };
}
function dailyBars(daily) {
  const max = Math.max(1, ...daily.map(x => x.n)), W = 560, H = 120, bw = W / daily.length;
  return `<svg viewBox="0 0 ${W} ${H + 18}" width="100%" role="img" aria-label="Students active each day, last 28 days" style="max-width:${W}px">${daily.map((x, i) => {
    const h = Math.round((x.n / max) * H);
    return `<rect x="${(i * bw + 2).toFixed(1)}" y="${H - h}" width="${(bw - 4).toFixed(1)}" height="${Math.max(h, 1)}" rx="2" fill="currentColor" opacity="${x.n ? 0.85 : 0.15}"><title>${x.d}: ${x.n}</title></rect>`;
  }).join('')}<text x="0" y="${H + 14}" font-size="10" fill="currentColor" opacity=".6">${daily[0].d}</text><text x="${W}" y="${H + 14}" font-size="10" fill="currentColor" opacity=".6" text-anchor="end">${daily[daily.length - 1].d}</text></svg>`;
}
function pitchLine(s) {
  const parts = [`${plural(s.students, 'student')} and ${plural(s.coaches, 'coach', 'coaches')} at ${plural(s.schools, 'school')} have signed up`];
  if (s.mau) parts.push(`${s.mau} used Pulse in the last 28 days, logging ${plural(s.sessions, 'training session')}, ${s.food} meals and ${s.drinks} drinks`);
  if (s.old) parts.push(`${Math.round(100 * s.kept / s.old)}% of students who joined over a week ago were still active this week`);
  if (s.fbN) parts.push(`average rating ${s.avg.toFixed(1)} out of 5 from ${plural(s.fbN, 'response')}${s.nps !== null ? `, recommend score ${s.nps}` : ''}`);
  return parts.join('; ') + '.';
}
/* shown at the top of the Admin page, for admins only */
function usageSection() {
  if (!US.loaded) { if (!US.loading) usageLoad().then(() => { if (UI.coachView === 'admin') coachDraw(); }); return `<div class="empty" style="padding:40px 8px"><span class="spin lg"></span><h4>Counting pilot numbers…</h4></div>`; }
  if (US.err) return `<div class="card"><div class="empty"><h4>Could not load usage</h4><p>${esc(US.err)}</p><p class="muted">If this is new, publish the latest firestore.rules in the Firebase console.</p></div></div>`;
  const s = usageStats(), tile = (l, v) => `<div class="stat-tile"><span class="label">${l}</span><b>${v}</b></div>`;
  const fb = US.feedback.slice(0, 30);
  const likeCount = {}; US.feedback.forEach(x => (x.likes || []).forEach(k => likeCount[k] = (likeCount[k] || 0) + 1));
  const likes = Object.entries(likeCount).sort((a, b) => b[1] - a[1]);
  return `<div class="ph"><div><div class="label">Admin · Usage</div><h2 style="margin-top:8px">Pilot <em>numbers.</em></h2><p>Real use of Pulse, counted from daily activity. Counts only: no food names, weights or messages.</p></div>
    <div class="ph-actions"><button class="btn btn-ghost" data-act="usage-reload">Refresh</button><button class="btn btn-ghost" data-act="usage-csv">${IC.download}Usage CSV</button><button class="btn btn-ghost" data-act="feedback-csv">${IC.download}Feedback CSV</button></div></div>
    <div class="dash">
      <section class="card c-12"><div class="card-h"><h3>For the pitch</h3><span class="label">Copy this line</span></div><div class="card-b"><p style="margin:0;font-size:15px;user-select:all">${esc(pitchLine(s))}</p></div></section>
      <section class="card c-12"><div class="card-b"><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px">
        ${tile('Students signed up', s.students)}${tile('Coaches', s.coaches)}${tile('Schools', s.schools)}${tile('Active this week', s.wau)}${tile('Active, 28 days', s.mau)}
        ${tile('Still active after a week', s.old ? Math.round(100 * s.kept / s.old) + '%' : '–')}${tile('Sessions, 28 days', s.sessions)}${tile('Meals logged', s.food)}${tile('Drinks logged', s.drinks)}${tile('Check-ins', s.checkins)}
        ${tile('Average rating', s.fbN ? s.avg.toFixed(1) + ' / 5' : '–')}${tile('Recommend score', s.nps === null ? '–' : s.nps)}</div></div></section>
      <section class="card c-12"><div class="card-h"><h3>Students active each day</h3><span class="label">Last 28 days</span></div><div class="card-b">${dailyBars(s.daily)}</div></section>
      <section class="card c-12"><div class="card-h"><h3>Feedback</h3><span class="label">${plural(US.feedback.length, 'response')}</span></div><div class="card-b">
        ${likes.length ? `<p style="margin:0 0 12px;font-size:14px"><b>Used most:</b> ${likes.map(([k, n]) => `${esc(k)} (${n})`).join(', ')}</p>` : ''}
        ${fb.length ? `<ul class="supp-list">${fb.map(x => `<li><div style="min-width:0;flex:1"><div class="nm">${'★'.repeat(x.rating || 0)}${'☆'.repeat(5 - (x.rating || 0))} <span class="muted" style="font-weight:400">· ${esc(x.role)}${x.grade ? ', grade ' + esc(x.grade) : ''}${x.school ? ', ' + esc(Cloud.schoolName(x.school)) : ''} · ${fmtDate(new Date(x.at))}${x.nps >= 0 ? ' · would recommend ' + x.nps + '/10' : ''}</span></div>
          ${x.good ? `<div class="mac"><b>Working:</b> ${esc(x.good)}</div>` : ''}${x.fix ? `<div class="mac"><b>Missing:</b> ${esc(x.fix)}</div>` : ''}</div></li>`).join('')}</ul>` : `<div class="empty"><h4>No feedback yet</h4><p>Students see a prompt on Today after three active days. Everyone can also send it from Profile or Account.</p></div>`}
      </div></section>
    </div><div style="height:28px"></div>`;
}
function usageCsv() {
  const rows = [['date', 'role', 'school', 'sessions', 'meals', 'drinks', 'check-ins', 'person']];
  const anon = {}; let n = 0;
  US.usage.slice().sort((a, b) => a.date < b.date ? -1 : 1).forEach(r => { if (!anon[r.uid]) anon[r.uid] = 'P' + (++n); rows.push([r.date, r.role, r.school, r.sessions, r.food, r.drinks, r.checkins, anon[r.uid]]); });
  dlFile('pulse-usage.csv', csvOf(rows), 'text/csv');
}
function feedbackCsv() {
  const rows = [['date', 'role', 'school', 'grade', 'rating 1-5', 'recommend 0-10', 'uses most', 'working', 'missing']];
  US.feedback.forEach(x => rows.push([iso(new Date(x.at)), x.role, x.school, x.grade, x.rating, x.nps >= 0 ? x.nps : '', (x.likes || []).join('; '), x.good, x.fix]));
  dlFile('pulse-feedback.csv', csvOf(rows), 'text/csv');
}
Object.assign(ACT, {
  feedback: () => feedbackModal(),
  'feedback-later': () => { if (S && !S.sample) { S.feedbackSnooze = Date.now() - 11 * 864e5; save(); refresh(); } },   // ask again in three days
  'usage-reload': () => { US.loaded = false; coachDraw(); },
  'usage-csv': () => usageCsv(),
  'feedback-csv': () => feedbackCsv()
});
{ const _adm = COACH_EXTRA.admin; COACH_EXTRA.admin = () => (AD.done && AD.ok ? usageSection() : '') + _adm(); }
