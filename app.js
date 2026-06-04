// ============================================================
// นุ่นน's PTT Rayong Internship Guide — App Logic
// ============================================================

// ─── STATE ───────────────────────────────────────────────────
let S = {
  xp: 0, level: 1, streak: 0,
  badges: [], completedQuizzes: 0,
  quizState: null,
  calendarTicks: {},
  calStreak: 0,
  lastTickDate: null
};

const XP_PER_LEVEL = 100;
const LEVELS = [
  { n: 1, title: 'มือใหม่', icon: '🐣' },
  { n: 2, title: 'เริ่มแล้ว', icon: '📚' },
  { n: 3, title: 'ตั้งใจมาก', icon: '⚗️' },
  { n: 4, title: 'วิศวกรน้อย', icon: '🔧' },
  { n: 5, title: 'พร้อมฝึกงาน!', icon: '🏆' }
];
const ALL_BADGES = [
  { id: 'first_read',  icon: '📖', name: 'เปิดอ่านแล้ว!',    cond: s => s.completedQuizzes >= 0 && s.xp >= 10 },
  { id: 'first_quiz',  icon: '🎯', name: 'ทำ Quiz แรก!',      cond: s => s.completedQuizzes >= 1 },
  { id: 'xp_100',      icon: '⭐', name: '100 XP!',           cond: s => s.xp >= 100 },
  { id: 'safety_read', icon: '🛡️', name: 'Safety Aware',      cond: s => s.badges.includes('safety_read') },
  { id: 'plant_pro',   icon: '🏭', name: 'Plant Explorer',    cond: s => s.badges.includes('plant_pro') },
  { id: 'xp_300',      icon: '💫', name: '300 XP!',           cond: s => s.xp >= 300 },
  { id: 'streak_3',    icon: '🔥', name: '3-Day Streak!',     cond: s => s.streak >= 3 },
  { id: 'first_tick',   icon: '✅', name: 'วันแรก!',         cond: s => Object.keys(s.calendarTicks||{}).length >= 1 },
  { id: 'week_done',    icon: '📅', name: '1 สัปดาห์แล้ว!',  cond: s => Object.keys(s.calendarTicks||{}).length >= 5 },
  { id: 'presenter',    icon: '🎤', name: 'Presenter!',       cond: s => (s.calendarTicks||{})['2026-06-30'] },
  { id: 'half_done',    icon: '🌟', name: 'ครึ่งทางแล้ว!',    cond: s => Object.keys(s.calendarTicks||{}).length >= 22 },
  { id: 'cal_streak_7', icon: '💪', name: '7-Day Streak!',    cond: s => (s.calStreak||0) >= 7 },
  { id: 'complete',     icon: '🎓', name: 'จบฝึกงาน!',       cond: s => Object.keys(s.calendarTicks||{}).length >= 43 }
];
const ENCOURAGEMENTS = [
  'นุ่นนเก่งมากเลยที่เตรียมตัวล่วงหน้านะคะ! 💕',
  'ไม่มีใครรู้ทุกอย่างตั้งแต่วันแรก ค่อยๆ เรียนไปด้วยกันนะคะ 🐧',
  'พี่ๆ ที่โรงงานอยากให้นุ่นนสำเร็จทุกคนเลยค่ะ 💖',
  'ทุกคำถามที่กล้าถามคือก้าวหนึ่งที่เก่งขึ้น! ✨',
  'ความกังวลเป็นเรื่องปกติมากค่ะ แม้วิศวกรอาวุโสก็เคยรู้สึกแบบนี้ 🐼',
  'เราเชื่อว่านุ่นนจะผ่านการฝึกงานได้อย่างสวยงามเลยค่ะ! 🌟'
];
const MASCOT_QUIZ_HINTS = {
  easy:   ['ข้อนี้ง่ายๆ นะคะ ลองดูเลย! 😊','เชื่อตัวเองเลยค่ะ! 🐧','ไม่ยากเลย ลุยเลย! 🎯'],
  medium: ['คิดดีๆ นะคะ ไม่รีบ ✨','เอาใจช่วยอยู่นะคะ! 🐼','ลองคิดจากหลักการนะคะ 💡'],
  hard:   ['ข้อนี้ท้าทายนะคะ ไม่เป็นไรถ้าไม่แน่ใจ 🌟','นี่คือข้อที่ทำให้เก่งขึ้นมากค่ะ 💪','ลองดูนะคะ เราเชียร์อยู่! 🐧💕']
};
const CORRECT_MSGS = ['เก่งมากเลย! 🎉','ถูกต้องเลยค่ะ! ✨','สุดยอดมาก! 🌟','ดีมากค่ะ! 💕','เยี่ยมเลย! 🏆'];
const WRONG_MSGS   = ['ไม่เป็นไรเลยนะคะ! มาเรียนรู้ด้วยกัน 💕','ตอบผิดไม่ใช่เรื่องน่าอายค่ะ เราเรียนรู้จากมัน 🐧','ครั้งหน้าจะจำได้แน่นอน! ✨','ข้อนี้ยากนะคะ ไม่แปลกเลย 🐼'];

// ─── CALENDAR CONSTANTS ──────────────────────────────────────
const INTERN_START = new Date(2026, 5, 1);  // June 1, 2026
const INTERN_END   = new Date(2026, 6, 31); // July 31, 2026
const HOLIDAYS_2026 = {
  '2026-06-01': 'วันวิสาขบูชา (ชดเชย)',
  '2026-06-03': 'วันเฉลิมฯ สมเด็จพระราชินี',
  '2026-07-28': 'วันเฉลิมฯ ร.10',
  '2026-07-29': 'วันอาสาฬหบูชา',
  '2026-07-30': 'วันเข้าพรรษา'
};
const MILESTONES = {
  '2026-06-30': { icon: '📊', label: 'Half Progress Presentation!', label_th: 'วันนำเสนอโปรเจกต์ครึ่งทาง!', badge: 'presenter' }
};
const TICK_CELEBRATE_MSGS = [
  'เก่งมากเลยนุ่นน! ผ่านไปอีกวันแล้ว! 💕',
  'สุดยอด! อีกหนึ่งวันที่ทำได้ดี! 🌟',
  'ปรบมือให้นุ่นน! วันนี้ก็ผ่านไปด้วยดี! 🎉',
  'ยอดเยี่ยมมากค่ะ! พรุ่งนี้ก็เหมือนกัน! ✨',
  'นุ่นนทำได้! ใกล้เป้าหมายอีกนิดแล้ว! 🐧💕',
  'เยี่ยมเลย! วันนี้คือชัยชนะอีกวัน! 🏆'
];

// ─── UTILS ───────────────────────────────────────────────────
const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const save = () => localStorage.setItem('ptt_nunn_v2', JSON.stringify(S));
function load() {
  try { const d = localStorage.getItem('ptt_nunn_v2'); if(d) Object.assign(S, JSON.parse(d)); } catch(e){}
}
const qs = id => document.getElementById(id);

// ─── PARTICLES ───────────────────────────────────────────────
function initParticles() {
  const c = qs('particles');
  const cols = ['rgba(255,159,67,.4)','rgba(72,219,251,.3)','rgba(162,155,254,.3)','rgba(253,203,110,.35)'];
  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const sz = 2 + Math.random() * 4;
    p.style.cssText = `width:${sz}px;height:${sz}px;background:${rand(cols)};left:${Math.random()*100}%;animation-duration:${9+Math.random()*13}s;animation-delay:${Math.random()*10}s`;
    c.appendChild(p);
  }
}

// ─── SPLASH → APP ─────────────────────────────────────────────
function startApp() {
  const today = new Date().toDateString();
  const last  = localStorage.getItem('ptt_last_visit');
  const yesterday = new Date(Date.now()-86400000).toDateString();
  if (last === yesterday) S.streak++;
  else if (last !== today) S.streak = 1;
  localStorage.setItem('ptt_last_visit', today);
  save();

  const splash = qs('splash-screen');
  splash.style.transition = 'opacity .45s ease, transform .45s ease';
  splash.style.opacity = '0'; splash.style.transform = 'scale(1.03)';
  setTimeout(() => {
    splash.style.display = 'none';
    qs('main-app').classList.remove('hidden');
    updateNav(); renderHome(); showScreen('home');
  }, 450);
}

// ─── NAV & XP ─────────────────────────────────────────────────
function updateNav() {
  const lv = Math.min(Math.floor(S.xp / XP_PER_LEVEL) + 1, LEVELS.length);
  S.level = lv;
  qs('nav-xp-val').textContent = S.xp;
  qs('nav-lv').textContent = `Lv.${lv} ${LEVELS[lv-1].icon}`;
  qs('streak-val').textContent = S.streak;
  const pct = (S.xp % XP_PER_LEVEL) / XP_PER_LEVEL * 100;
  qs('xp-fill').style.width = pct + '%';
  qs('xp-num').textContent = `${S.xp % XP_PER_LEVEL} / ${XP_PER_LEVEL} XP`;
}

function awardXP(n) {
  S.xp += n; save(); updateNav();
  const t = qs('xp-toast');
  t.textContent = `+${n} XP! ⭐`;
  t.classList.remove('hidden');
  t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
  setTimeout(() => t.classList.add('hidden'), 2000);
  checkBadges();
}

