/* =========================================================
   PULSE — school clubs (a morning walk, a lunchtime run…)
   Built for safety: a club is visible only inside one school, a coach has to approve it, members show
   as first names only, there is no chat, and a coach can close a club or remove a member at any time.
   ========================================================= */
const CL = { clubs: [], members: [], loaded: false, loading: false, err: '', t: 0 };
const CLUB_KINDS = ['Walk', 'Run', 'Stretching and mobility', 'Strength basics', 'Team practice', 'Something else'];
const firstName = n => String(n || '').trim().split(/\s+/)[0].slice(0, 20) || 'Student';

async function clubsLoad(force) {
  const u = Cloud.user; if (!u || !u.school || CL.loading) return;
  if (!force && CL.loaded && Date.now() - CL.t < 20000) return;
  CL.loading = true;
  try {
    const [c, m] = await Promise.all([Cloud.gquery('clubs', [['school', u.school]]), Cloud.gquery('clubMembers', [['school', u.school]])]);
    CL.clubs = c.sort((a, b) => (b.at || 0) - (a.at || 0)); CL.members = m; CL.err = ''; CL.t = Date.now();
  } catch (e) { CL.err = e.message || 'Could not load clubs.'; }
  CL.loaded = true; CL.loading = false;
}
const clubMembers = id => CL.members.filter(m => m.club === id).sort((a, b) => (a.at || 0) - (b.at || 0));
const iAmIn = id => !!Cloud.user && CL.members.some(m => m.club === id && m.uid === Cloud.user.uid);
const clubRedraw = () => { if (UI.screen === 'coach') { if (UI.coachView === 'clubs') coachDraw(); } else if (UI.view === 'clubs') refresh(); };

/* leaving every club when parent consent is withdrawn */
async function clubsLeaveAll() {
  const u = Cloud.user; if (!u || u.role !== 'student' || !u.school) return;
  try { (await Cloud.gquery('clubMembers', [['uid', u.uid], ['school', u.school]])).forEach(m => Cloud.gdel('clubMembers', m.id).catch(() => {})); CL.members = CL.members.filter(m => m.uid !== u.uid); } catch (e) { /* offline: they can leave by hand */ }
}
if (typeof boardWithdraw === 'function') { const _bw = boardWithdraw; boardWithdraw = async function () { try { await clubsLeaveAll(); } catch (e) {} return _bw.apply(this, arguments); }; }

/* ---------- one club card ---------- */
function clubCard(c, role) {
  const mem = clubMembers(c.id), mine = iAmIn(c.id), blocked = role === 'student' && !consentOK();
  const kindPill = `<span class="pill line">${esc(c.kind || 'Club')}</span>`;
  const who = c.staff ? `Run with ${esc(c.staff)}` : `Suggested by ${esc(firstName(c.byName))}`;
  const stat = { pending: ['', 'Waiting for a coach'], approved: ['good', 'Open'], declined: ['bad', 'Not approved'], closed: ['bad', 'Closed'] }[c.status] || ['', c.status];
  let acts = '';
  if (role === 'student') {
    if (c.status === 'approved') acts = mine ? `<button class="btn btn-ghost btn-sm" data-act="club-leave" data-id="${esc(c.id)}">Leave</button>` : `<button class="btn btn-primary btn-sm" data-act="club-join" data-id="${esc(c.id)}" ${blocked ? 'disabled' : ''}>Join</button>`;
    else if (c.status === 'pending' && c.by === Cloud.user.uid) acts = `<button class="btn btn-ghost btn-sm" data-act="club-del" data-id="${esc(c.id)}">Cancel</button>`;
    if (c.status === 'approved') acts += reportBtn({ kind: 'Something unsafe or inappropriate', about: c.id, aboutName: 'Club: ' + c.name }, '');
  } else {
    if (c.status === 'pending') acts = `<button class="btn btn-primary btn-sm" data-act="club-approve" data-id="${esc(c.id)}">Approve</button><button class="btn btn-ghost btn-sm" data-act="club-decline" data-id="${esc(c.id)}">Decline</button>`;
    else if (c.status === 'approved') acts = `<button class="btn btn-ghost btn-sm" data-act="club-close" data-id="${esc(c.id)}">Close club</button>`;
  }
  const showNames = (role !== 'student' || mine) && mem.length;
  return `<li class="club"><div style="min-width:0;flex:1"><div class="nm">${esc(c.name)} ${kindPill} <span class="pill ${stat[0]}">${stat[1]}</span></div>
      <div class="mac">${c.when ? esc(c.when) : 'Time to be confirmed'}${c.where ? ' · ' + esc(c.where) : ''} · ${who}</div>
      ${c.about ? `<div style="margin-top:6px;overflow-wrap:anywhere">${esc(c.about)}</div>` : ''}
      ${c.status === 'approved' ? `<div class="muted" style="font-size:12.5px;margin-top:6px">${plural(mem.length, 'member')}${showNames ? ': ' + mem.map(m => role === 'student' ? esc(m.name) : `${esc(m.name)} <button class="btn btn-quiet btn-sm" style="height:22px;padding:0 6px" data-act="club-kick" data-id="${esc(m.id)}" aria-label="Remove ${esc(m.name)} from ${esc(c.name)}">remove</button>`).join(', ') : ''}</div>` : ''}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">${acts}</div></li>`;
}

