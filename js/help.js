/* =========================================================
   PULSE — settings and help centre
   One page for the settings people look for, a searchable HELP_FAQ, and a way to report a problem.
   Coaches, trainers and parents get the HELP_FAQ for their role on their Account page.
   ========================================================= */

/* every answer is static text written here, never user input, so it is safe to put in the page as HTML */
const HELP_FAQ = {
  student: [
    ['Getting started', 'How do I build or change my plan?', 'Tap <b>Edit plan inputs</b> on your Profile page. Pulse rebuilds your four-week block from your sport, schedule, equipment, food preferences and injuries. It takes about two minutes.'],
    ['Getting started', 'What can Ask Pulse change in my plan?', 'Ask in plain words and tap <b>Apply change</b> to confirm. It can move your training days (“I can’t train on Friday”), change sets, reps or rest for one exercise (“make squats 4 sets of 8, rest 2 minutes”), add or remove an exercise (“add calf raises on Monday”), update your weight or height, change your equipment (“I have a barbell now”), leave foods out of your meals (“I don’t like paneer”) or put a food first at a meal (“I want eggs for breakfast”). It will say no to changes that would not help you or that are not safe. It can’t change your age; use <b>Edit plan inputs</b> for that.'],
    ['Getting started', 'Can I use Pulse on my phone like an app?', 'Yes. On an iPhone, open Pulse in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>. On Android, open Pulse in Chrome, tap the menu, then <b>Install app</b> or <b>Add to Home screen</b>. It also opens offline once it has loaded.'],
    ['Getting started', 'I forgot my password.', 'On the log-in page tap <b>Forgot password</b> and follow the steps.'],
    ['Training', 'Something hurts during a session. What do I do?', 'Stop the set. In a session, tap <b>Something hurts?</b> under the exercise. Pulse swaps that exercise and avoids exercises that load the same area for about two weeks. This is not a diagnosis. If it still hurts, skip the exercise and talk to a coach, parent or doctor.'],
    ['Training', 'I missed a session.', 'Open <b>Today</b> and use the missed-day card. You can make the session up, do a lighter version, or skip it. Skipping once does not hurt your progress.'],
    ['Training', 'How does Pulse decide my weights?', 'The next weight comes from how your last session went: Pulse suggests going up, staying the same or going down. You can always choose less.'],
    ['Food', 'Where do my food targets come from?', 'From your height, weight, age, goal and training days. Targets are general guidance, not a diet prescription. If you are under 18, check any big change in your eating with a parent, coach or doctor.'],
    ['Food', 'What are meal photos for?', 'They are optional and only a quick way to log a meal. A small copy stays on your device. Your coaches see how many you logged, never the pictures.'],
    ['Privacy and safety', 'Who can see my information?', 'Only you, by default. If you are at a school and 18 or over, coaches at your school who coach your sports can see a progress summary. If you are under 18, that happens only after a parent or guardian approves from their own verified Pulse account. Nobody sees your Ask Pulse chats, your meal photos or your lift videos.'],
    ['Privacy and safety', 'How does a parent approve?', 'Go to Profile and tap <b>Ask a parent</b>, and enter their email. They open Pulse, tap <b>I’m a parent</b> on the sign-up page, sign up with that email and verify it from the link we send. Then they open <b>Requests</b> and approve. They can withdraw at any time.'],
    ['Privacy and safety', 'How do I stop sharing?', 'Under 18: ask your parent to withdraw approval, or tap <b>Withdraw</b> in Profile. Pulse stops sharing right away and removes your leaderboard entries. Everyone: you can turn off the leaderboard and Friends sharing any time.'],
    ['Privacy and safety', 'How do I delete my data?', 'Go to Profile, then <b>Your data</b>, then <b>Delete</b>. That removes your plan and logs. To have your whole account removed, send a report under <b>A problem with my data or privacy</b> and a Pulse admin will handle it.'],
    ['Privacy and safety', 'Someone sent me something that feels wrong.', 'Tap <b>Report</b> next to a message or leaderboard entry, or use <b>Report a problem</b> on this page. It goes to the Pulse admins, not to the person you report. If you feel unsafe, tell a trusted adult first.'],
    ['Coaches and school', 'How does the leaderboard work?', 'You claim a lift. A coach at your school watches it or checks your video before it counts. Only then does your name, school, grade and weight appear, if you chose to show your name. The video link is never shown to anyone except you and your coaches.'],
    ['Coaches and school', 'What are clubs?', 'Clubs are small school groups, like a morning walk or a lunchtime run. You can join one that a coach has approved, or suggest your own and a coach decides. Clubs only show your first name, have no chat, and are visible only to people at your school.'],
    ['Coaches and school', 'What is the difference between a coach and a personal trainer?', 'A coach belongs to your school and sees your progress for the sports they coach, once any needed consent is in place. A personal trainer is someone you choose. You share a code, they enter it, and you accept. Either of you can end the link any time.'],
    ['Your data', 'Can I back up or move my data?', 'Yes. Pulse saves a backup on your device every week, and you can back up manually. On Profile, <b>Export</b> downloads everything as a file and <b>Import</b> restores it. You can also download a CSV of your log.'],
    ['Your data', 'Does Pulse work without internet?', 'Yes, after it has loaded once. Changes are kept on your device and sync to your account when you are back online.'],
    ['About', 'Is this medical advice?', 'No. Pulse gives general training and nutrition guidance. Check with a coach, parent or doctor before starting a new programme, especially if you have an injury or a health condition.']
  ],
  coach: [
    ['Your students', 'Why can’t I see a student?', 'You see students at your school who play a sport you coach. If a student is under 18, they appear in your list only after a parent or guardian has approved from their own verified Pulse account. Check <b>Sports you coach</b> on your Account page.'],
    ['Your students', 'What can I see for each student?', 'A progress summary: sessions, weigh-ins, food and health notes they chose to log, pain reports and a count of meal photos. Never Ask Pulse chats or the photos themselves.'],
    ['Lifts and leaderboard', 'How do I verify a lift?', 'Open <b>Lifts</b>, review the claim, and either confirm you watched it or check the video link the student gave. Only the student and coaches at your school can see the link. A verified lift reaches the board only if the student agreed to show their name.'],
    ['Clubs', 'How do clubs work?', 'Students can suggest a club and you approve or decline it on the <b>Clubs</b> page. You can also create one yourself. Clubs are visible only within your school, show first names, have no chat, and you can close a club or remove a member at any time. Check that a teacher or coach is present wherever a club meets.'],
    ['Safety', 'A student or message worries me.', 'Use <b>Report</b>. It goes to the Pulse admins. If a child may be in danger, follow your school’s safeguarding process first.'],
    ['Account', 'How do other coaches join my school?', 'Share your school’s coach code from your Account page. Only people with the code can sign up as a coach for your school.']
  ],
  trainer: [
    ['Clients', 'How do I get a client?', 'Ask your client for the trainer code shown in their Pulse app under <b>Trainer</b>, enter it under <b>Add a client</b>, and wait for them to accept. You need a verified email first.'],
    ['Clients', 'What can I see?', 'A summary for clients who accepted: sessions, weigh-ins, and food and health notes. Never their chats or photos. If a client is under 18, nothing is shared until a parent or guardian approves.'],
    ['Safety', 'Something is wrong.', 'Use <b>Report</b>. It goes to the Pulse admins.']
  ],
  parent: [
    ['Approving', 'What am I approving?', 'You are allowing Pulse to share a progress summary with coaches at your child’s school, for the sports they play. A verified lift may appear on the school leaderboard with their name, school, grade and weight, only if your child also agrees. Never their video, meal photos or Ask Pulse chats.'],
    ['Approving', 'Can I change my mind?', 'Yes. Under <b>Requests</b>, tap <b>Withdraw approval</b>. Coaches lose access the next time your child opens Pulse, and any leaderboard entries are removed.'],
    ['Approving', 'I do not see my child’s request.', 'Your child must use the same email you signed up with, and your email must be verified. Tap the link we sent you, then <b>I have verified</b>, then <b>Refresh</b> on Requests.'],
    ['Clubs', 'What are clubs?', 'School groups, like a morning walk. A coach has to approve every club, there is no chat, only first names show, and only people at the school can see them.'],
    ['Safety', 'Something is wrong.', 'Use <b>Report a problem</b> on your Account page. It goes to the Pulse admins.']
  ]
};

