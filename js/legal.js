/* =========================================================
   PULSE — privacy and terms pages (#/privacy, #/terms)
   Plain-language text. Every statement here describes what the app does today;
   if you change what is stored or shared, change this page too.
   ========================================================= */
const LEGAL_UPDATED = '24 December 2026';
const legalContact = () => {
  const c = PULSE_CONFIG.contactEmail;
  return c ? `email <a href="mailto:${esc(c)}">${esc(c)}</a>, or ` : '';
};

const LEGAL_PAGES = {
  privacy: () => `
    <h1>Privacy</h1>
    <p class="muted">Last updated ${LEGAL_UPDATED}. Pulse is an early pilot. This page says what it keeps, who can see it, and how to get rid of it.</p>

    <h4>The short version</h4>
    <ul>
      <li>Pulse is free. There are no ads, no trackers and no analytics.</li>
      <li>As a guest, everything stays in your browser on your device.</li>
      <li>With an account, your plan and logs are saved to Google Firebase so they follow you to any device. Only you can open them.</li>
      <li>If you are at a school, coaches at your school who coach your sports see a <b>progress summary</b>. It includes the food you logged in the last 7 days, so please log only what you are happy for your coach to see.</li>
      <li>If you are under 18, nothing is shared with anyone until a verified parent or guardian approves, and they can take that back at any time.</li>
      <li>You can export your data, delete it, and withdraw sharing whenever you like.</li>
    </ul>

    <h4>What Pulse keeps</h4>
    <p><b>Your account:</b> name, email address, role (athlete, coach, trainer or parent), school, grade and sports. Your password is handled by Firebase Authentication. Nobody at Pulse can see it.</p>
    <p><b>Your plan and body details:</b> age, sex, height, weight, goal, diet, allergies, injuries, equipment and training days.</p>
    <p><b>What you log:</b> sessions, weights, set timings, food, water, weigh-ins, daily check-ins, pain reports and your chats with Ask Pulse. Ask Pulse is a built-in rule-based coach. It does not send your questions to any AI service.</p>
    <p><b>Optional things:</b> messages with coaches, club membership, friends, leaderboard lifts (with a link to a proof video, if you add one), supplement requests with a doctor’s note, and reports you send us. Meal photos stay on your device. Only a count is shared.</p>
    <p><b>For the pilot totals:</b> how many sessions you have logged and when you last used Pulse. This is a number and a date, never content, and it is only recorded when you are an adult or a parent has approved.</p>

    <h4>Who can see what</h4>
    <ul>
      <li><b>You</b> see everything in your account. Your full plan, food log and chats are visible to nobody else.</li>
      <li><b>Coaches at your school</b>, for the sports you play, see: sessions and weights lifted, per-set timing, weigh-in trend, water, protein and readiness, the food you logged in the last 7 days, your diet, allergies and injuries, pain reports, supplement requests, and flags such as “missed sessions”. They never see Ask Pulse chats or meal photos.</li>
      <li><b>A personal trainer</b> sees the same summary, but only after you accept their request. You can remove them at any time.</li>
      <li><b>A parent or guardian</b> sees the consent request for their child, with the child’s name, and can approve or withdraw it.</li>
      <li><b>Friends</b> you accept see your name, grade and goal, how consistent you have been (sessions this week, streak, the last 14 days, when you last trained), your three best lifts, and whether your weight trend is going the way your goal wants. Not your food or your actual weight. You can pause this.</li>
      <li><b>The school leaderboard</b> shows your name, school, grade and a verified lift, only if you choose to appear on it (and, if you are under 18, a parent has approved).</li>
      <li><b>Pulse admins</b> see account totals, plus name, email, school, role, grade and sports for accounts, and the reports people send. They cannot open anyone’s plan or logs.</li>
    </ul>

    <h4>If you are under 18</h4>
    <p>Pulse asks you to name a parent or guardian. They need their own verified Pulse account to approve. Until then, no progress is shared with coaches, trainers or the leaderboard, and you cannot join school clubs. If consent is withdrawn, sharing with coaches and trainers stops right away and any leaderboard entries are removed.</p>

    <h4>Services Pulse uses</h4>
    <ul>
      <li><b>Google Firebase</b> (sign-in and database). Data is stored on Google’s servers. Pulse’s database is in Mumbai, India.</li>
      <li><b>GitHub Pages</b> to serve the website. Like any website host, it sees your IP address when you load the page.</li>
      <li><b>Google Fonts</b> for the typefaces.</li>
      <li><b>YouTube</b> (privacy-enhanced mode) for the exercise videos.</li>
    </ul>
    <p>Nothing is sold, rented or used for advertising.</p>

    <h4>Your choices</h4>
    <ul>
      <li><b>Export</b> your data from your Profile page.</li>
      <li><b>Delete your plan and logs</b> from Settings (Help page). This also stops your progress being shared.</li>
      <li><b>Withdraw consent</b> or leave the leaderboard and clubs from Settings, or ask your parent to do it from theirs.</li>
      <li><b>Delete your whole account</b>: ${legalContact()}use “Report a problem” in the app and an admin will remove it.</li>
    </ul>
    <p>Pulse is a pilot and does not keep separate backups. Please do not treat it as the only copy of anything important.</p>

    <h4>Safety reports</h4>
    <p>If you report a message, person or entry, the report is read by Pulse admins. If someone is in danger right now, tell a trusted adult or call your local emergency number first.</p>

    <h4>Changes and questions</h4>
    <p>If this page changes in a way that matters, we will tell you in the app. Questions or requests: ${legalContact()}use “Report a problem” in the app.</p>`,

  terms: () => `
    <h1>Terms of use</h1>
    <p class="muted">Last updated ${LEGAL_UPDATED}. Pulse is an early pilot, so these are short and plain.</p>

    <h4>What Pulse is</h4>
    <p>Pulse gives general training and nutrition guidance for student athletes. It is not medical advice and does not replace a qualified coach, doctor or dietitian.</p>

    <h4>Train safely</h4>
    <p>Use good technique, train with supervision where you can, and stop if something hurts. Check with a parent, coach or doctor before starting a new programme, especially if you are under 18, have an injury or a health condition, or are changing how much you eat. You are responsible for how you use the plans.</p>

    <h4>Your account</h4>
    <p>Give true details and keep your password private. If you are under 18, you need a parent or guardian to approve before anything is shared. Coaches need their school’s coach code. Trainers and parents need a verified email.</p>

    <h4>Being a good member</h4>
    <ul>
      <li>Be respectful in messages and clubs.</li>
      <li>Only submit lifts you really did. Coaches verify them.</li>
      <li>Do not use Pulse to harass, pressure or compare people in a hurtful way, or to share anyone else’s personal information.</li>
    </ul>
    <p>We may suspend accounts that break these rules or put others at risk.</p>

    <h4>Pilot, no warranty</h4>
    <p>Pulse is provided as it is. It may change, have bugs, or stop working while it is being tested. We do not promise it will always be available, or that your data will be kept forever.</p>

    <h4>Ownership</h4>
    <p>Pulse, its name and its code belong to its creator. Your data is yours. By using Pulse you let it store and process that data as described in the <a href="#/privacy">Privacy page</a>.</p>

    <h4>Contact</h4>
    <p>${legalContact()}use “Report a problem” in the app.</p>`
};

function showLegal(which) {
  const k = which === 'terms' ? 'terms' : 'privacy';
  const home = Cloud.user && Cloud.user.role !== 'student' ? '#/' : (REAL && REAL.profile ? '#/today' : '#/about');
  setScreen('legal', `<div class="legal"><div class="legal-wrap">
    <div class="legal-top"><a class="brand" href="${home}"><span class="brand-mark">${IC.mark}</span>Pulse</a>
      <nav class="legal-nav" aria-label="Legal pages"><a href="#/privacy" ${k === 'privacy' ? 'aria-current="page"' : ''}>Privacy</a><a href="#/terms" ${k === 'terms' ? 'aria-current="page"' : ''}>Terms</a></nav></div>
    <div class="prose legal-body">${LEGAL_PAGES[k]()}</div>
    <p class="legal-back"><button class="btn btn-ghost" data-act="legal-back">Back</button></p>
  </div></div>`);
}
ACT['legal-back'] = () => { if (history.length > 1) history.back(); else navigate(''); };
ACT.legal = el => navigate(el.dataset.v === 'terms' ? 'terms' : 'privacy');
