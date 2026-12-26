/* =========================================================
   PULSE — Ask Pulse: plan edits beyond the basics.
   Training days, sets/reps/rest for one exercise, adding and removing
   exercises, weight and height, equipment, and foods in meals.
   Every function returns { html, apply } like askBot does, so nothing
   changes until the athlete taps the confirm button.
   Age is deliberately NOT editable here: it decides the parental-consent
   and safety rules, so it stays in Edit plan inputs.
   ========================================================= */
const AP_STOP = new Set(['a', 'an', 'the', 'my', 'me', 'i', 'to', 'of', 'in', 'on', 'at', 'for', 'and', 'or', 'it', 'is', 'am', 'can', 'could', 'you', 'please', 'want', 'would', 'like', 'with', 'now', 'just', 'some', 'more', 'less', 'do', 'make', 'change', 'set', 'add', 'plan', 'session', 'sessions', 'workout', 'workouts', 'day', 'days', 'every', 'each', 'all', 'your']);
const apStem = w => w.endsWith('ies') ? w.slice(0, -3) + 'y' : /(sses|ches|shes|xes)$/.test(w) ? w.slice(0, -2) : (w.endsWith('s') && !w.endsWith('ss') && w.length > 3) ? w.slice(0, -1) : w;
const apTok = s => String(s).toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(apStem);
/* pick the best name in `names` that the text talks about: every word of the name is in the text, or every known word of the text is in the name */
function apFind(text, names, opts = {}) {
  const tt = new Set(apTok(text).filter(w => !AP_STOP.has(w) && !/^\d+$/.test(w)));
  const vocab = new Set((opts.vocab || names).flatMap(n => apTok(n)));
  const tv = [...tt].filter(w => vocab.has(w));
  if (!tv.length) return [];
  const scored = names.map(n => {
    const nt = new Set(apTok(n).filter(w => w !== 'and')); const ov = tv.filter(w => nt.has(w)).length;
    return { n, ov, nameAll: ov === nt.size, textAll: ov === tv.length, exact: ov === nt.size && ov === tv.length, size: nt.size };
  }).filter(x => x.ov > 0 && (x.nameAll || x.textAll));
  if (!scored.length) return [];
  const best = Math.max(...scored.map(x => x.ov));
  let top = scored.filter(x => x.ov === best);
  const ex = top.filter(x => x.exact); if (ex.length) top = ex;
  else if (!opts.all) { const m = Math.min(...top.map(x => x.size)); top = top.filter(x => x.size === m); }
  const res = top.map(x => x.n);
  res.strong = top.some(x => x.nameAll || x.ov >= 2);   // the text names the whole exercise, not just one word of it
  res.words = tv;
  return res;
}
const AP_GEARW = new Set(['barbell', 'dumbbell', 'kettlebell', 'bench', 'band', 'cable', 'rope', 'ball', 'sled', 'trx', 'ring', 'box', 'mat', 'roller', 'treadmill', 'bike', 'rower', 'vest', 'sandbag', 'landmine', 'smith', 'plate', 'rack', 'machine', 'bar']);
const apGearWord = r => r.words && r.words.length && r.words.every(w => AP_GEARW.has(w));
const apDayRx = [[0, /\b(mon|monday|mondays)\b/], [1, /\b(tue|tues|tuesday|tuesdays)\b/], [2, /\b(wed|weds|wednesday|wednesdays)\b/], [3, /\b(thu|thur|thurs|thursday|thursdays)\b/], [4, /\b(fri|friday|fridays)\b/], [5, /\b(sat|saturday|saturdays)\b/], [6, /\b(sun|sunday|sundays)\b/]];
function apDays(t) {
  const hits = [];
  apDayRx.forEach(([d, rx]) => { const m = rx.exec(t); if (m) hits.push([m.index, d]); });
  if (/\bweekends?\b/.test(t)) { ['sat', 'sun'].forEach((w, i) => { if (!hits.some(h => h[1] === 5 + i)) hits.push([t.indexOf('weekend') + i, 5 + i]); }); }
  return hits.sort((a, b) => a[0] - b[0]).map(h => h[1]);
}
const apDayList = a => a.map(d => DAYS_L[d]).join(', ');
function apSessions() {
  const p = S.profile, days = trainingDays(p), split = SPLITS[p.sessions];
  return days.map((d, i) => ({ day: d, i, tKey: split[i % split.length], name: TEMPLATES[split[i % split.length]].name }));
}
function apClearPlanEdits() { S.adds = {}; S.drops = {}; }
function apPlanNames() { const out = new Set(); SPLITS[S.profile.sessions].forEach((tk, i) => buildSession(S.profile, tk, i, 1, S.swaps || {}).exs.forEach(e => out.add(e.n))); return [...out]; }
function apWhere(name) {
  const hits = [];
  SPLITS[S.profile.sessions].forEach((tk, i) => { const s = buildSession(S.profile, tk, i, 1, S.swaps || {}); const e = s.exs.find(x => x.n === name); if (e) hits.push({ tKey: tk, name: s.name, e, total: s.exs.length }); });
  return hits;
}