function checkBadges() {
  ALL_BADGES.forEach(b => {
    if (!S.badges.includes(b.id) && b.cond(S)) { S.badges.push(b.id); save(); }
  });
  renderBadges();
}

// ─── SCREEN ROUTING ───────────────────────────────────────────
function showScreen(name) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active'); s.classList.add('hidden');
  });
  const el = qs('screen-' + name);
  if (el) { el.classList.remove('hidden'); el.classList.add('active'); window.scrollTo(0,0); }
}

function nav(to) {
  if (to === 'home') { renderHome(); showScreen('home'); return; }
  showScreen(to);
  const loaders = {
    'plant-overview':    loadPlantOverview,
    'chemistry-basics':  loadChemistryBasics,
    'engineering-basics': loadEngineeringBasics,
    'quiz-mode':         loadQuizMode,
    'intern-work':       loadInternWork,
    'internship-life':   loadInternshipLife,
    'life-safety':       loadLifeSafety,
    'calendar':          loadCalendar
  };
  if (loaders[to]) loaders[to]();
}

// ─── HOME ──────────────────────────────────────────────────────
function renderHome() {
  const hr = new Date().getHours();
  const gr = hr<12 ? 'อรุณสวัสดิ์ค่ะ นุ่นน! 🌅' : hr<17 ? 'สวัสดีตอนบ่ายค่ะ นุ่นน! ☀️' : 'สวัสดีตอนเย็นค่ะ นุ่นน! 🌙';
  qs('hero-greeting').textContent = gr;
  // Pick Gwinn pose based on time
  const poses = ['assets/mascot_gwinn.png','assets/mascot_gwinn_wave.png','assets/mascot_gwinn_think.png','assets/mascot_gwinn_excited.png','assets/mascot_gwinn_sleepy.png'];
  const encImg = qs('enc-img');
  if (encImg) encImg.src = hr < 7 || hr >= 22 ? 'assets/mascot_gwinn_sleepy.png' : poses[Math.floor(Math.random() * poses.length)];
  qs('enc-msg').textContent = rand(ENCOURAGEMENTS);
  renderCountdownWidget();
  checkBadges();
}

function toggleCrew() {
  const card = document.querySelector('.crew-card');
  if (card) card.classList.toggle('open');
}

function renderBadges() {
  const row = qs('badges-row'); if (!row) return;
  row.innerHTML = '';
  ALL_BADGES.forEach(b => {
    const earned = S.badges.includes(b.id);
    const d = document.createElement('div');
    d.className = 'badge-chip ' + (earned ? 'earned' : 'locked');
    d.innerHTML = `<div class="badge-icon">${b.icon}</div><div class="badge-name">${b.name}</div>`;
    row.appendChild(d);
  });
}

// ─── PLANT OVERVIEW ───────────────────────────────────────────
async function loadPlantOverview() {
  const cont = qs('content-plant-overview');
  cont.innerHTML = '<div class="content-wrap">' + loadingHTML() + '</div>';

  let proc, exps;
  try {
    [proc, exps] = await Promise.all([
      fetch('./knowledge/processes.json').then(r=>r.json()),
      fetch('./knowledge/real_experiences.json').then(r=>r.json())
    ]);
  } catch(e) { cont.innerHTML = errHTML(); return; }

  let html = '<div class="content-wrap">';

  // Flow diagram
  html += `<div class="flow-diagram">
    <div class="flow-title">🏭 เส้นทางก๊าซ — จากอ่าวไทย สู่ผลิตภัณฑ์</div>
    <div class="flow-steps">
      <span class="flow-step">🌊 ก๊าซอ่าวไทย</span><span class="flow-arr">→</span>
      <span class="flow-step">🧹 Pre-treatment</span><span class="flow-arr">→</span>
      <span class="flow-step">❄️ NGL Recovery</span><span class="flow-arr">→</span>
      <span class="flow-step">Demethanizer</span><span class="flow-arr">→</span>
      <span class="flow-step">Deethanizer</span><span class="flow-arr">→</span>
      <span class="flow-step">Depropanizer</span><span class="flow-arr">→</span>
      <span class="flow-step">Debutanizer</span><span class="flow-arr">→</span>
      <span class="flow-step">📦 ผลิตภัณฑ์</span>
    </div>
  </div>`;

  // Accordion sections from processes.json
  proc.topics.forEach((t,i) => {
    let body = `<div class="info-body-inner"><p class="info-desc">${t.content_th}</p>`;
    if(t.units) t.units.forEach(u => {
      body += `<div class="unit-card"><div class="unit-name">${u.name_th}</div><div class="unit-name-sub">${u.name_en}</div>
        <div class="unit-purpose">${u.purpose_th}</div><span class="unit-cond">⚙️ ${u.operating_condition}</span></div>`;
    });
    if(t.columns) {
      body += '<div class="flow-steps" style="margin:.6rem 0">';
      t.columns.forEach((c,ci) => { body += `<span class="flow-step">${c.name_en}</span>${ci<t.columns.length-1?'<span class="flow-arr">→</span>':''}`; });
      body += '</div>';
      t.columns.forEach(c => {
        body += `<div class="unit-card"><div class="unit-name">${c.name_th}</div><div class="unit-name-sub">${c.name_en}</div>
          <div class="unit-purpose">⬆️ Top: ${c.overhead_product}</div>
          <div class="unit-purpose">⬇️ Bottom: ${c.bottom_product}</div>
          <span class="unit-cond">⚙️ ${c.operating_condition}</span></div>`;
      });
    }
    if(t.key_facts) { body += '<ul style="list-style:none;display:flex;flex-direction:column;gap:.4rem;margin-top:.5rem">'; t.key_facts.forEach(f => { body += `<li style="font-size:.83rem;color:var(--text2)">✅ ${f}</li>`; }); body += '</ul>'; }
    body += '</div>';
    html += `<div class="info-card${i===0?' open':''}" onclick="toggleCard(this)">
      <div class="info-card-hdr"><div class="info-card-hdr-left"><div class="info-title">${t.title_th}</div><div class="info-en">${t.title_en}</div></div>
      <div class="info-chevron">▼</div></div>
      <div class="info-body">${body}</div></div>`;
  });

  // Real experiences
  html += `<div class="section-label" style="margin-top:.25rem">💬 เสียงจากคนที่เคยไปจริงๆ</div>`;
  html += `<p style="font-size:.75rem;color:var(--text3);margin-bottom:.6rem;font-family:'Outfit',sans-serif">ที่มา: ${exps.source_note}</p>`;
  exps.experiences.forEach(e => {
    html += `<div class="exp-card">
      <div class="exp-quote">${e.quote_th}</div>
      <div class="exp-tip">💡 ${e.tip_th}</div>
      <div class="exp-source">📌 <a href="${e.source_url}" target="_blank" rel="noopener">${e.source}</a></div>
    </div>`;
  });

  html += '</div>';
  cont.innerHTML = html;
  if(S.xp < 30) awardXP(30);
  if(!S.badges.includes('plant_pro')) { S.badges.push('plant_pro'); save(); checkBadges(); }
}