function faqHtml(role) {
  const items = HELP_FAQ[role] || HELP_FAQ.student, cats = [...new Set(items.map(x => x[0]))];
  return `<div class="hp-search"><label class="sr" for="hp-q">Search help</label><input class="input" id="hp-q" type="search" placeholder="Search help, e.g. parent, backup, pain" autocomplete="off" maxlength="60"></div>
    <div id="hp-list">${cats.map(c => `<div class="hp-cat"><div class="label hp-cat-t">${c}</div>${items.filter(x => x[0] === c).map(x => `<details class="hp-item"><summary><span>${x[1]}</span><i class="pm" aria-hidden="true"></i></summary><div class="ans">${x[2]}</div></details>`).join('')}</div>`).join('')}</div>
    <p class="muted" id="hp-none" hidden style="font-size:13.5px">Nothing matches that. Try one word, or use Report a problem and tell us what you were looking for.</p>`;
}
document.addEventListener('input', e => {
  if (e.target.id !== 'hp-q') return;
  const q = e.target.value.trim().toLowerCase(), list = document.getElementById('hp-list'); if (!list) return;
  let any = false;
  list.querySelectorAll('.hp-cat').forEach(cat => {
    let n = 0;
    cat.querySelectorAll('.hp-item').forEach(it => { const hit = !q || it.textContent.toLowerCase().includes(q); it.hidden = !hit; if (hit) n++; if (q && hit) it.open = true; else if (!q) it.open = false; });
    cat.hidden = n === 0; if (n) any = true;
  });
  const none = document.getElementById('hp-none'); if (none) none.hidden = any || !q;
});
const helpCard = role => `<section class="card c-12"><div class="card-h"><h3>Help centre</h3><span class="label">Answers for ${role === 'coach' ? 'coaches' : role === 'trainer' ? 'trainers' : 'parents and guardians'}</span></div><div class="card-b hp">${faqHtml(role)}<p class="muted" style="font-size:13px;margin-top:14px"><a href="#/privacy">Privacy</a> · <a href="#/terms">Terms</a>${PULSE_CONFIG.feedbackUrl ? ` · <a href="${esc(PULSE_CONFIG.feedbackUrl)}" target="_blank" rel="noopener">Give feedback</a>` : ''}</p></div></section>`;