/* ---------- training days ---------- */
function apTrainDays(t, raw) {
  const p = S.profile, mention = apDays(t); if (!mention.length) return null;
  const cur = trainingDays(p);
  const trainy = has(t, 'train', 'session', 'workout', 'gym', 'exercise', 'lift', 'practice', 'busy', 'free', 'exam', 'match', 'class', 'tuition');
  if (!trainy) return null;
  const cant = has(t, "can't", 'cannot', 'cant', 'not free', 'busy', 'no time', "won't", 'unavailable', 'clash', 'exam', 'tuition', 'class on', 'match on');
  const moveW = has(t, 'move', 'shift', 'switch', 'reschedule', 'change', 'swap');
  const uniq = [...new Set(mention)];
  // can't train on a day: move that session to the free day that leaves the most recovery
  if (cant && uniq.length === 1 && !moveW) {
    const d = uniq[0];
    if (!cur.includes(d)) return { html: `You don’t train on ${DAYS_L[d]} anyway. Your days are <b>${apDayList(cur)}</b>.` };
    const rest = cur.filter(x => x !== d), free = [0, 1, 2, 3, 4, 5, 6].filter(x => !cur.includes(x) && x !== d);
    const dist = (a, b) => Math.min(Math.abs(a - b), 7 - Math.abs(a - b));
    const to = free.map(x => ({ x, s: Math.min(...rest.map(r => dist(x, r))) })).sort((a, b) => b.s - a.s || a.x - b.x)[0];
    if (!to) return { html: `There’s no free day left to move it to.` };
    const next = [...rest, to.x].sort((a, b) => a - b);
    return { html: `No problem. Should I move ${DAYS_L[d]}’s workout to <b>${DAYS_L[to.x]}</b> instead? It is the free day that keeps your rest days spread out, so you recover between sessions. Your days would be <b>${apDayList(next)}</b>.`, acts: [`Yes, move it to ${DAYS_L[to.x]}`, 'No, leave it'], apply: () => { p.days = next; rebuildMsg(); return `Done. You now train ${apDayList(next)}.`; } };
  }
  // move one day to another: "move friday to saturday", "train saturday instead of friday"
  if (uniq.length === 2 && (moveW || has(t, 'instead of', 'rather than')) && (has(t, ' to ', 'instead of', 'rather than', 'onto'))) {
    let from = uniq[0], to = uniq[1];
    if (has(t, 'instead of', 'rather than')) { from = mention[mention.length - 1]; to = mention[0]; }
    if (!cur.includes(from)) return { html: `You don’t train on ${DAYS_L[from]}. Your days are <b>${apDayList(cur)}</b>.` };
    if (cur.includes(to)) return { html: `You already train on ${DAYS_L[to]}. Your days are <b>${apDayList(cur)}</b>.` };
    const next = cur.filter(x => x !== from).concat(to).sort((a, b) => a - b);
    return { html: `I can move your ${DAYS_L[from]} session to <b>${DAYS_L[to]}</b>. Your days would be <b>${apDayList(next)}</b>.`, apply: () => { p.days = next; rebuildMsg(); return `Done. You now train ${apDayList(next)}.`; } };
  }
  // a whole list of days: "train on monday wednesday and friday"
  if (uniq.length >= 2) {
    const n = uniq.length, next = [...uniq].sort((a, b) => a - b);
    if (n > 6) return { html: `Pulse plans between 2 and 6 sessions a week. Pick fewer days so you get at least one day to recover.` };
    if (JSON.stringify(next) === JSON.stringify(cur)) return { html: `Those are already your days: <b>${apDayList(cur)}</b>.` };
    if (n > p.sessions && p.exp === 'beg' && n > 4) return { html: `As someone newer to lifting, 3 or 4 sessions a week gives you the fastest progress. ${n} days would add fatigue without adding much. Pick up to 4 days.` };
    const note = n !== p.sessions ? ` That is <b>${n} sessions a week</b>, so Pulse will rebuild your split (your logs and history stay, and added or removed exercises reset).` : '';
    return { html: `I can set your training days to <b>${apDayList(next)}</b>.${note}`, apply: () => { if (n !== p.sessions) { p.sessions = n; apClearPlanEdits(); } p.days = next; rebuildMsg(); return `Done. You now train ${apDayList(next)}.`; } };
  }
  return null;
}