// ─── CHEMISTRY BASICS ─────────────────────────────────────────
function loadChemistryBasics() {
  const cont = qs('content-chemistry-basics');
  let html = '<div class="content-wrap">';

  // Boiling points
  html += accordion('⚗️ จุดเดือดไฮโดรคาร์บอน — หัวใจของการกลั่นแยก', 'Boiling Points — Key to Distillation', `
    <p class="info-desc">การกลั่นแยกอาศัยความแตกต่างของ<strong>จุดเดือด</strong> — สารที่จุดเดือดต่ำกว่าจะระเหยขึ้นด้านบนก่อน ส่วนสารที่หนักกว่าจะอยู่ด้านล่าง</p>
    <table class="vocab-table">
      <tr><th>สาร</th><th>สูตร</th><th>จุดเดือด (°C)</th><th>ใช้ทำอะไร</th></tr>
      <tr><td class="vocab-th">มีเทน</td><td class="vocab-en">CH₄</td><td class="vocab-en">-161</td><td class="vocab-note">ก๊าซขาย / ปั่นไฟ</td></tr>
      <tr><td class="vocab-th">อีเทน</td><td class="vocab-en">C₂H₆</td><td class="vocab-en">-89</td><td class="vocab-note">ป้อน Ethylene cracker</td></tr>
      <tr><td class="vocab-th">โพรเพน</td><td class="vocab-en">C₃H₈</td><td class="vocab-en">-42</td><td class="vocab-note">LPG, ปิโตรเคมี</td></tr>
      <tr><td class="vocab-th">บิวเทน</td><td class="vocab-en">C₄H₁₀</td><td class="vocab-en">-1</td><td class="vocab-note">LPG blending</td></tr>
      <tr><td class="vocab-th">เพนเทน+</td><td class="vocab-en">C₅+</td><td class="vocab-en">36+</td><td class="vocab-note">Natural Gasoline</td></tr>
    </table>
  `, true);

  // Phase & VLE
  html += accordion('🧪 VLE & สมดุลเฟส (เรื่องที่ต้องรู้)', 'VLE & Phase Equilibrium', `
    <p class="info-desc">VLE = Vapor-Liquid Equilibrium คือสมดุลระหว่างเฟสก๊าซ-ของเหลว ซึ่งเป็นพื้นฐานของการกลั่นทุกชนิด</p>
    <div class="unit-card">
      <div class="unit-name">กฎที่ต้องจำ 💡</div>
      <div class="unit-purpose">• อุณหภูมิ↑ → ของเหลวกลายเป็นไอมากขึ้น</div>
      <div class="unit-purpose">• ความดัน↑ → ของเหลวต้องการอุณหภูมิสูงขึ้นในการเดือด</div>
      <div class="unit-purpose">• ส่วนผสมหลายองค์ประกอบ → แต่ละตัวเดือดต่างกัน แยกได้ด้วย Distillation</div>
    </div>
    <div class="unit-card" style="margin-top:.5rem">
      <div class="unit-name">Raoult's Law (ที่เรียนในห้อง)</div>
      <div class="unit-purpose">P_total = Σ (xᵢ × Pᵢ_sat) — ความดันรวมเท่ากับผลรวมของ mole fraction × vapor pressure แต่ละตัว</div>
      <div class="unit-purpose" style="margin-top:.3rem">ในโรงงานจริง ใช้ Equation of State (Peng-Robinson, SRK) แทนเพราะแม่นยำกว่า</div>
    </div>
  `);

  // Heat transfer
  html += accordion('🔥 การถ่ายเทความร้อน — สิ่งที่เห็นในโรงงานทุกวัน', 'Heat Transfer — What You See Daily', `
    <p class="info-desc">โรงแยกก๊าซเต็มไปด้วยอุปกรณ์ถ่ายเทความร้อน</p>
    <table class="vocab-table">
      <tr><th>อุปกรณ์</th><th>ชื่อไทยในโรงงาน</th><th>หน้าที่</th></tr>
      <tr><td class="vocab-en">Heat Exchanger</td><td class="vocab-th">ฮีทเอ็กซ์เชนเจอร์ / เครื่องแลกเปลี่ยนความร้อน</td><td class="vocab-note">ถ่ายความร้อนระหว่างสองกระแสไหล</td></tr>
      <tr><td class="vocab-en">Reboiler</td><td class="vocab-th">รีบอยเลอร์</td><td class="vocab-note">ให้ความร้อนที่ก้นคอลัมน์ ทำให้ไอขึ้น</td></tr>
      <tr><td class="vocab-en">Condenser</td><td class="vocab-th">คอนเดนเซอร์</td><td class="vocab-note">ระบายความร้อน ทำให้ไอกลั่นตัวที่ยอดคอลัมน์</td></tr>
      <tr><td class="vocab-en">Air Cooler</td><td class="vocab-th">แอร์คูลเลอร์</td><td class="vocab-note">ระบายความร้อนด้วยอากาศ (เห็นพัดลมใหญ่)</td></tr>
    </table>
  `);

  // Thai plant vocabulary
  html += `<div class="section-label">🗣️ คำศัพท์ภาษาพี่พนักงาน — คำที่ได้ยินจริงในโรงงาน</div>`;
  html += `<p style="font-size:.8rem;color:var(--text2);margin-bottom:.75rem;line-height:1.6">พี่พนักงานระดับปฏิบัติการในโรงงานไทยมีศัพท์เฉพาะที่ไม่ได้สอนในห้องเรียน รู้ไว้จะช่วยให้เข้าใจการสื่อสารในโรงงานได้เร็วขึ้นมากค่ะ 💕</p>`;
  html += `<div class="info-card open" onclick="toggleCard(this)">
    <div class="info-card-hdr"><div class="info-card-hdr-left"><div class="info-title">🛠️ คำทับศัพท์ที่ใช้บ่อย</div><div class="info-en">Common Thai Plant Lingo</div></div><div class="info-chevron">▼</div></div>
    <div class="info-body"><div class="info-body-inner">
    <table class="vocab-table">
      <tr><th>ที่พี่พูด</th><th>หมายถึง</th><th>ตัวอย่างประโยค</th></tr>
      <tr><td class="vocab-th">เช็คพอยท์</td><td class="vocab-en">Checkpoint / ตรวจสอบ</td><td class="vocab-note">"ไปเช็คพอยท์ค่าความดันหน่อย"</td></tr>
      <tr><td class="vocab-th">ทริป / ทริปเอาต์</td><td class="vocab-en">Trip / Shutdown อัตโนมัติ</td><td class="vocab-note">"คอมเพรสเซอร์มันทริปออกไปแล้ว"</td></tr>
      <tr><td class="vocab-th">บายพาส</td><td class="vocab-en">Bypass valve เปิด</td><td class="vocab-note">"บายพาสตัวนี้ก่อนนะ"</td></tr>
      <tr><td class="vocab-th">ฟลัชชิ่ง</td><td class="vocab-en">Flushing / ล้างท่อ</td><td class="vocab-note">"ต้องฟลัชชิ่งก่อนเปิดระบบ"</td></tr>
      <tr><td class="vocab-th">บล็อควาล์ว</td><td class="vocab-en">Block valve / ปิดวาล์วหลัก</td><td class="vocab-note">"บล็อควาล์วก่อนซ่อม"</td></tr>
      <tr><td class="vocab-th">เพรสเชอร์ดรอป</td><td class="vocab-en">Pressure drop</td><td class="vocab-note">"เพรสเชอร์ดรอปมากผิดปกติ"</td></tr>
      <tr><td class="vocab-th">ออนสตรีม</td><td class="vocab-en">On-stream / เดินเครื่อง</td><td class="vocab-note">"ยูนิตนี้ออนสตรีมแล้ว"</td></tr>
      <tr><td class="vocab-th">สแตนด์บาย</td><td class="vocab-en">Standby / สำรองพร้อมใช้</td><td class="vocab-note">"ปั๊มตัวสแตนด์บายพร้อมไหม"</td></tr>
      <tr><td class="vocab-th">ลีก / รั่ว</td><td class="vocab-en">Leak</td><td class="vocab-note">"เห็นมีลีกที่ข้อต่อ"</td></tr>
      <tr><td class="vocab-th">คอนโทรลรูม</td><td class="vocab-en">Control Room / DCS Room</td><td class="vocab-note">"ไปถามพี่ที่คอนโทรลรูมก่อน"</td></tr>
      <tr><td class="vocab-th">OP</td><td class="vocab-en">Operator / พนักงานปฏิบัติการ</td><td class="vocab-note">"ถาม OP ประจำยูนิตก่อนนะ"</td></tr>
      <tr><td class="vocab-th">ไลน์อัพ</td><td class="vocab-en">Line-up / จัดวาล์วก่อนเดินระบบ</td><td class="vocab-note">"ไลน์อัพให้เสร็จก่อนสตาร์ท"</td></tr>
    </table>
    </div></div></div>`;

  html += accordion('📊 สมการที่ต้องจำ — ทบทวนก่อนไป', 'Key Equations to Remember', `
    <p class="info-desc">สมการพื้นฐานที่อาจถูกถามหรือต้องใช้ระหว่างฝึกงาน</p>
    <div class="unit-card"><div class="unit-name">Mass Balance (สมดุลมวล)</div><div class="unit-purpose">Input = Output + Accumulation<br>ใช้กับทุกระบบ — คอลัมน์, ถัง, เครือข่ายท่อ</div></div>
    <div class="unit-card"><div class="unit-name">Energy Balance (สมดุลพลังงาน)</div><div class="unit-purpose">Q_in + W_in = Q_out + W_out + ΔH<br>ใช้คำนวณความร้อนที่ต้องการใน Reboiler / Condenser</div></div>
    <div class="unit-card"><div class="unit-name">Ideal Gas Law</div><div class="unit-purpose">PV = nRT<br>P = ความดัน (Pa), V = ปริมาตร (m³), n = โมล, R = 8.314, T = อุณหภูมิ (K)</div></div>
    <div class="unit-card"><div class="unit-name">Antoine Equation (จุดเดือด)</div><div class="unit-purpose">log₁₀(P_sat) = A - B/(C+T)<br>ใช้หา vapor pressure ของสารบริสุทธิ์ที่อุณหภูมิต่างๆ</div></div>
  `);

  html += '</div>';
  cont.innerHTML = html;
  if (S.xp < 60) awardXP(Math.max(0, 60 - S.xp));
}

// ─── QUIZ MODE ─────────────────────────────────────────────────
async function loadQuizMode() {
  const cont = qs('content-quiz-mode');
  cont.innerHTML = '<div class="content-wrap">' + loadingHTML() + '</div>';
  let data;
  try { data = await fetch('./knowledge/quizzes.json').then(r=>r.json()); }
  catch(e) { cont.innerHTML = errHTML(); return; }

  let html = '<div class="content-wrap">';
  html += `<div class="quiz-intro">
    <div class="quiz-mascots-row">🐧🐼🐧</div>
    <p class="quiz-intro-text">Quiz นี้<strong>ไม่หนัก ไม่กดดัน</strong>นะคะ!<br>ตอบผิดก็ไม่เป็นไร เราจะอธิบายให้ทุกข้อ<br>และได้ XP ทุกข้อแม้ตอบผิด 💕</p>
    <button class="btn-quiz-go" onclick="startQuiz()">เริ่ม Quiz! 🎯</button>
  </div>`;
  html += '<div id="quiz-area"></div>';
  html += '</div>';
  cont.innerHTML = html;

  // Store questions
  S.quizState = { qs: [...data.quizzes], idx: 0, score: 0, xpEarned: 0 };
}