/* ---------- student page: settings + help ---------- */
VIEWS.help = () => {
  const u = Cloud.user, tp = themePref(), sample = !!S.sample;
  const settings = sample ? '' : `<section class="card c-6"><div class="card-h"><h3>Settings</h3><span class="label">Just for you</span></div><div class="card-b settings">
      <div class="set-row"><div><b>Appearance</b><span>Follow your device, or pick one</span></div><div class="seg sm" role="radiogroup" aria-label="Theme">${[['system', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => `<button type="button" role="radio" data-act="theme-set" data-v="${v}" aria-checked="${tp === v}">${l}</button>`).join('')}</div></div>
      <div class="set-row"><div><b>Rest timer sound</b><span>A soft chime when rest is over</span></div><button class="switch" role="switch" aria-checked="${PREFS.sound}" data-act="pref-sound" aria-label="Rest timer sound"></button></div>
      <div class="set-row"><div><b>Water reminders</b><span>${PREFS.remind ? `Every ${PREFS.remind} minutes, 7 am to 9 pm` : 'Off'}</span></div><button class="btn btn-ghost btn-sm" data-act="water-remind">${IC.bell}Change</button></div>
      <div class="set-row"><div><b>Training reminders and calendar</b><span>Reminders, calendar file and backups are on your Profile page</span></div><a class="btn btn-ghost btn-sm" href="#/profile">Open</a></div>
    </div></section>
    <section class="card c-6"><div class="card-h"><h3>Privacy and your data</h3><span class="label">${u ? 'Saved to your account' : 'Stored on this device'}</span></div><div class="card-b settings">
      ${minor() ? `<div class="set-row"><div><b>Parent or guardian consent</b><span>${consentOK() ? 'Given. Coaches at your school can follow your progress.' : 'Not given yet. Nothing is shared with coaches, trainers or the leaderboard.'}</span></div>${consentOK() ? '<button class="btn btn-ghost btn-sm" data-act="consent-withdraw">Withdraw</button>' : '<button class="btn btn-primary btn-sm" data-act="consent">Ask a parent</button>'}</div>` : ''}
      <div class="set-row"><div><b>Export my data</b><span>Download everything as a file</span></div><button class="btn btn-ghost btn-sm" data-act="export">${IC.download}Export</button></div>
      <div class="set-row"><div><b>Delete my data</b><span>Removes your plan and logs${u ? ' from your account' : ' from this browser'}</span></div><button class="btn btn-ghost btn-sm" data-act="wipe" style="color:var(--bad)">${IC.trash}Delete</button></div>
      ${u ? `<div class="set-row"><div><b>Sign out</b><span>On this device</span></div><button class="btn btn-ghost btn-sm" data-act="sign-out">${IC.logout}Sign out</button></div>` : `<div class="set-row"><div><b>Create an account</b><span>Keep your plan safe and use it on any device</span></div><a class="btn btn-primary btn-sm" href="#/signup">Create</a></div>`}
    </div></section>`;
  return `<div class="ph"><div><div class="label">Settings and help</div><h2 style="margin-top:8px">How can we <em>help?</em></h2><p>Settings, answers to common questions, and a way to tell us when something is wrong.</p></div>
    <div class="ph-actions">${sample ? '' : reportBtn({}, 'Report a problem').replace('btn-quiet', 'btn-primary')}</div></div>
    <div class="dash">${settings}
      <section class="card c-12"><div class="card-h"><h3>Help centre</h3><span class="label">Search or browse</span></div><div class="card-b hp">${faqHtml('student')}</div></section>
      <section class="card c-12"><div class="card-b"><div class="set-row" style="padding:0"><div><b>Still stuck, or something looks wrong?</b><span>Tell us what happened. Reports go to the Pulse admins. If someone is in danger right now, tell a trusted adult or call your local emergency number first.</span></div>${sample ? '' : reportBtn({}, 'Report a problem')}</div></div></section>
      <section class="card c-12"><div class="card-b"><div class="set-row" style="padding:0"><div><b>Privacy and terms</b><span>What Pulse keeps and who can see it, and the rules of using it</span></div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-ghost btn-sm" href="#/privacy">Privacy</a><a class="btn btn-ghost btn-sm" href="#/terms">Terms</a></div></div>${PULSE_CONFIG.feedbackUrl ? `<div class="set-row" style="padding:14px 0 0"><div><b>Tell us what you think</b><span>A two-minute survey. It helps decide what to build next.</span></div><a class="btn btn-primary btn-sm" href="${esc(PULSE_CONFIG.feedbackUrl)}" target="_blank" rel="noopener">Give feedback</a></div>` : ''}</div></section>
      <p class="muted c-12" style="font-size:12.5px;max-width:60em">Pulse gives general training and nutrition guidance, not medical advice. If you are under 18, train with supervision where you can, and check with a coach, parent or doctor before starting a new programme, especially if you have an injury or a health condition.</p>
    </div>`;
};