/* ---------- sets, reps and rest for one exercise ---------- */
function apShape(raw, timed) {
  const r = raw.toLowerCase().replace(/[–—]/g, '-'), out = {}; let m;
  if ((m = r.match(/\b(\d{1,2})\s*x\s*(\d{1,2})(?:\s*-\s*(\d{1,2}))?\b/))) { out.sets = +m[1]; out.reps = m[3] ? `${m[2]}–${m[3]}` : m[2]; }
  if (!out.sets && (m = r.match(/\b(\d{1,2})\s*sets?\s*(?:to|into|->)\s*(\d{1,2})\b/) || r.match(/\bfrom\s*(\d{1,2})\s*to\s*(\d{1,2})\s*sets?\b/))) out.sets = +m[2];   // “change 3 sets to 6”
  if (!out.sets && (m = r.match(/\b(\d{1,2})\s*sets?\b/))) out.sets = +m[1];
  if (!out.reps && (m = r.match(/sets?\s*of\s*(\d{1,2})(?:\s*(?:-|to)\s*(\d{1,2}))?\b/))) out.reps = m[2] ? `${m[1]}–${m[2]}` : m[1];
  if (!out.reps && (m = r.match(/\b(\d{1,2})(?:\s*(?:-|to)\s*(\d{1,2}))?\s*reps?\b/))) out.reps = m[2] ? `${m[1]}–${m[2]}` : m[1];
  const rm = r.match(/rest[^0-9]{0,25}(\d+(?:\.\d+)?)\s*(min|mins|minutes?|m|sec|secs|seconds?|s)\b/) || r.match(/(\d+(?:\.\d+)?)\s*(min|mins|minutes?|sec|secs|seconds?)\s*(?:of\s*)?rest/);
  if (rm) out.rest = Math.round(+rm[1] * (/^m/.test(rm[2]) ? 60 : 1));
  else if (timed && (m = r.match(/\b(\d{2,3})(?:\s*-\s*(\d{2,3}))?\s*(?:s|sec|secs|seconds)\b/))) out.hold = m[2] ? `${m[1]}–${m[2]} s` : `${m[1]} s`;
  return out;
}
/* does this change keep helping the goal? returns the reasons it would not */
function apJudge(e, nw, p) {
  const goal = p.goal, isC = COMPOUND.has(e.pat), isP = e.pat === 'power', timed = / s$| m$/.test(String(nw.reps));
  const rn = String(nw.reps).replace(/ s$| m$/, '').split('–').map(Number), lo = rn[0], hi = rn[rn.length - 1], beg = p.exp === 'beg';
  const why = [];
  if (isP) {
    if (nw.sets > 4) why.push('Power work (jumps and throws) only trains speed while you are fresh. After about 4 sets the reps get slower and you stop practising explosiveness.');
    if (!timed && hi > 6) why.push('Explosive exercises work best at low reps (3 to 6). Higher reps turn them into tiring conditioning.');
    if (nw.rest < 60) why.push('Power needs full recovery between sets, at least a minute, or the reps lose speed.');
    return why;
  }
  if (nw.sets >= 6) why.push(`${nw.sets} sets of one exercise gives you a lot more fatigue than extra progress. Most of the benefit comes from the first 3 to 4 hard sets, and the rest eats into recovery for your other lifts.`);
  else if (beg && nw.sets > 4 && isC) why.push('As someone newer to lifting, 4 sets or fewer on a main lift is plenty. Your technique and recovery are the limit, not the volume.');
  if (nw.sets === 1 && isC && ['muscle', 'strength', 'speed'].includes(goal)) why.push(`One set of a main lift is too little to push your ${GOALS[goal].label.toLowerCase()} goal forward. Two to three hard sets is the minimum that reliably works.`);
  if (!timed) {
    if (goal === 'strength' && isC && hi > 8) why.push('For getting stronger on a main lift, heavy sets of about 3 to 6 reps work best. Above 8 reps you build more endurance than strength.');
    if (goal === 'speed' && isC && hi > 8) why.push('For speed and explosiveness, your strength lifts should stay heavy and low in reps (about 3 to 6). High reps make you fatigued, not faster.');
    if (goal === 'muscle' && isC && hi < 5) why.push('For building muscle, sets of 1 to 4 reps are too heavy and too short to give enough muscle tension. About 6 to 12 reps works best.');
    if (goal === 'muscle' && hi > 20) why.push('For building muscle, sets above about 20 reps are limited by breathing and burning, not by the muscle working hard. About 6 to 15 reps works best.');
    if (goal === 'endurance' && !isC && hi < 8) why.push('For endurance, lower reps do less for you than higher reps (12 or more) with shorter rests.');
    if (goal === 'endurance' && isC && hi < 5) why.push('For endurance, very low reps are the opposite of what you are training for. Keep main lifts in the 8 to 15 rep range.');
    if (goal === 'lean' && hi < 6 && isC) why.push('For leaning out, very heavy low-rep sets burn few calories. Moderate reps (8 to 15) with short rests keep muscle and burn more.');
  }
  if (isC && goal === 'strength' && nw.rest < 90) why.push('Heavy strength sets need at least 90 seconds, ideally 2 to 3 minutes, to recover. With less rest your next sets get weaker.');
  if (isC && (goal === 'muscle' || goal === 'speed') && nw.rest < 60) why.push('Main lifts need at least a minute to recover, or later sets get weaker and you grow less.');
  if (['endurance', 'lean'].includes(goal) && nw.rest > 120) why.push('For your goal, long rests let your heart rate drop and take away the conditioning effect. Keep rests to about 2 minutes or less.');
  return why;
}
function apOverride(t, raw) {
  if (!/\d/.test(raw)) return null;
  const names = apPlanNames(), hit = apFind(t, names, { vocab: EX.map(e => e.n) });
  if (!hit.length) {
    const any = apFind(t, EX.map(e => e.n)), sh0 = apShape(raw, true);
    return any.length && any.strong && (sh0.sets || sh0.reps || sh0.rest || sh0.hold) ? { html: `<b>${esc(any[0])}</b> isn’t in your plan right now. Say “add ${esc(any[0].toLowerCase())} on Monday” first, then I can change its sets and reps.` } : null;
  }
  if (hit.length > 1 && !hit.strong) return { html: `Which one? Your plan has ${hit.slice(0, 6).map(n => '<b>' + esc(n) + '</b>').join(', ')}. Say the full name, like “make ${esc(hit[0].toLowerCase())} 4 sets of 8”.` };
  const sets0 = apWhere(hit[0])[0]; if (!sets0) return null;
  const timed = / s$| m$/.test(sets0.e.reps), sh = apShape(raw, timed), p = S.profile, minor = +p.age < 18;
  if (!(sh.sets || sh.reps || sh.rest || sh.hold)) return null;
  if (!(has(t, ' make ', ' change ', ' set ', ' do ', ' want ', ' give ', ' use ', 'increase', 'decrease', 'reduce', ' more ', 'fewer', ' less ', ' drop ', 'instead', ' only ', ' to ', ' rest ') || /\d\s*x\s*\d/.test(raw))) return null;
  const e = sets0.e, bad = [];
  const ov = {};
  if (sh.sets) { if (sh.sets < 1 || sh.sets > 6) bad.push('Sets can be 1 to 6 per exercise.'); else ov.sets = sh.sets; }
  if (sh.reps) {
    const nums = String(sh.reps).split('–').map(Number);
    if (nums.some(n => n < 1 || n > 30)) bad.push('Reps can be 1 to 30.');
    else if (minor && nums.some(n => n < 3) && !timed) bad.push('Under 18, Pulse keeps lifts at 3 reps or more. Very heavy low-rep sets are for adults training with a coach.');
    else if (nums.length > 1 && nums[0] >= nums[1]) bad.push('For a rep range, put the smaller number first, like 8 to 12.');
    else ov.reps = timed ? undefined : sh.reps;
    if (timed && sh.reps && !sh.hold) bad.push(`${esc(e.n)} is timed, so give seconds, like “hold 45 seconds”.`);
  }
  if (sh.hold) { const nums = String(sh.hold).replace(' s', '').split('–').map(Number); if (nums.some(n => n < 10 || n > 120)) bad.push('Holds can be 10 to 120 seconds.'); else ov.reps = sh.hold; }
  if (sh.rest) { if (sh.rest < 15 || sh.rest > 300) bad.push('Rest can be 15 seconds to 5 minutes.'); else ov.rest = sh.rest; }
  if (bad.length) return { html: bad.join(' ') };
  if (!Object.keys(ov).length) return null;
  if ((!ov.sets || ov.sets === e.sets) && (!ov.reps || ov.reps === e.reps) && (!ov.rest || ov.rest === e.rest)) return { html: `${esc(e.n)} is already ${e.sets} × ${esc(e.reps)}, ${e.rest >= 60 ? fmt1(e.rest / 60) + ' min' : e.rest + ' s'} rest, so nothing to change.` };
  const cur = `${e.sets} × ${e.reps}, ${e.rest >= 60 ? fmt1(e.rest / 60) + ' min' : e.rest + ' s'} rest`;
  const nw = { sets: ov.sets || e.sets, reps: ov.reps || e.reps, rest: ov.rest || e.rest };
  const fmtR = r => r >= 60 ? fmt1(r / 60) + ' min' : r + ' s', goalL = GOALS[p.goal].label.toLowerCase();
  const want = `<b>${nw.sets} × ${esc(nw.reps)}, ${fmtR(nw.rest)} rest</b>`, bad2 = apJudge(e, nw, p), jump = nw.sets >= e.sets + 2;
  const run = () => { S.over = S.over || {}; S.over[e.n.toLowerCase()] = Object.assign(S.over[e.n.toLowerCase()] || {}, ov); rebuildMsg(); return `Done. ${esc(e.n)} is now ${nw.sets} × ${esc(nw.reps)}, ${fmtR(nw.rest)} rest.`; };
  if (bad2.length) return { html: `I checked this against your goal (${esc(goalL)}), and I wouldn’t make this change to <b>${esc(e.n)}</b> (now ${esc(cur)}).<br><br>${bad2.map(x => '• ' + esc(x)).join('<br>')}<br><br>Do you still want me to change it to ${want} anyway?`, acts: ['Yes, change it anyway', 'No, keep it as it is'], apply: run };
  return { html: `I checked this against your goal (${esc(goalL)}), and it still fits. Should I change <b>${esc(e.n)}</b> from ${esc(cur)} to ${want}, in every session it appears in?${jump ? ' It is a big jump in volume, so watch your recovery.' : ''} Pulse still adjusts the weight from how your sets feel.`, acts: ['Yes, change it', 'No, keep it as it is'], apply: run };
}
/* ---------- add and remove exercises ---------- */
function apTargets(t) {
  const sess = apSessions();
  if (has(t, 'every session', 'all sessions', 'each session', 'every day', 'all my sessions', 'all days', 'each day')) return { list: sess, all: true };
  const dm = apDays(t); if (dm.length) { const l = sess.filter(s => dm.includes(s.day)); return l.length ? { list: l } : { none: dm }; }
  const words = [['push', 'push'], ['pull', 'pull'], ['leg', 'legs'], ['lower', 'lower'], ['upper', 'upper'], ['full body', 'full']];
  for (const [w, nm] of words) if (has(t, ' ' + w)) { const l = sess.filter(s => s.name.toLowerCase().includes(nm)); if (l.length) return { list: l }; }
  return { ask: true, sess };
}
function apAddEx(t, raw) {
  if (!has(t, 'add ', 'include', 'put ', 'also do', 'throw in')) return null;
  if (has(t, 'add water', ' ml', 'add a drink', 'add food', 'add 150', 'to my kit', 'to my equipment')) return null;
  const p = S.profile, cat = EX.map(e => e.n), strip = t.replace(/\b(on|every|each|to|in|into|for)\b.*$/, '');   // exercise words come before "to my leg day"
  let hits = apFind(strip, cat); if (!hits.length) hits = apFind(t, cat);
  if (!hits.length) return null;
  if (!hits.strong) {
    if (apGearWord(hits)) return null;   // “add dumbbells” is about equipment
    const fit = hits.filter(n => { const x = EX.find(e => e.n === n); return x.eq.some(alt => alt.every(k => kitOf(p).includes(k))) && !x.avoid.some(a => injuriesOf(p).includes(a)); });
    const all = apFind(strip, cat, { all: true }), pool = (all.length ? all : hits).filter(n => { const x = EX.find(e => e.n === n); return x.eq.some(alt => alt.every(k => kitOf(p).includes(k))) && !x.avoid.some(a => injuriesOf(p).includes(a)) });
    if (pool.length !== 1) return { html: pool.length ? `Which one? Pulse has ${pool.slice(0, 6).map(n => '<b>' + esc(n) + '</b>').join(', ')}${pool.length > 6 ? ' and more' : ''} for your kit. Say, for example, “add ${esc(pool[0].toLowerCase())} to Monday”.` : `Nothing like that fits your equipment and injuries right now.` };
    hits = [pool[0]];
  }
  const e = EX.find(x => x.n === hits[0]);
  const inj = injuriesOf(p);
  if (e.avoid.some(a => inj.includes(a))) return { html: `<b>${esc(e.n)}</b> loads a body part you’ve told me is injured (${esc(e.avoid.filter(a => inj.includes(a)).join(', '))}), so I won’t add it. Ask your coach or a doctor when it is safe to bring back.` };
  if (!e.eq.some(alt => alt.every(k => kitOf(p).includes(k)))) return { html: `<b>${esc(e.n)}</b> needs equipment you haven’t picked. Tell me you have it (for example “I have a barbell now”) and I’ll add it.` };
  if (e.lvl > (LVL[p.exp] || 1) + 1) return { html: `<b>${esc(e.n)}</b> is an advanced exercise. Build up with an easier version first; I can add something that leads toward it.` };
  const tg = apTargets(t);
  if (tg.none) return { html: `You don’t train on ${apDayList(tg.none)}. Your sessions are ${apSessions().map(s => `<b>${DAYS_L[s.day]}</b> (${esc(s.name)})`).join(', ')}.` };
  if (tg.ask) return { html: `Which session should <b>${esc(e.n)}</b> go in? Say, for example, “add ${esc(e.n.toLowerCase())} on ${DAYS_L[tg.sess[0].day]}”. Your sessions: ${tg.sess.map(s => `<b>${DAYS_L[s.day]}</b> (${esc(s.name)})`).join(', ')}.` };
  const todo = tg.list.filter(s => !buildSession(p, s.tKey, s.i, 1, S.swaps || {}).exs.some(x => x.n === e.n));
  if (!todo.length) return { html: `<b>${esc(e.n)}</b> is already in ${tg.list.length > 1 ? 'those sessions' : 'that session'}.` };
  const full = todo.filter(s => buildSession(p, s.tKey, s.i, 1, S.swaps || {}).exs.length >= 9);
  if (full.length) return { html: `Your ${full.map(s => esc(s.name)).join(' and ')} session is already full. More than nine exercises in one session cuts into the quality of the ones that matter. Remove one first (say “remove ${esc(buildSession(p, full[0].tKey, full[0].i, 1, S.swaps || {}).exs.slice(-1)[0].n.toLowerCase())}”) and I’ll add this.` };
  const label = todo.map(s => `${DAYS_L[s.day]}’s ${esc(s.name)}`).join(' and ');
  const sc = SCHEME[p.goal], isC = COMPOUND.has(e.p), n0 = isC ? 3 : 2, mins = Math.max(3, Math.round(n0 * (40 + (isC ? sc.rc : sc.ra)) / 60));
  return { html: `I can add <b>${esc(e.n)}</b> to ${label}. It starts at ${n0} sets and adds about ${mins} minutes. ${esc(e.cue)}`, apply: () => { S.adds = S.adds || {}; todo.forEach(s => { const a = S.adds[s.tKey] = S.adds[s.tKey] || []; if (!a.includes(e.n)) a.push(e.n); }); rebuildMsg(); return `Done. ${esc(e.n)} is in ${label}.`; } };
}
function apRemoveEx(t, raw) {
  if (!has(t, 'remove', 'delete', 'drop ', 'take out', 'take off', 'get rid of', 'skip ', 'no more', 'stop doing', 'cut ')) return null;
  const p = S.profile, names = apPlanNames(), hit = apFind(t, names, { vocab: EX.map(e => e.n) });
  if (!hit.length) {
    const any = apFind(t.replace(/\b(on|every|each|from|in|into)\b.*$/, ''), EX.map(e => e.n));
    return any.length && any.strong ? { html: `<b>${esc(any[0])}</b> isn’t in your plan right now, so there’s nothing to remove.` } : null;
  }
  if (!hit.strong && apGearWord(hit)) return null;   // “remove barbell” is about equipment
  if (hit.length > 1 && !hit.strong) return { html: `Which one? Your plan has ${hit.slice(0, 6).map(n => '<b>' + esc(n) + '</b>').join(', ')}. Say, for example, “remove ${esc(hit[0].toLowerCase())}”.` };
  const name = hit[0], where = apWhere(name); if (!where.length) return null;
  const tooFew = where.find(w => w.total <= 3);
  if (tooFew) return { html: `That would leave your ${esc(tooFew.name)} session with fewer than three exercises, which is too little to train properly. Swap it for something else instead: say “swap ${esc(name.toLowerCase())}”.` };
  const tg = apTargets(t), pick = tg.list && !tg.all && !tg.ask && !tg.none ? where.filter(w => tg.list.some(s => s.tKey === w.tKey)) : where;
  const use = pick.length ? pick : where;
  return { html: `I can remove <b>${esc(name)}</b> from ${use.length === 1 ? 'your ' + esc(use[0].name) + ' session' : 'all ' + use.length + ' sessions it appears in'}. It will not come back unless you ask for it or rebuild your plan.`, apply: () => { S.adds = S.adds || {}; S.drops = S.drops || {}; use.forEach(w => { if ((S.adds[w.tKey] || []).includes(name)) S.adds[w.tKey] = S.adds[w.tKey].filter(x => x !== name); else if (w.e.key) S.drops[w.e.key] = true; }); rebuildMsg(); return `Done. ${esc(name)} is out.`; } };
}