function startQuiz() {
  renderQuestion();
}

function renderQuestion() {
  const area = qs('quiz-area'); if(!area) return;
  const { qs: questions, idx } = S.quizState;
  const total = questions.length;
  const q = questions[idx];
  const pct = idx/total*100;
  const diffColors = {easy:'#1dd1a1',medium:'#fdcb6e',hard:'#fd79a8'};
  const diffLabel  = {easy:'🟢 ง่าย',medium:'🟡 กลาง',hard:'🔴 ยาก'};
  const hints = MASCOT_QUIZ_HINTS[q.difficulty]||MASCOT_QUIZ_HINTS.medium;

  let opts = '';
  const letters = ['A','B','C','D'];
  q.options.forEach((o,i) => {
    opts += `<button class="q-opt" onclick="selectOpt(${i})" id="opt-${i}">
      <span class="q-letter">${letters[i]}</span><span>${o}</span></button>`;
  });

  area.innerHTML = `
    <div class="quiz-prog-bar"><div class="quiz-prog-fill" style="width:${pct}%"></div></div>
    <div class="quiz-counter">ข้อ ${idx+1} / ${total}</div>
    <div class="q-card">
      <div class="q-diff" style="color:${diffColors[q.difficulty]||'#8b949e'}">${diffLabel[q.difficulty]||''}</div>
      <div class="q-mascot-comment">🐧 ${rand(hints)}</div>
      <div class="q-text-th">${q.question_th}</div>
      <div class="q-text-en">${q.question_en}</div>
      <div class="q-options">${opts}</div>
    </div>
    <div id="q-feedback" class="q-feedback hidden"></div>`;
}

function selectOpt(sel) {
  const { qs: questions, idx } = S.quizState;
  const q = questions[idx];
  document.querySelectorAll('.q-opt').forEach(b => b.disabled = true);

  const correct = sel === q.correct;
  const letters = ['A','B','C','D'];
  document.querySelectorAll('.q-opt').forEach((b,i) => {
    if(i === q.correct) b.classList.add('correct');
    else if(i === sel && !correct) b.classList.add('wrong');
    const ltr = b.querySelector('.q-letter');
    if(i === q.correct) ltr.style.background='var(--green)';
    else if(i === sel && !correct) ltr.style.background='var(--red)';
  });

  const xpGet = correct ? q.xp : Math.max(5, Math.floor(q.xp*0.1));
  S.quizState.score += correct ? 1 : 0;
  S.quizState.xpEarned += xpGet;
  awardXP(xpGet);

  const isLast = idx >= questions.length - 1;
  const fb = qs('q-feedback');
  fb.classList.remove('hidden');
  fb.innerHTML = `
    <div class="q-fb-icon">${correct ? '🎉' : '💙'}</div>
    <div class="q-fb-mascot" style="display:flex;align-items:center;gap:.5rem;justify-content:center">
      <img src="${correct ? 'assets/mascot_gwinn_excited.png' : 'assets/mascot_gwinn_think.png'}" style="width:40px;height:40px;object-fit:contain" alt=""/>
      <span>${correct ? '🐧 '+rand(CORRECT_MSGS) : '🐧 '+rand(WRONG_MSGS)}</span>
    </div>
    <div class="q-fb-th">${q.explanation_th}</div>
    <div class="q-fb-en">${q.explanation_en}</div>
    <div class="q-fb-xp">${correct ? `+${xpGet} XP ได้รับแล้ว! ⭐` : `+${xpGet} XP (พยายามดีมากนะคะ 💕)`}</div>
    <button class="btn-next" onclick="nextQ()">${isLast ? 'ดูผลลัพธ์ 🏆' : 'ข้อต่อไป →'}</button>`;
  fb.scrollIntoView({behavior:'smooth',block:'nearest'});
}

function nextQ() {
  S.quizState.idx++;
  if(S.quizState.idx >= S.quizState.qs.length) { showResults(); return; }
  renderQuestion();
  qs('quiz-area').scrollIntoView({behavior:'smooth'});
}

function showResults() {
  const { score, qs: questions, xpEarned } = S.quizState;
  const total = questions.length;
  const pct = Math.round(score/total*100);
  S.completedQuizzes++; save();
  if(!S.badges.includes('first_quiz')) { S.badges.push('first_quiz'); save(); }
  checkBadges();

  let msg = pct>=90 ? `สุดยอดมากเลยค่ะ นุ่นน! ${pct}% — พร้อมสำหรับการฝึกงานแน่นอน! 🏆`
    : pct>=70 ? `ดีมากเลยค่ะ ${pct}%! ลองทบทวนข้อที่พลาดอีกนิดนะคะ 🌟`
    : pct>=50 ? `${pct}% ผ่านแล้ว! ลองอ่านเนื้อหาเพิ่มแล้วกลับมาทำใหม่นะคะ 🐧`
    : `${pct}% สำหรับรอบแรกเป็นเรื่องปกติมากค่ะ ไม่ต้องกังวล ลองอ่านเนื้อหาก่อนแล้วกลับมาใหม่นะคะ 💕`;

  qs('quiz-area').innerHTML = `<div class="q-results">
    <div class="q-results-icon">${pct>=70?'🎉':'💕'}</div>
    <div class="q-results-title">เก่งมากเลยค่ะ นุ่นน!</div>
    <div class="q-results-score">${score} / ${total}</div>
    <div style="font-family:'Outfit',sans-serif;color:var(--green);font-weight:600;margin-bottom:.5rem">+${xpEarned} XP รวมในรอบนี้! ⭐</div>
    <div class="q-results-msg">${msg}</div>
    <div class="q-results-btns">
      <button class="btn-retry" onclick="S.quizState.idx=0;S.quizState.score=0;S.quizState.xpEarned=0;renderQuestion()">ลองอีกครั้ง 🔄</button>
      <button class="btn-go-home" onclick="nav('home')">กลับหน้าหลัก 🏠</button>
    </div>
  </div>`;
}