/* ---------- student page ---------- */
VIEWS.clubs = () => {
  const u = Cloud.user, head = `<div class="label">Clubs at your school</div><h2 style="margin-top:8px">Move <em>together.</em></h2>`;
  if (S.sample) return `<div class="ph"><div>${head}<p>Create your own account at your school to join clubs like a morning walk.</p></div></div>`;
  if (!u || u.role !== 'student' || !u.school) return `<div class="ph"><div>${head}<p>Clubs are for students at a school. Create an account and choose your school to see them.</p></div><div class="ph-actions"><a class="btn btn-primary" href="#/signup">Create an account</a></div></div>`;
  if (!CL.loaded) { clubsLoad().then(() => { if (UI.view === 'clubs') refresh(); }); return `<div class="empty" style="padding:80px 8px"><span class="spin lg"></span><h4>Loading clubs…</h4></div>`; }
  const open = CL.clubs.filter(c => c.status === 'approved'), mineWait = CL.clubs.filter(c => c.by === u.uid && ['pending', 'declined'].includes(c.status)), blocked = !consentOK();
  return `<div class="ph"><div>${head}<p>Small groups run with a coach or teacher, like a morning walk or a lunchtime run. Only people at your school can see them.</p></div>
      <div class="ph-actions"><button class="btn btn-primary" data-act="club-new" ${blocked ? 'disabled' : ''}>${IC.plus || ''}Suggest a club</button></div></div>
    ${blocked ? consentBanner() : ''}
    <div class="dash stagger">
      <section class="card c-12"><div class="card-h"><h3>Open clubs</h3><span class="label">${plural(open.length, 'club')}</span></div><div class="card-b">
        ${CL.err ? `<p class="err">${esc(CL.err)}</p>` : open.length ? `<ul class="supp-list">${open.map(c => clubCard(c, 'student')).join('')}</ul>` : `<div class="empty"><h4>No clubs yet</h4><p>Suggest one, such as a morning walk. A coach has to approve it first.</p></div>`}</div></section>
      ${mineWait.length ? `<section class="card c-12"><div class="card-h"><h3>Your suggestions</h3></div><div class="card-b"><ul class="supp-list">${mineWait.map(c => clubCard(c, 'student')).join('')}</ul></div></section>` : ''}
      <section class="card c-12"><div class="card-b"><ul class="priv"><li><b style="flex:none;width:58px;font-weight:550;color:var(--ink)">Shown</b> Your first name to other members of the same club at your school.</li><li><b style="flex:none;width:58px;font-weight:550;color:var(--ink)">Never</b> Your surname, grade, plan, food or progress. There is no chat or direct messaging in clubs.</li><li><b style="flex:none;width:58px;font-weight:550;color:var(--ink)">Always</b> A coach approves every club and can close it or remove anyone. Meet only where a teacher or coach is present, on school grounds.</li></ul></div></section>
    </div>`;
};