/* ---------- other roles: help on their Account page ---------- */
const _cacc2 = coachAccount; coachAccount = function () { const h = _cacc2(), m = /(<p class="muted c-12"[^>]*>)/; return m.test(h) ? h.replace(m, helpCard('coach') + '$1') : h; };
const _tacc2 = trainerAccount; trainerAccount = function () { const h = _tacc2(), m = /(<p class="muted c-12"[^>]*>)/; return m.test(h) ? h.replace(m, helpCard('trainer') + '$1') : h; };
const _pacc2 = parentAccount; parentAccount = function () { const h = _pacc2(); return h.replace(/<\/div>\s*$/, helpCard('parent') + '</div>'); };
COACH_EXTRA.pacct = parentAccount;   // parent.js registered the old function; point it at the wrapped one

/* a small link to the help page from the profile page */
const _profile3 = VIEWS.profile;
VIEWS.profile = () => { const h = _profile3(), m = '<p class="muted c-12" style="font-size:12.5px;max-width:60em">Pulse gives general'; return h.includes(m) ? h.replace(m, `<section class="card c-12"><div class="card-b"><div class="set-row" style="padding:0"><div><b>Help centre</b><span>Answers, settings in one place, and report a problem</span></div><a class="btn btn-ghost btn-sm" href="#/help">${IC.info}Open</a></div></div></section>` + m) : h; };