// ─── INTERNSHIP LIFE ───────────────────────────────────────────
async function loadInternshipLife() {
  const cont = qs('content-internship-life');
  let data;
  try { data = await fetch('./knowledge/safety_softskills.json').then(r=>r.json()); }
  catch(e) { cont.innerHTML = errHTML(); return; }

  let html = '<div class="content-wrap">';

  // Mascot intro
  html += `<div style="background:linear-gradient(135deg,rgba(162,155,254,.1),rgba(255,159,67,.07));border:1px solid rgba(162,155,254,.2);border-radius:24px;padding:1.5rem;text-align:center">
    <div style="font-size:2rem;margin-bottom:.5rem">🐧🐼🐧</div>
    <p style="color:var(--text2);font-size:.88rem;line-height:1.75">หน้านี้ไม่ใช่แค่ความรู้ในตำรานะคะ<br>แต่เป็นเรื่องของ <strong style="color:var(--purple)">ใจ</strong> และ <strong style="color:var(--warm)">การวางตัว</strong><br>นุ่นนจะไม่อยู่คนเดียว เราอยู่ด้วยตลอดค่ะ 💕</p>
  </div>`;

  data.topics.forEach(topic => {
    let body = `<div class="info-body-inner"><p class="info-desc">${topic.content_th}</p>`;
    if(topic.key_rules) {
      body += '<ul style="list-style:none;display:flex;flex-direction:column;gap:.4rem">';
      topic.key_rules.forEach(r => { body += `<li style="font-size:.84rem;color:var(--text2);display:flex;gap:.5rem;align-items:flex-start"><span>✅</span><span>${r}</span></li>`; });
      body += '</ul>';
    }
    if(topic.permit_types) {
      body += '<div style="display:flex;flex-direction:column;gap:.45rem;margin-top:.5rem">';
      topic.permit_types.forEach(p => {
        body += `<div style="display:flex;gap:.6rem;align-items:flex-start;font-size:.84rem"><span style="font-family:\'Outfit\',sans-serif;font-size:.7rem;font-weight:700;background:rgba(255,159,67,.1);color:var(--warm);padding:2px 8px;border-radius:4px;white-space:nowrap">${p.type}</span><span style="color:var(--text2)">${p.use_th}</span></div>`;
      });
      body += '</div>';
    }
    if(topic.tips) topic.tips.forEach(t => {
      body += `<div class="tip-block"><div class="tip-block-title">✨ ${t.title_th}</div><div class="tip-block-detail">${t.detail_th}</div>
        <div class="tip-block-detail" style="font-family:\'Outfit\',sans-serif;font-size:.73rem;color:var(--text3);margin-top:3px">${t.detail_en}</div></div>`;
    });
    if(topic.scenarios) topic.scenarios.forEach(sc => {
      body += `<div class="scenario-blk">
        <div class="scenario-label-tag">Scenario</div>
        <div class="scenario-sit">📌 ${sc.situation_th}</div>
        <div class="resp-row"><span class="resp-tag bad">❌ หลีกเลี่ยง</span><span class="resp-text">${sc.bad_response_th}</span></div>
        <div class="resp-row"><span class="resp-tag good">✅ แนะนำ</span><span class="resp-text">"${sc.good_response_th}"</span></div>
      </div>`;
    });
    body += '</div>';
    html += `<div class="info-card" onclick="toggleCard(this)">
      <div class="info-card-hdr"><div class="info-card-hdr-left">
        <div class="info-title">${topic.title_th}</div><div class="info-en">${topic.title_en}</div>
      </div><div class="info-chevron">▼</div></div>
      <div class="info-body">${body}</div></div>`;
  });

  html += `<div class="section-label" style="margin-top:1.5rem">💌 เทคนิคการสื่อสาร & การรับมือความอึดอัด</div>`;
  html += accordion('❓ ไม่รู้จะถามใคร หรือ ควรถามตอนไหนดี', 'Who & When to Contact', `
    <p class="info-desc">บางทีเราก็เกรงใจพี่ๆ กลัวจะไปกวนเวลาทำงาน มาดูหลักการง่ายๆ กันค่ะ</p>
    <div class="unit-card">
      <div class="unit-name">1. ควรถามใคร? (Who to ask)</div>
      <div class="unit-purpose">• <strong>คำถามเชิงวิศวกรรม/หลักการ:</strong> ถามพี่ Mentor หรือ พี่ Engineer ประจำหน่วย</div>
      <div class="unit-purpose">• <strong>คำถามหน้างาน/วาล์วอยู่ตรงไหน:</strong> ถามพี่ Operator (OP) หรือ Field Operator</div>
    </div>
    <div class="unit-card" style="margin-top:0.5rem">
      <div class="unit-name">2. ควรถามตอนไหน? (When to ask)</div>
      <div class="unit-purpose">⚠️ <strong>หลีกเลี่ยงช่วงเปลี่ยนกะ (Shift Handover):</strong> ปกติจะเป็นช่วง 07:00-08:00 และ 19:00-20:00 เพราะพี่ๆ กำลังยุ่งกับการส่งมอบงาน</div>
      <div class="unit-purpose">✅ <strong>เวลาที่เหมาะสม:</strong> หลังประชุมเช้าเสร็จ (ประมาณ 09:30-11:00) หรือช่วงบ่าย (13:30-15:30)</div>
    </div>
  `);

  html += accordion('📝 เขียน Email หรือ Line ทางการยังไงดี', 'Formal Communication Templates', `
    <p class="info-desc">เทมเพลตสำหรับก๊อปปี้ไปใช้ได้เลย! ปรับแก้แค่ในวงเล็บนะคะ</p>
    
    <div class="tip-block"><div class="tip-block-title">✉️ 1. อีเมลขอข้อมูลจากแผนกอื่น</div>
    <div class="tip-block-detail" style="font-family: monospace; white-space: pre-wrap; font-size: 0.8rem; background: rgba(0,0,0,0.05); padding: 0.5rem; border-radius: 4px;">หัวข้อ: ขอความอนุเคราะห์ข้อมูล [ระบุเรื่อง เช่น ค่า Pressure ของเครื่อง V-101] สำหรับโปรเจกต์นักศึกษาฝึกงาน

เรียน พี่ [ชื่อพี่ หรือ ชื่อตำแหน่ง],

หนูชื่อ นุ่นน เป็นนักศึกษาฝึกงาน แผนก [ชื่อแผนกเรา] ค่ะ
ขณะนี้หนูติดโปรเจกต์เรื่อง [ชื่อโปรเจกต์ย่อๆ] ซึ่งจำเป็นต้องใช้ข้อมูล [ระบุสิ่งที่ต้องการให้ชัดเจน]
เพื่อให้การวิเคราะห์ครบถ้วน หนูจึงขอรบกวนสอบถามหรือขอข้อมูลส่วนนี้จากทางพี่ค่ะ 

หากพี่สะดวกให้หนูเข้าไปปรึกษาหรืออธิบายเพิ่มเติม สามารถแจ้งเวลาได้เลยนะคะ
ขอบคุณมากค่ะ
นุ่นน (นักศึกษาฝึกงาน)</div></div>

    <div class="tip-block" style="margin-top:0.5rem"><div class="tip-block-title">📱 2. ทัก Line พี่ Mentor ขอคำปรึกษา</div>
    <div class="tip-block-detail" style="font-family: monospace; white-space: pre-wrap; font-size: 0.8rem; background: rgba(0,0,0,0.05); padding: 0.5rem; border-radius: 4px;">สวัสดีค่ะพี่ [ชื่อพี่] หนูขออนุญาตรบกวนเวลาสักครู่นะคะ พอดีหนูทำ [งานที่ทำอยู่] มาถึงจุดที่ติดปัญหาตรง [ระบุจุดที่ติดสั้นๆ] หากพี่สะดวก หนูขออนุญาตเข้าไปปรึกษาที่โต๊ะสัก 5-10 นาที ได้ไหมคะ ขอบคุณค่ะ 🙏</div></div>
  `);

  html += '</div>';
  cont.innerHTML = html;
  if(!S.badges.includes('safety_read')) { S.badges.push('safety_read'); save(); checkBadges(); }
}

// ─── INTERN WORK & AI ───────────────────────────────────────────
async function loadInternWork() {
  const cont = qs('content-intern-work');
  let html = '<div class="content-wrap">';

  html += `<div style="background:linear-gradient(135deg,rgba(156,39,176,.1),rgba(255,159,67,.07));border:1px solid rgba(156,39,176,.25);border-radius:24px;padding:1.5rem;text-align:center;margin-bottom:1rem">
    <div style="font-size:2.5rem;margin-bottom:.5rem">💻🤖</div>
    <div style="font-weight:700;color:#9c27b0;margin-bottom:.4rem">พี่ๆ จะสั่งงานอะไร? และจะใช้ AI ช่วยยังไงให้ไวขึ้น!</div>
    <p style="color:var(--text2);font-size:.85rem;line-height:1.6;margin-bottom:0">การเตรียมพร้อมก่อนเจอโจทย์จริง จะทำให้นุ่นนรับมือได้อย่างมั่นใจ และใช้เครื่องมืออย่าง AI ให้เกิดประโยชน์สูงสุดค่ะ</p>
  </div>`;

  html += `<div class="section-label">📋 งานที่เด็กฝึกงานมักจะได้ทำ</div>`;
  
  html += accordion('1. ดึงข้อมูลและจัดการ Data จาก DCS', 'Data Collection & Formatting', `
    <div class="unit-card">
      <div class="unit-name">📌 งานที่เจอ:</div>
      <div class="unit-purpose">พี่ๆ อาจจะให้นุ่นนดึงข้อมูลค่า Temperature, Pressure, Flow จากระบบ DCS ย้อนหลัง 1-6 เดือน แล้วนำมาจัดเรียงใน Excel เพื่อพล็อตกราฟหา Trend ที่ผิดปกติ</div>
    </div>
    <div class="enc-card" style="margin-top:.5rem;padding:.75rem;background:rgba(156,39,176,.05);border-color:rgba(156,39,176,.15)">
      <div style="color:#9c27b0;font-weight:700;margin-bottom:0.2rem">🤖 วิธีใช้ AI ช่วย: เขียน Excel VBA / Formula</div>
      <div style="font-size:0.8rem;color:var(--text2)">
        <strong>Prompt สำหรับ ChatGPT/Claude:</strong><br>
        <span style="font-family:monospace">"ฉันมีข้อมูล Excel 30,000 แถว คอลัมน์ A คือวันที่และเวลา (DD/MM/YYYY HH:MM) คอลัมน์ B คือค่า Pressure ช่วยเขียน VBA Code หรือสูตร Excel เพื่อหาค่าเฉลี่ยรายวัน พร้อมวิธีนำไปใช้งานทีละสเต็ปแบบเข้าใจง่าย"</span>
      </div>
    </div>
  `, true);

  html += accordion('2. อัปเดตแบบแปลน (P&ID) หรือคู่มือปฏิบัติงาน', 'Updating P&ID & Manuals', `
    <div class="unit-card">
      <div class="unit-name">📌 งานที่เจอ:</div>
      <div class="unit-purpose">ลงพื้นที่หน้างาน (Field) นำ P&ID ใบเก่าไปเช็คว่ามีท่อใหม่หรือวาล์วใหม่เพิ่มมาไหม (MOC) แล้วนำกลับมาขีดเขียนแก้ไข หรือสรุปคู่มือ Operating Manual เล่มหนาๆ</div>
    </div>
    <div class="enc-card" style="margin-top:.5rem;padding:.75rem;background:rgba(156,39,176,.05);border-color:rgba(156,39,176,.15)">
      <div style="color:#9c27b0;font-weight:700;margin-bottom:0.2rem">🤖 วิธีใช้ AI ช่วย: สรุปคู่มือยาวๆ</div>
      <div style="font-size:0.8rem;color:var(--text2)">
        <strong>Prompt:</strong><br>
        <span style="font-family:monospace">"ทำหน้าที่เป็นวิศวกรเคมีซีเนียร์ ฉันจะแนบไฟล์คู่มือการ Start-up ปั๊ม P-201 ช่วยสรุปขั้นตอนเป็น Bullet points ทีละขั้นตอนที่เข้าใจง่าย สำหรับนำไปสอนพนักงานใหม่ และเน้นย้ำจุดที่ต้องระวังเรื่องความปลอดภัยเป็นพิเศษ"</span>
      </div>
    </div>
  `);

  html += accordion('3. คำนวณ Mass & Heat Balance เบื้องต้น', 'Basic Engineering Calculations', `
    <div class="unit-card">
      <div class="unit-name">📌 งานที่เจอ:</div>
      <div class="unit-purpose">ตรวจสอบประสิทธิภาพของ Heat Exchanger (ค่า U) หรือคำนวณหาสัดส่วนผลิตภัณฑ์ที่ออกยอด/ก้น คอลัมน์ (Yield) ว่าตรงกับทฤษฎีไหม</div>
    </div>
    <div class="enc-card" style="margin-top:.5rem;padding:.75rem;background:rgba(156,39,176,.05);border-color:rgba(156,39,176,.15)">
      <div style="color:#9c27b0;font-weight:700;margin-bottom:0.2rem">🤖 วิธีใช้ AI ช่วย: ตรวจสอบคอนเซปต์และหาค่าคงที่</div>
      <div style="font-size:0.8rem;color:var(--text2)">
        <strong>Prompt:</strong><br>
        <span style="font-family:monospace">"ฉันกำลังคำนวณ Heat duty ของ Shell and Tube Heat Exchanger ที่ใช้ cooling water หล่อเย็นก๊าซโพรเพน ช่วยลิสต์ตัวแปรที่ฉันต้องหาค่า (เช่น Cp ของโพรเพน, ขาเข้าขาออก) และแนะนำสมการที่ต้องใช้ พร้อมตัวอย่างการคำนวณเบื้องต้น"</span>
      </div>
    </div>
  `);

  html += '</div>';
  cont.innerHTML = html;
}