/* ---------- coach page ---------- */
function coachClubs() {
  const u = Cloud.user;
  if (!CL.loaded) { clubsLoad().then(() => clubRedraw()); return `<div class="empty" style="padding:60px 8px"><span class="spin lg"></span><h4>Loading clubs…</h4></div>`; }
  const sec = (title, list, empty) => `<section class="card c-12"><div class="card-h"><h3>${title}</h3><span class="label">${plural(list.length, 'club')}</span></div><div class="card-b">${list.length ? `<ul class="supp-list">${list.map(c => clubCard(c, 'coach')).join('')}</ul>` : `<p class="muted" style="font-size:13.5px">${empty}</p>`}</div></section>`;
  const pend = CL.clubs.filter(c => c.status === 'pending'), open = CL.clubs.filter(c => c.status === 'approved'), done = CL.clubs.filter(c => ['closed', 'declined'].includes(c.status));
  return `<div class="ph"><div><div class="label">${esc(Cloud.schoolName(u.school))}</div><h2 style="margin-top:8px">School <em>clubs.</em></h2><p>Students suggest clubs and you decide. Only people at your school can see them, members show as first names, and there is no chat.</p></div>
      <div class="ph-actions"><button class="btn btn-primary" data-act="club-new">${IC.plus || ''}Start a club</button></div></div>
    ${CL.err ? `<p class="err">${esc(CL.err)}</p>` : ''}
    <div class="dash">${sec('Waiting for you', pend, 'Nothing to approve right now.')}${sec('Open clubs', open, 'No open clubs. Start one, or approve a suggestion.')}${done.length ? sec('Closed or not approved', done, '') : ''}</div>`;
}
COACH_EXTRA.clubs = coachClubs;
{
  const old = Object.assign({}, COACH_VIEWS); Object.keys(COACH_VIEWS).forEach(k => delete COACH_VIEWS[k]);
  Object.keys(old).forEach(k => { if (k !== 'account') COACH_VIEWS[k] = old[k]; });
  COACH_VIEWS.clubs = ['Clubs', 'coach']; COACH_VIEWS.account = old.account;
}

/* ---------- create a club ---------- */
function clubModal() {
  const u = Cloud.user, isCoach = u.role === 'coach';
  openModal({ title: isCoach ? 'Start a club' : 'Suggest a club', size: 540, sub: isCoach ? 'It opens right away for students at your school.' : 'A coach at your school has to approve it before anyone can join.',
    body: `<div class="field"><label for="cb-name">Club name</label><input class="input" id="cb-name" maxlength="40" autocomplete="off" placeholder="Morning walkers"></div>
      <div class="field" style="margin-top:10px"><label for="cb-kind">What kind?</label><select class="input" id="cb-kind">${CLUB_KINDS.map(k => `<option>${esc(k)}</option>`).join('')}</select></div>
      <div class="field" style="margin-top:10px"><label for="cb-about">What is it about? <span class="hint">Optional</span></label><textarea class="input" id="cb-about" rows="3" maxlength="200"></textarea></div>
      <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap"><div class="field" style="flex:1;min-width:180px"><label for="cb-when">When</label><input class="input" id="cb-when" maxlength="60" autocomplete="off" placeholder="Tue and Thu, 7:00 am"></div><div class="field" style="flex:1;min-width:180px"><label for="cb-where">Where, on school grounds</label><input class="input" id="cb-where" maxlength="60" autocomplete="off" placeholder="School field"></div></div>
      <label class="chk" style="margin-top:12px"><input type="checkbox" id="cb-ok"><span>${isCoach ? 'A teacher or coach will be present whenever this club meets.' : 'A teacher or coach knows about this club and will be there when it meets.'}</span></label><p class="err" id="cb-err" role="alert" hidden></p>`,
    actions: [{ label: 'Cancel' }, { label: isCoach ? 'Start club' : 'Send suggestion', kind: 'btn-primary', fn: async () => {
      const name = $('#cb-name').value.trim(), e = $('#cb-err'), fail = m => { e.hidden = false; e.textContent = m; return false; };
      if (name.length < 2) return fail('Give the club a name.');
      if (!$('#cb-when').value.trim() || !$('#cb-where').value.trim()) return fail('Say when and where it meets.');
      if (!$('#cb-ok').checked) return fail('Tick the box to confirm an adult will be there.');
      const id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      const doc = { school: u.school, name, kind: $('#cb-kind').value, about: $('#cb-about').value.trim(), when: $('#cb-when').value.trim(), where: $('#cb-where').value.trim(), by: u.uid, byName: u.name, byRole: u.role, status: isCoach ? 'approved' : 'pending', at: Date.now() };
      if (isCoach) { doc.staff = u.name; doc.staffUid = u.uid; }
      try { await Cloud.gput('clubs', id, doc); toast(isCoach ? 'Club started.' : 'Sent. A coach will look at it.'); await clubsLoad(true); clubRedraw(); }
      catch (x) { return fail(x.message || 'Could not save. Try again.'); }
    } }] });
}