/* ---------- weight and height (age is not editable here) ---------- */
function apBody(t, raw) {
  const p = S.profile, r = raw.toLowerCase();
  if (/(change|update|set|fix|correct)\b.{0,20}\bage\b|\bturned (1|2)\d\b|\bmy birthday\b|\bi am now (1|2)\d\b|\bi'?m now (1|2)\d\b/.test(r.replace(/’/g, "'")))
    return { html: `I can’t change your age here. Your age decides the safety rules Pulse applies, such as parent approval for under-18s and limits on calories and supplements, so it needs to be changed in <b>Edit plan inputs</b> on your Profile page.` };
  const wm = r.match(/(\d{2,3}(?:\.\d)?)\s*(?:kg|kgs|kilos?|kilograms?)\b/);
  if (wm && has(t, 'weigh', 'weight', 'bodyweight') && !has(t, 'lose', 'gain', 'goal', 'target', 'reach', 'get to', 'want to') && !has(t, 'lift', 'bench', 'squat', 'deadlift', 'press', 'curl', 'dumbbell', 'barbell', 'plate', 'bar ')) {
    const kg = +wm[1];
    if (kg < 30 || kg > 150) return { html: `Pulse takes body weights between 30 and 150 kg. Check the number and tell me again.` };
    if (Math.abs(kg - +p.weight) < 0.05) return { html: `You’re already logged at ${fmt1(p.weight)} kg.` };
    const d = kg - +p.weight, T = targets(p, true);
    return { html: `You said you weigh <b>${fmt1(kg)} kg</b>. Is that right? If so, should I update it from ${fmt1(p.weight)} kg? It also logs today’s weigh-in and resizes your food and water targets.${Math.abs(d) >= 8 ? ' That is a big change, so check the scale reading first.' : ''}`, acts: [`Yes, update to ${fmt1(kg)} kg`, 'No, leave it'], apply: () => { p.weight = kg; upsertWeight(today(), kg); const N = targets(p, true); return `Done. Weight is ${fmt1(kg)} kg. Your daily target is now ${fmtN(N.kcal)} kcal and ${N.protein} g protein.`; } };
  }
  const hm = r.match(/(\d{3})\s*(?:cm|centimet\w+)\b/) || (has(t, 'height', 'tall') ? r.match(/\b(1[2-9]\d|2[0-2]\d)\b(?!\s*(?:kg|lb))/) : null), ft = r.match(/\b(\d)\s*(?:ft|feet|foot|')\s*(\d{1,2})?\s*(?:in|inch|inches|")?/);
  if (has(t, 'height', 'tall', 'grown') || (hm && has(t, 'i am', "i'm", 'i m'))) {
    let cm = hm ? +hm[1] : ft ? Math.round((+ft[1] * 12 + (+ft[2] || 0)) * 2.54) : 0;
    if (!cm) return null;
    if (cm < 120 || cm > 220) return { html: `Pulse takes heights between 120 and 220 cm. Check the number and tell me again.` };
    if (cm === +p.height) return { html: `You’re already set at ${p.height} cm.` };
    return { html: `You said you are <b>${cm} cm</b> tall. Is that right? If so, should I update it from ${p.height} cm? It resizes your calorie target slightly.`, acts: [`Yes, update to ${cm} cm`, 'No, leave it'], apply: () => { p.height = cm; return `Done. Height is ${cm} cm.`; } };
  }
  return null;
}

/* ---------- equipment and where you train ---------- */
function apGear(t, raw) {
  const p = S.profile, names = EQUIP.map(e => e.name);
  const loc = (() => {
    if (has(t, 'no equipment', 'bodyweight only', 'body weight only', 'nothing at home', 'no gym')) return 'none';
    if (has(t, 'school gym')) return 'school';
    if (has(t, 'full gym', 'commercial gym', 'train at the gym', 'training at the gym', 'joined a gym', 'join a gym', 'at the gym now', 'going to a gym')) return 'gym';
    if (has(t, 'at home', 'home gym', 'home workout', 'train home')) return 'home';
    return null;
  })();
  const isQ = (/^\s*(what|how|why|should|could|does|do|is|are|which|will|where)\b/.test(t) || raw.includes('?')) && !has(t, 'switch', 'change', 'move', 'set my', 'make my');
  const sw = !isQ && (loc === 'none' || has(t, 'train', 'workout', 'now', 'moved', 'switch', 'work out', 'training', 'only', 'i have', 'my ', 'we '));
  if (loc && sw && !has(t, "don't have", 'dont have', 'do not have')) {
    if (loc === p.where) return { html: `You’re already set up for ${({ gym: 'a full gym', school: 'a school gym', home: 'home', none: 'no equipment' })[loc]}.` };
    const label = { gym: 'a full gym (everything Pulse knows about)', school: 'a typical school gym', home: 'a typical home set-up (dumbbells, bands, mat, rope, pull-up bar)', none: 'no equipment (bodyweight only)' }[loc];
    return { html: `I can switch your plan to <b>${label}</b>. Pulse rebuilds your exercises from that kit, and swaps and added exercises reset. Tell me about any extra gear after.`, apply: () => { p.where = loc; p.gear = loc === 'none' ? [] : (GYM_PRESETS[loc] || []).slice(); S.swaps = {}; S.drops = {}; rebuildMsg(); return `Done. Your plan is now built for ${label}.`; } };
  }
  const have = has(t, 'i have', 'i got', 'i bought', 'got a', 'now have', 'we have', 'access to', 'my gym has', 'my school has', 'there is a', 'we got', 'add ');
  const lack = has(t, "don't have", 'dont have', 'do not have', "doesn't have", 'doesnt have', 'no longer', 'broke', 'broken', 'sold', 'without', 'lost ', 'remove ', ' no ', "isn't", "isnt", 'not available', 'taken away');
  if (!(have || lack)) return null;
  const clean = t.replace(/\b(machine|machines|equipment|kit|gear)\b/g, ' ');
  const segs = clean.split(/ and |,|\bplus\b/).filter(x => x.trim()), per = segs.map(x => apFind(x, names, { all: true }));
  if (segs.length > 1 && per.every(h => h.length === 1)) {
    const items = [...new Set(per.map(h => h[0]))].map(n => EQUIP.find(e => e.name === n)), cur0 = p.where === 'gym' ? EQUIP.map(e => e.id) : (p.gear || []);
    if (lack && !have) {
      const gone = items.filter(e => cur0.includes(e.id)); if (!gone.length) return { html: `None of those are in your kit, so your plan doesn’t use them.` };
      return { html: `I can take <b>${gone.map(e => esc(e.name)).join('</b> and <b>')}</b> out of your kit. Exercises that need ${gone.length > 1 ? 'them' : 'it'} come out and Pulse picks alternatives.`, apply: () => { if (p.where === 'gym') p.where = 'school'; p.gear = cur0.filter(x => !gone.some(e => e.id === x)); S.swaps = {}; rebuildMsg(); return `Done. Your kit is updated.`; } };
    }
    const add = items.filter(e => !cur0.includes(e.id)); if (p.where === 'gym') return { html: `You’re set up for a full gym, so that is already included.` }; if (!add.length) return { html: `Those are already in your kit.` };
    return { html: `I can add <b>${add.map(e => esc(e.name)).join('</b> and <b>')}</b> to your kit. They unlock new exercises and Pulse will use them in your plan.`, apply: () => { if (p.where === 'none') p.where = 'home'; p.gear = [...cur0, ...add.map(e => e.id)]; S.swaps = {}; rebuildMsg(); return `Done. Your kit is updated.`; } };
  }
  const amb = segs.length > 1 ? per.find(h => h.length > 1) : null;
  if (amb) return { html: `Which one do you mean: ${amb.slice(0, 5).map(n => '<b>' + esc(n) + '</b>').join(', ')}? Say the full name and I’ll update it.` };
  const hit = apFind(clean, names, { all: true });
  if (!hit.length) return null;
  if (hit.length > 1) return { html: `Which one do you mean: ${hit.slice(0, 5).map(n => '<b>' + esc(n) + '</b>').join(', ')}? Say the full name and I’ll update it.` };
  const eq = EQUIP.find(e => e.name === hit[0]), cur = p.where === 'gym' ? EQUIP.map(e => e.id) : (p.gear || []);
  if (lack && !has(t, 'i have a', 'i got a') ) {
    if (!cur.includes(eq.id)) return { html: `${esc(eq.name)} isn’t in your kit, so your plan doesn’t use it.` };
    const rest = cur.filter(x => x !== eq.id);
    if (!rest.length && p.where !== 'none') return { html: `That would leave you with no equipment at all. If that’s right, say “I have no equipment”.` };
    return { html: `I can take <b>${esc(eq.name)}</b> out of your kit. Exercises that need it come out of your plan and Pulse picks alternatives for the same movements.${p.where === 'gym' ? ' Your set-up becomes a custom gym.' : ''}`, apply: () => { if (p.where === 'gym') p.where = 'school'; p.gear = rest; S.swaps = {}; rebuildMsg(); return `Done. ${esc(eq.name)} is out of your kit.`; } };
  }
  if (cur.includes(eq.id)) return { html: `${esc(eq.name)} is already in your kit.` };
  if (p.where === 'gym') return { html: `You’re set up for a full gym, so that is already included.` };
  return { html: `I can add <b>${esc(eq.name)}</b> to your kit. It unlocks new exercises and Pulse will use them in your plan.`, apply: () => { if (p.where === 'none') p.where = 'home'; p.gear = [...cur, eq.id]; S.swaps = {}; rebuildMsg(); return `Done. ${esc(eq.name)} is in your kit.`; } };
}

/* ---------- foods in meals ---------- */
const AP_FOOD_STOP = new Set(['food', 'foods', 'meal', 'meals', 'breakfast', 'lunch', 'dinner', 'snack', 'snacks', 'eat', 'eating', 'plan', 'diet', 'veg', 'curry', 'bowl', 'mix', 'and', 'with', 'fruit', 'fresh']);
function apFoods(t, broad) {
  const toks = apTok(t).filter(w => w.length >= 3 && !AP_STOP.has(w) && !AP_FOOD_STOP.has(w));
  const all = Object.keys(FOODS), exact = all.filter(id => toks.includes(apStem(id)));
  if (!broad && exact.length) return exact;   // “oats” means the food oats, not every smoothie that has oats in it
  return all.filter(id => { const nt = apTok(FOODS[id][0]); return toks.some(w => nt.includes(w) || apStem(id) === w || (w.length >= 4 && id.startsWith(w))); });
}
function apAllergy(t) {
  if (!has(t, 'allerg', 'intoleran')) return null;
  const p = S.profile, found = Object.entries(ALLERGY_WORDS).filter(([k, ws]) => ws.some(w => t.includes(w))).map(([k]) => k);
  if (!found.length) return null;
  const fnd = found.filter(k => !(k === 'nuts' && found.includes('peanut') && !has(t, 'tree nut', 'almond', 'cashew', ' nuts', 'walnut', 'pistachio')));
  const have = allergensOf(p), nw = fnd.filter(k => !have.includes(k));
  if (!nw.length) return { html: `That allergy is already in your profile, and Pulse already leaves those foods out.` };
  if (has(t, 'no longer', 'not allergic', 'grew out', "don't have an allergy", 'outgrown')) return { html: `For safety I don’t remove allergies here. Change that in <b>Edit plan inputs</b>, and only after a doctor has confirmed it.` };
  return { html: `I can add <b>${nw.join(', ')}</b> to your allergies. Pulse will take every meal and food containing it out of your plan, and your coach will see the note.`, apply: () => { p.allergies = (p.allergies ? p.allergies + ', ' : '') + nw.join(', '); return `Done. Pulse now leaves ${nw.join(' and ')} out. If it is a serious allergy, tell an adult at home and school too.`; } };
}
function apFoodPref(t, raw) {
  const p = S.profile; S.mealPrefs = S.mealPrefs || { avoid: [], love: {} }; const mp = S.mealPrefs; mp.avoid = mp.avoid || []; mp.love = mp.love || {};
  if (has(t, 'reset my meals', 'reset my food', 'clear my food', 'forget my food', 'any food again', 'eat everything again')) {
    if (!mp.avoid.length && !Object.keys(mp.love).length) return { html: `You haven’t told me any food likes or dislikes, so there’s nothing to reset.` };
    return { html: `I can clear your food choices (foods left out and foods you asked for) and go back to Pulse’s default meal order. Your diet and allergies stay.`, apply: () => { S.mealPrefs = { avoid: [], love: {} }; return `Done. Your meals are back to Pulse’s default order.`; } };
  }
  const dislike = has(t, "don't like", 'dont like', 'do not like', 'hate', 'dislike', "can't stand", 'cant stand', 'sick of', 'tired of', "don't eat", 'dont eat', 'do not eat', "don't want", 'dont want', 'stop eating', 'no more', 'never want', 'take out', 'leave out', 'cut out', 'remove', 'without', 'avoid', 'not a fan', "don't enjoy");
  const meals = ['Breakfast', 'Lunch', 'Snack', 'Dinner'].filter(m => t.includes(m.toLowerCase()) || (m === 'Snack' && t.includes('snack')));
  const want = !dislike && (has(t, 'want', 'prefer', 'add', 'include', 'put', 'have', 'more', 'love', 'like', 'change', 'make', 'switch', 'set') && meals.length);
  if (!dislike && !want) return null;
  const ids = apFoods(t, !!dislike); if (!ids.length) return null;
  if (!dislike && has(t, 'eat less')) return null;
  const nm = i => FOODS[i][0], sh = a => a.slice(0, 6).map(i => esc(nm(i))).join(', ') + (a.length > 6 ? ` and ${a.length - 6} more` : '');
  if (dislike) {
    const fresh = ids.filter(i => !mp.avoid.includes(i));
    if (!fresh.length) return { html: `I’m already leaving ${sh(ids)} out of your meals.` };
    const trial = Object.assign({}, mp, { avoid: [...mp.avoid, ...fresh] }), keep = S.mealPrefs; S.mealPrefs = trial;
    let low = null; try { for (const m of ['Breakfast', 'Lunch', 'Snack', 'Dinner']) if (mealOptions(p, m).filter(o => !o.c.some(id => trial.avoid.includes(id))).length < 3) { low = m; break; } } finally { S.mealPrefs = keep; }
    if (low) return { html: `If I take ${sh(fresh)} out, your ${low.toLowerCase()} would have almost nothing left that fits your diet and allergies. Pulse keeps at least three options per meal so you can still eat enough.` };
    return { html: `I can leave <b>${sh(fresh)}</b> out of your meal plan. Your calories and protein stay the same: Pulse picks other meals with the same job.`, apply: () => { S.mealPrefs = trial; return `Done. ${sh(fresh)} will not show up in your meals again. Say “reset my meals” to undo.`; } };
  }
  const word = apTok(t).filter(w => ids.some(i => apTok(FOODS[i][0]).includes(w)))[0] || 'that';
  const fits = all => all.filter(i => foodOk(i, p));
  const exact = fits(apFoods(t, false)), broad = fits(apFoods(t, true));
  if (!broad.length) return { html: `Nothing with ${esc(word)} fits your diet and allergies, so I can’t put it in your meals.` };
  const nxt = Object.assign({}, mp.love), used = [], none = [];
  meals.forEach(m => {
    const opts = mealOptions(p, m), pickIds = [exact, broad].find(L => L.length && opts.some(o => o.c.some(id => L.includes(id))));
    if (pickIds) { nxt[m] = [...new Set([...(nxt[m] || []), ...pickIds])]; used.push(m); } else none.push(m);
  });
  if (!used.length) return { html: `None of Pulse’s ${none.map(m => m.toLowerCase()).join(' or ')} options use ${esc(word)} for your diet, so I can’t put it there. Try another meal, where it fits better.` };
  const cur0 = S.mealPrefs; S.mealPrefs = Object.assign({}, mp, { love: nxt }); let prev = [];
  try { prev = used.map(m => { const o = mealFor(p, today(), m, 0); return o ? `${m}: ${o.ids.map(id => esc(FOODS[id][0])).join(', ')}` : null; }).filter(Boolean); } finally { S.mealPrefs = cur0; }
  const shown = fits(apFoods(t, false).length ? apFoods(t, false) : apFoods(t, true));
  return { html: `I can put <b>${sh(shown.slice(0, 4))}</b> first in your ${used.map(m => m.toLowerCase()).join(' and ')} options. Your targets stay the same. Today that would be:<br>${prev.join('<br>')}${none.length ? `<br><br>Pulse has no ${none.map(m => m.toLowerCase()).join(' or ')} option with it for your diet, so that stays as is.` : ''}`, apply: () => { S.mealPrefs = Object.assign({}, mp, { love: nxt }); return `Done. It now comes first in your ${used.map(m => m.toLowerCase()).join(' and ')} options. Tap the swap button on a meal to see the others.`; } };
}

/* what askBot calls first in its plan-edit section */
function askPlanEdits(t, raw) {
  const poss = has(t, 'i have', 'i got', 'i bought', 'got a', 'now have', 'we have', 'access to', 'my gym has', "don't have", 'dont have', 'do not have', "doesn't have", 'no longer', 'broken');
  return apBody(t, raw) || apTrainDays(t, raw) || apOverride(t, raw) || (poss ? apGear(t, raw) : null) || apRemoveEx(t, raw) || apAddEx(t, raw) || apGear(t, raw) || null;
}