// ─── LIFE SAFETY ───────────────────────────────────────────────
async function loadLifeSafety() {
  const cont = qs('content-life-safety');
  let data;
  try { data = await fetch('./knowledge/life_safety.json').then(r=>r.json()); }
  catch(e) { cont.innerHTML = errHTML(); return; }

  let html = '<div class="content-wrap">';
  html += `<div class="safety-intro">
    <div class="safety-intro-mascot">🐧💕🐼</div>
    <p class="safety-intro-text">${data.intro_th}</p>
  </div>`;

  // Emergency numbers
  html += '<div class="section-label">📞 เบอร์ฉุกเฉิน — บันทึกไว้ในโทรศัพท์เลยนะคะ</div>';
  html += '<div class="sos-grid">';
  data.emergency_numbers.forEach(e => {
    html += `<div class="sos-item"><div class="sos-icon">${e.icon}</div><div class="sos-name">${e.name}</div><div class="sos-num">${e.number}</div></div>`;
  });
  html += '</div>';

  // Threat categories
  html += '<div class="section-label" style="margin-top:1rem">🛡️ สถานการณ์ที่ควรรู้วิธีรับมือ</div>';
  const riskMap = {'medium':'medium','high_for_nunn':'high','low_but_important':'low','low_long_term':'low','wisdom':'wisdom'};
  const riskLabel = {'medium':'⚠️ ควรระวัง','high_for_nunn':'❗ ระวังเป็นพิเศษ (สำหรับนุ่นน)','low_but_important':'💡 รู้ไว้ดีกว่า','low_long_term':'📋 ระยะยาว','wisdom':'🧠 ทักษะสำคัญ'};

  data.threat_categories.forEach(cat => {
    const rl = riskMap[cat.risk_level]||'medium';
    const rlabel = riskLabel[cat.risk_level]||'';
    let body = '';
    if(cat.personal_note_th) body += `<div class="personal-note">💕 ${cat.personal_note_th}</div>`;
    if(cat.context_th) body += `<div class="threat-context">${cat.context_th}`;
    if(cat.source_url) body += ` <span class="threat-source">(<a href="${cat.source_url}" target="_blank" rel="noopener">ที่มา</a>)</span>`;
    body += '</div>';
    body += '<div class="threat-tips-list">';
    cat.tips.forEach(t => {
      body += `<div class="threat-tip"><div class="threat-tip-icon">${t.icon}</div><div class="threat-tip-text">${t.th}</div></div>`;
    });
    body += '</div>';

    html += `<div class="threat-card" onclick="toggleThreat(this)">
      <div class="threat-hdr">
        <div class="threat-left">
          <div class="threat-icon">${cat.icon}</div>
          <div><div class="threat-title">${cat.title_th}</div><div class="threat-en">${cat.title_en}</div></div>
        </div>
        <div class="risk-badge ${rl}">${rlabel}</div>
      </div>
      <div class="threat-body"><div class="threat-body-inner">${body}</div></div>
    </div>`;
  });

  html += '</div>';
  cont.innerHTML = html;
  if(!S.badges.includes('safety_read')) { S.badges.push('safety_read'); save(); checkBadges(); }
}