Object.assign(ACT, {
  'club-new': () => { if (Cloud.user.role === 'student' && !consentOK()) { consentModal(); return; } clubModal(); },
  'club-join': async el => {
    const u = Cloud.user, c = CL.clubs.find(x => x.id === el.dataset.id); if (!c) return;
    if (!consentOK()) { consentModal(); return; }
    try { await Cloud.gput('clubMembers', c.id + '_' + u.uid, { club: c.id, school: u.school, uid: u.uid, name: firstName(u.name), role: 'student', at: Date.now() }); toast(`You joined ${esc(c.name)}.`); await clubsLoad(true); clubRedraw(); }
    catch (e) { toast(e.message || 'Could not join.', { type: 'err' }); }
  },
  'club-leave': async el => { const u = Cloud.user; try { await Cloud.gdel('clubMembers', el.dataset.id + '_' + u.uid); await clubsLoad(true); clubRedraw(); toast('You left the club.'); } catch (e) { toast(e.message || 'Could not leave.', { type: 'err' }); } },
  'club-del': el => confirmModal({ title: 'Cancel your suggestion?', sub: 'It is removed and the coaches will not see it.', confirm: 'Cancel suggestion', onConfirm: async () => { try { await Cloud.gdel('clubs', el.dataset.id); await clubsLoad(true); clubRedraw(); } catch (e) { toast(e.message || 'Could not cancel.', { type: 'err' }); } } }),
  'club-approve': async el => { const u = Cloud.user; try { await Cloud.gput('clubs', el.dataset.id, { status: 'approved', staff: u.name, staffUid: u.uid, decidedAt: Date.now() }, true); await clubsLoad(true); clubRedraw(); toast('Approved. Students can join now.'); } catch (e) { toast(e.message || 'Could not save.', { type: 'err' }); } },
  'club-decline': el => confirmModal({ title: 'Decline this club?', sub: 'The student will see that it was not approved.', confirm: 'Decline', onConfirm: async () => { try { await Cloud.gput('clubs', el.dataset.id, { status: 'declined', decidedAt: Date.now() }, true); await clubsLoad(true); clubRedraw(); } catch (e) { toast(e.message || 'Could not save.', { type: 'err' }); } } }),
  'club-close': el => confirmModal({ title: 'Close this club?', sub: 'Nobody can join it any more and it disappears from students’ lists.', confirm: 'Close club', onConfirm: async () => { try { await Cloud.gput('clubs', el.dataset.id, { status: 'closed', decidedAt: Date.now() }, true); await clubsLoad(true); clubRedraw(); } catch (e) { toast(e.message || 'Could not save.', { type: 'err' }); } } }),
  'club-kick': el => confirmModal({ title: 'Remove this member?', sub: 'They leave the club. They can ask to join again.', confirm: 'Remove', onConfirm: async () => { try { await Cloud.gdel('clubMembers', el.dataset.id); await clubsLoad(true); clubRedraw(); } catch (e) { toast(e.message || 'Could not remove.', { type: 'err' }); } } })
});
setInterval(() => { const u = Cloud.user; if (u && u.school && CL.loaded && document.visibilityState === 'visible' && (UI.view === 'clubs' || UI.coachView === 'clubs')) clubsLoad(true).then(clubRedraw); }, 60000);