// ─── ENGINEERING BASICS ───────────────────────────────────────
async function loadEngineeringBasics() {
  const cont = qs('content-engineering-basics');
  cont.innerHTML = '<div class="content-wrap">' + loadingHTML() + '</div>';

  let data;
  try {
    data = await fetch('./knowledge/engineering_basics.json').then(r=>r.json());
  } catch(e) { cont.innerHTML = errHTML(); return; }

  let html = '<div class="content-wrap">';

  // Welcome mascot header with Gwinn
  html += `<div style="background:linear-gradient(135deg,rgba(72,219,251,.1),rgba(255,159,67,.07));border:1px solid rgba(72,219,251,.25);border-radius:24px;padding:1.5rem;text-align:center;position:relative;overflow:hidden">
    <div style="display:flex;justify-content:center;margin-bottom:.5rem">
      <img src="assets/mascot_gwinn.png" style="width:90px;height:90px;object-fit:contain;animation:bob-a 2.8s ease-in-out infinite;filter:drop-shadow(0 6px 12px rgba(72,219,251,.25))" alt="พี่กวิ้น"/>
    </div>
    <div style="font-weight:700;color:var(--teal);margin-bottom:.4rem">พี่กวิ้น (วิศวกรผู้เชี่ยวชาญ) มาแว้วว! 🐧🔧</div>
    <p style="color:var(--text);font-size:.88rem;line-height:1.7;margin-bottom:0">${data.intro_th}</p>
    <p style="font-family:'Outfit',sans-serif;color:var(--text2);font-size:.75rem;margin-top:4px">${data.intro_en}</p>
  </div>`;

  // Render topics
  data.topics.forEach(t => {
    let body = `<div class="info-body-inner">`;
    body += `<p class="info-desc" style="font-weight:500;color:var(--text)">${t.content_th}</p>`;

    if (t.key_points) {
      body += `<ul style="list-style:none;display:flex;flex-direction:column;gap:.45rem;margin-bottom:.75rem">`;
      t.key_points.forEach(kp => {
        body += `<li style="font-size:.85rem;color:var(--text2);line-height:1.6">${kp}</li>`;
      });
      body += `</ul>`;
    }

    if (t.tables) {
      t.tables.forEach(table => {
        body += `<table class="vocab-table" style="margin-bottom:.75rem">`;
        body += `<tr>`;
        table.header.forEach(h => {
          body += `<th style="color:var(--teal);font-weight:700">${h}</th>`;
        });
        body += `</tr>`;
        table.rows.forEach(row => {
          body += `<tr>`;
          row.forEach((cell, idx) => {
            if (idx % 2 === 0) {
              body += `<td class="vocab-en" style="font-weight:600">${cell}</td>`;
            } else {
              body += `<td class="vocab-note">${cell}</td>`;
            }
          });
          body += `</tr>`;
        });
        body += `</table>`;
      });
    }

    if (t.examples) {
      body += `<div class="unit-card" style="background:rgba(72,219,251,.04);border-color:rgba(72,219,251,.15)">`;
      body += `<div class="unit-name" style="color:var(--teal);font-size:.85rem;margin-bottom:.3rem">💡 ตัวอย่างการอ่าน Tag</div>`;
      t.examples.forEach(ex => {
        body += `<div style="font-size:.82rem;color:var(--text2);margin-bottom:2px">📌 <strong>${ex.split(' = ')[0]}</strong> = ${ex.split(' = ')[1]}</div>`;
      });
      body += `</div>`;
    }

    if (t.expert_note) {
      body += `<div class="enc-card" style="margin-top:.75rem;padding:.75rem 1rem;background:rgba(255,159,67,.05);border-color:rgba(255,159,67,.15)">
        <img src="assets/mascot_gwinn.png" style="width:36px;height:36px;object-fit:contain" alt=""/>
        <div class="enc-msg" style="color:var(--warm);font-size:.82rem;line-height:1.5">${t.expert_note}</div>
      </div>`;
    }

    body += `</div>`;

    html += `<div class="info-card" onclick="toggleCard(this)">
      <div class="info-card-hdr">
        <div class="info-card-hdr-left">
          <div class="info-title">${t.title_th}</div>
          <div class="info-en">${t.title_en}</div>
        </div>
        <div class="info-chevron">▼</div>
      </div>
      <div class="info-body">${body}</div>
    </div>`;
  });

  html += `<div class="section-label" style="margin-top:1.5rem">📸 Vision Study: สัญลักษณ์ vs ของจริง</div>`;
  html += `<p style="font-size:.8rem;color:var(--text2);margin-bottom:.75rem;line-height:1.6">เมื่อเห็นสัญลักษณ์ใน P&ID แล้ว ของจริงหน้าตาเป็นยังไง? และต้องระวังอะไรบ้าง? มาดูกันค่ะ!</p>`;
  
  // Vision Study Cards
  html += `
  <div class="vision-study-card">
    <div class="vs-title">1. Heat Exchanger (เครื่องแลกเปลี่ยนความร้อน)</div>
    <div class="vs-images">
      <div class="vs-img-box">
        <div class="vs-img-label">ในแบบ P&ID</div>
        <div style="font-size:3rem; padding: 1rem; text-align: center; color: var(--teal);">⬢</div>
        <div style="font-size:0.7rem;text-align:center;color:var(--text3)">สัญลักษณ์วงกลมมีเส้นหยักผ่าน</div>
      </div>
      <div class="vs-img-box">
        <div class="vs-img-label">หน้างานจริง</div>
        <img src="assets/real_heatexchanger.jpg" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-top:0.5rem;" alt="Real Heat Exchanger"/>
      </div>
    </div>
    <div class="vs-details">
      <div class="vs-detail-item"><strong>รูปร่าง:</strong> เป็นทรงกระบอกแนวนอนยาวๆ มีฝาเปิดที่หัวท้าย (Shell and Tube) หรือบางทีตั้งเป็นแผง (Plate)</div>
      <div class="vs-detail-item"><strong>ข้อควรระวัง:</strong> อุณหภูมิสูงมาก! ห้ามสัมผัสโดยตรง ท่อฝั่งใน (Tube) มักจะตันง่าย (Fouling) พี่ๆ มักจะให้คำนวณค่า U-value เพื่อดูว่าถึงเวลาต้องล้างหรือยัง</div>
    </div>
  </div>

  <div class="vision-study-card" style="margin-top:1rem">
    <div class="vs-title">2. Vessel / Reactor (ถังแยก หรือ เครื่องปฏิกรณ์)</div>
    <div class="vs-images">
      <div class="vs-img-box">
        <div class="vs-img-label">ในแบบ P&ID</div>
        <div style="font-size:3rem; padding: 1rem; text-align: center; color: var(--warm);">⚗️</div>
        <div style="font-size:0.7rem;text-align:center;color:var(--text3)">สัญลักษณ์รูปแคปซูล หรือทรงกระบอกตั้ง</div>
      </div>
      <div class="vs-img-box">
        <div class="vs-img-label">หน้างานจริง</div>
        <img src="assets/real_reactor.jpg" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-top:0.5rem;" alt="Real Reactor"/>
      </div>
    </div>
    <div class="vs-details">
      <div class="vs-detail-item"><strong>รูปร่าง:</strong> ถังเหล็กขนาดใหญ่มาก บางอันสูงเป็นตึกหลายชั้น (Column) มักหุ้มฉนวนสีเงินๆ รอบตัว</div>
      <div class="vs-detail-item" style="color:var(--red)"><strong>ข้อควรระวัง:</strong> แรงดัน (Pressure) ภายในสูงมาก! สังเกตวาล์วระบายแรงดัน (Safety Relief Valve) ด้านบน หากมีเสียงฟู่หรือสั่นผิดปกติ ให้รีบถอยห่างและแจ้งหน้างานทันที</div>
    </div>
  </div>

  <div class="vision-study-card" style="margin-top:1rem">
    <div class="vs-title">3. Pipes & Valves (ท่อและวาล์วต่างๆ)</div>
    <div class="vs-images">
      <div class="vs-img-box">
        <div class="vs-img-label">ในแบบ P&ID</div>
        <div style="font-size:3rem; padding: 1rem; text-align: center; color: var(--purple);">⧖</div>
        <div style="font-size:0.7rem;text-align:center;color:var(--text3)">เส้นตรง และ สัญลักษณ์โบว์ทับเส้นท่อ</div>
      </div>
      <div class="vs-img-box">
        <div class="vs-img-label">หน้างานจริง</div>
        <img src="assets/real_pipes.jpg" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-top:0.5rem;" alt="Real Pipes"/>
      </div>
    </div>
    <div class="vs-details">
      <div class="vs-detail-item"><strong>หน้างาน:</strong> ท่อเป็นร้อยๆ เส้นพันกัน! (Pipe Rack) วาล์วมีทั้งแบบหมุนมือ (Manual) และมีกล่องสีๆ ควบคุม (Control Valve)</div>
      <div class="vs-detail-item"><strong>เทคนิคการดู:</strong> สังเกต <strong style="color:var(--teal)">ลูกศรบอกทิศทางการไหล</strong> และรหัสสีบนท่อ (เช่น สีเหลือง=ก๊าซ, สีเขียว=น้ำ) เวลาไล่ไลน์ท่อ ให้เดินตามลูกศรทีละเส้นค่ะ</div>
    </div>
  </div>
  `;

  html += '</div>';
  cont.innerHTML = html;
  
  // Award XP for reading
  awardXP(40);
}

// ─── HELPERS ──────────────────────────────────────────────────
function toggleCard(el) { el.classList.toggle('open'); }
function toggleThreat(el) { el.classList.toggle('open'); }
function accordion(titleTh, titleEn, bodyHTML, open=false) {
  return `<div class="info-card${open?' open':''}" onclick="toggleCard(this)">
    <div class="info-card-hdr"><div class="info-card-hdr-left">
      <div class="info-title">${titleTh}</div><div class="info-en">${titleEn}</div>
    </div><div class="info-chevron">▼</div></div>
    <div class="info-body"><div class="info-body-inner">${bodyHTML}</div></div>
  </div>`;
}
function loadingHTML() { return '<p style="text-align:center;color:var(--text3);padding:3rem;font-family:\'Outfit\',sans-serif">กำลังโหลด...</p>'; }
function errHTML() { return '<p style="color:var(--red);padding:1rem;font-size:.85rem">โหลดข้อมูลไม่ได้ กรุณาตรวจสอบว่า server รันอยู่นะคะ</p>'; }

// ─── CALENDAR HELPERS ─────────────────────────────────────────
function dateStr(d) {
  const y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), dd = String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${dd}`;
}
function isWeekend(d) { return d.getDay()===0 || d.getDay()===6; }
function isHoliday(ds) { return !!HOLIDAYS_2026[ds]; }
function isMilestone(ds) { return !!MILESTONES[ds]; }
function isWorkday(d) {
  const ds = dateStr(d);
  return !isWeekend(d) && !isHoliday(ds);
}
function todayStr() { return dateStr(new Date()); }

function getAllWorkdays() {
  const days = [];
  const cur = new Date(INTERN_START);
  while (cur <= INTERN_END) {
    if (isWorkday(cur)) days.push(dateStr(cur));
    cur.setDate(cur.getDate() + 1);
  }
  return days;
}

function calcWorkdaysLeft() {
  const today = new Date(); today.setHours(0,0,0,0);
  const all = getAllWorkdays();
  return all.filter(ds => new Date(ds) >= today).length;
}

function calcProgress() {
  const all = getAllWorkdays();
  const ticked = Object.keys(S.calendarTicks || {}).filter(d => all.includes(d)).length;
  return { ticked, total: all.length, pct: all.length > 0 ? Math.round(ticked / all.length * 100) : 0 };
}

// ─── COUNTDOWN WIDGET (HOME) ──────────────────────────────────
function renderCountdownWidget() {
  const widget = qs('countdown-widget');
  if (!widget) return;
  
  const left = calcWorkdaysLeft();
  const prog = calcProgress();
  const today = todayStr();
  const isTodayTicked = (S.calendarTicks || {})[today];
  const todayDate = new Date();
  const dayNames = ['อาทิตย์','จันทร์','อังคาร','พุธ','พฤหัสบดี','ศุกร์','เสาร์'];
  const monthNames = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  const todayLabel = `วัน${dayNames[todayDate.getDay()]}ที่ ${todayDate.getDate()} ${monthNames[todayDate.getMonth()]}`;
  
  // SVG ring
  const r = 30, c = Math.PI * 2 * r;
  const offset = c - (prog.pct / 100) * c;
  
  // Streak
  const streak = S.calStreak || 0;
  
  const tickBtnClass = isTodayTicked ? 'cw-tick-btn ticked' : 'cw-tick-btn';
  const tickBtnText = isTodayTicked ? '✓ เสร็จแล้ววันนี้! 💕' : '✓ เสร็จวันนี้แล้ว!';
  const isWorkdayToday = isWorkday(todayDate);
  
  widget.innerHTML = `
    <div class="cw-top">
      <div class="cw-ring-wrap">
        <svg class="cw-ring-svg" viewBox="0 0 72 72">
          <circle class="cw-ring-bg" cx="36" cy="36" r="${r}"></circle>
          <circle class="cw-ring-fg" cx="36" cy="36" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${offset}"></circle>
        </svg>
        <div class="cw-ring-pct">${prog.pct}%</div>
      </div>
      <div class="cw-info">
        <div class="cw-days-left">${left}</div>
        <div class="cw-days-label">วันทำงานที่เหลือ</div>
        ${streak > 0 ? `<div class="cw-streak">🔥 ${streak} วันต่อเนื่อง!</div>` : ''}
      </div>
      <img src="assets/mascot_penguin.png" class="cw-mascot" alt=""/>
    </div>
    <div class="cw-bottom">
      <span class="cw-today-label">${todayLabel}</span>
      ${isWorkdayToday ? `<button class="${tickBtnClass}" onclick="event.stopPropagation();tickToday()">${tickBtnText}</button>` : '<span class="cw-today-label" style="color:var(--pink)">🎉 วันนี้หยุดค่ะ!</span>'}
    </div>
  `;
}

// ─── CALENDAR SCREEN ──────────────────────────────────────────
function loadCalendar() {
  const cont = qs('content-calendar');
  const prog = calcProgress();
  const left = calcWorkdaysLeft();
  const streak = S.calStreak || 0;
  
  let html = '<div class="content-wrap">';
  
  // Stats bar
  html += `<div class="cal-stats">
    <div class="cal-stat"><div class="cal-stat-val">${prog.ticked}</div><div class="cal-stat-label">วันที่ผ่านแล้ว</div></div>
    <div class="cal-stat"><div class="cal-stat-val">${left}</div><div class="cal-stat-label">วันที่เหลือ</div></div>
    <div class="cal-stat"><div class="cal-stat-val">${prog.pct}%</div><div class="cal-stat-label">ความคืบหน้า</div></div>
    <div class="cal-stat"><div class="cal-stat-val" style="color:var(--warm)">${streak}🔥</div><div class="cal-stat-label">Streak</div></div>
  </div>`;
  
  // Render June
  html += renderMonth(2026, 5, 'มิถุนายน 2026', 'June 2026');
  // Render July
  html += renderMonth(2026, 6, 'กรกฎาคม 2026', 'July 2026');
  
  // Legend
  html += `<div class="cal-legend">
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:linear-gradient(135deg,var(--pink),var(--pink2))"></div>✓ เสร็จแล้ว</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:var(--pink-bg);border:1px solid var(--pink)"></div>วันนี้</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:rgba(253,203,110,.2)"></div>วันหยุด</div>
    <div class="cal-legend-item"><div class="cal-legend-dot" style="background:rgba(255,255,255,.06);border:1px solid var(--border)"></div>วันทำงาน</div>
  </div>`;
  
  // Holiday info
  const holidayEntries = Object.entries(HOLIDAYS_2026);
  if (holidayEntries.length) {
    html += `<div class="cal-holiday-info">
      <div class="cal-holiday-title">🏖️ วันหยุดในช่วงฝึกงาน</div>
      <div class="cal-holiday-list">`;
    holidayEntries.forEach(([ds, name]) => {
      const d = new Date(ds);
      html += `<div class="cal-holiday-item">📌 ${d.getDate()}/${d.getMonth()+1} — ${name}</div>`;
    });
    html += `</div></div>`;
  }
  
  html += '</div>';
  cont.innerHTML = html;
}

function renderMonth(year, month, titleTh, titleEn) {
  const firstDay = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = todayStr();
  
  let html = `<div class="cal-month-wrap">`;
  html += `<div class="cal-month-title">📅 ${titleTh} <span class="cal-month-sub">${titleEn}</span></div>`;
  
  // Weekday headers
  html += `<div class="cal-weekday-row">`;
  ['อา','จ','อ','พ','พฤ','ศ','ส'].forEach(d => {
    html += `<div class="cal-weekday">${d}</div>`;
  });
  html += `</div>`;
  
  html += `<div class="cal-grid">`;
  
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    html += `<div class="cal-day empty"></div>`;
  }
  
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d);
    const ds = dateStr(date);
    const isTicked = (S.calendarTicks || {})[ds];
    const isToday = ds === today;
    const isWknd = isWeekend(date);
    const isHol = isHoliday(ds);
    const isMile = isMilestone(ds);
    const isPast = date < new Date(new Date().setHours(0,0,0,0));
    const isWork = !isWknd && !isHol;
    
    let cls = 'cal-day';
    let title = '';
    let onclick = '';
    
    if (isTicked) {
      cls += ' ticked';
    } else if (isToday && isWork) {
      cls += ' today';
      onclick = `onclick="tickDay('${ds}',this)"`;
    } else if (isWknd) {
      cls += ' weekend';
    } else if (isHol) {
      cls += ' holiday';
      title = `title="${HOLIDAYS_2026[ds]}"`;
    } else if (isPast) {
      cls += ' past';
    } else if (isWork) {
      cls += ' workday';
    }
    
    if (isMile) {
      cls += ' milestone';
      if (!title) title = `title="${MILESTONES[ds].label_th}"`;
    }
    
    html += `<div class="${cls}" ${title} ${onclick}>
      <span class="cal-day-num">${d}</span>
      <span class="cal-day-dot"></span>
      ${isTicked ? '<span class="cal-check">✓</span>' : ''}
    </div>`;
  }
  
  html += `</div></div>`;
  return html;
}

// ─── TICK DAY ─────────────────────────────────────────────────
function tickToday() {
  const today = todayStr();
  if ((S.calendarTicks || {})[today]) return;
  // Find the widget button to pass for confetti origin
  const btn = document.querySelector('.cw-tick-btn');
  tickDay(today, btn);
}

function tickDay(ds, el) {
  if (!S.calendarTicks) S.calendarTicks = {};
  if (S.calendarTicks[ds]) return;
  
  // Mark ticked
  S.calendarTicks[ds] = true;
  
  // Update streak
  const lastTick = S.lastTickDate;
  if (lastTick) {
    const last = new Date(lastTick);
    const current = new Date(ds);
    // Find previous workday
    const prev = new Date(current);
    prev.setDate(prev.getDate() - 1);
    while (!isWorkday(prev) && prev >= INTERN_START) {
      prev.setDate(prev.getDate() - 1);
    }
    if (dateStr(prev) === lastTick) {
      S.calStreak = (S.calStreak || 0) + 1;
    } else {
      S.calStreak = 1;
    }
  } else {
    S.calStreak = 1;
  }
  S.lastTickDate = ds;
  save();
  
  // Award XP (base + random bonus)
  const baseXP = 15;
  const bonusXP = 5 + Math.floor(Math.random() * 21); // 5-25
  awardXP(baseXP + bonusXP);
  
  // Confetti!
  if (el) triggerConfetti(el);
  
  // Re-render
  renderCountdownWidget();
  if (qs('content-calendar') && qs('content-calendar').innerHTML) loadCalendar();
  
  // Check milestone
  if (MILESTONES[ds]) {
    setTimeout(() => showMilestoneCelebration(ds), 600);
  }
  
  checkBadges();
}

// ─── CONFETTI ─────────────────────────────────────────────────
function triggerConfetti(el) {
  const rect = el ? el.getBoundingClientRect() : { left: window.innerWidth/2, top: window.innerHeight/2, width: 0, height: 0 };
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  
  const container = document.createElement('div');
  container.className = 'confetti-container';
  document.body.appendChild(container);
  
  const colors = ['#ff6b9d','#ff85b3','#fdcb6e','#48dbfb','#a29bfe','#1dd1a1','#ff9f43','#fff'];
  
  for (let i = 0; i < 30; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti-piece';
    const angle = (Math.random() * Math.PI * 2);
    const dist = 80 + Math.random() * 160;
    piece.style.cssText = `
      left:${cx}px;top:${cy}px;
      background:${colors[Math.floor(Math.random()*colors.length)]};
      width:${4+Math.random()*6}px;height:${4+Math.random()*6}px;
      border-radius:${Math.random()>.5?'50%':'2px'};
      --cx:${Math.cos(angle)*dist}px;
      --cy:${Math.sin(angle)*dist - 60}px;
      --cr:${Math.random()*720-360}deg;
      animation-delay:${Math.random()*.15}s;
    `;
    container.appendChild(piece);
  }
  
  setTimeout(() => container.remove(), 2000);
}

// ─── MILESTONE CELEBRATION ────────────────────────────────────
function showMilestoneCelebration(ds) {
  const m = MILESTONES[ds];
  if (!m) return;
  
  const overlay = document.createElement('div');
  overlay.className = 'milestone-overlay';
  overlay.innerHTML = `
    <div class="milestone-card">
      <div class="milestone-icon">${m.icon}</div>
      <div class="milestone-title">${m.label_th}</div>
      <div class="milestone-msg">นุ่นนทำได้ดีมากเลยค่ะ! 💕<br>วันนี้คือวันสำคัญ — เราภูมิใจในตัวนุ่นนมากค่ะ!<br><br>
        <img src="assets/mascot_gwinn_excited.png" style="width:64px;height:64px;object-fit:contain" alt=""/>
      </div>
      <div class="milestone-badge">${m.icon} Badge Unlocked: ${m.label}</div>
      <button class="milestone-close" onclick="this.closest('.milestone-overlay').remove()">ปิด 💕</button>
    </div>
  `;
  document.body.appendChild(overlay);
  
  // Extra confetti burst for milestones
  setTimeout(() => triggerConfetti(overlay.querySelector('.milestone-card')), 300);
  setTimeout(() => triggerConfetti(overlay.querySelector('.milestone-card')), 600);
}

// ─── INIT ─────────────────────────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  initParticles();
  load();
  updateNav && updateNav();
});
