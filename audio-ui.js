// audio-ui.js — Audio Controls + Real-Time Clock + Locked Start Time + Safe Auto-Backup
(function () {
  const SFX_KEY = 'ck_sfx_on';
  const BAK_KEY = 'ck_safe_backup';
  window.sfxOn = localStorage.getItem(SFX_KEY) !== '0';

  try { if (typeof voiceOn !== 'undefined') voiceOn = false; } catch (e) {}
  window.voiceOn = false;

  const st = document.createElement('style');
  st.textContent = `
    #voiceBtn, #langEN, #langHI { display: none !important; }
    .ck-clock-pill {
      display: inline-block;
      margin-top: 8px;
      padding: 4px 10px;
      border-radius: 999px;
      background: rgba(15,23,42,0.45);
      border: 1px solid rgba(255,255,255,0.28);
      color: #e2e8f0;
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.3px;
    }
    .ck-audio-bar {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 10px;
    }
    .ck-abtn {
      border: 1px solid rgba(255,255,255,0.35);
      background: rgba(15,23,42,0.45);
      color: #fff;
      font-size: 0.78rem;
      font-weight: 800;
      padding: 6px 12px;
      border-radius: 999px;
      cursor: pointer;
    }
    .ck-abtn.on {
      background: rgba(16,185,129,0.92);
      border-color: #a7f3d0;
    }
    .ck-abtn.restore {
      background: rgba(245,158,11,0.95);
      border-color: #fde68a;
      color: #0f172a;
    }
    #ckLangModal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      background: rgba(15,23,42,0.65);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #ckLangModal.show { display: flex; }
    .ck-lcard {
      background: #fff;
      color: #0f172a;
      border-radius: 16px;
      padding: 18px 20px;
      width: 100%;
      max-width: 300px;
      text-align: center;
      box-shadow: 0 20px 50px rgba(0,0,0,0.35);
    }
    .ck-lcard h3 { margin: 0 0 12px; font-size: 1rem; font-weight: 800; }
    .ck-lbtns { display: flex; gap: 10px; }
    .ck-lbtns button {
      flex: 1;
      border: none;
      border-radius: 10px;
      padding: 10px;
      font-size: 0.9rem;
      font-weight: 800;
      cursor: pointer;
      color: #fff;
      background: var(--pri, #0f4c75);
    }
    .ck-lbtns button.hi { background: var(--acc, #00a896); }
  `;
  document.head.appendChild(st);

  function fmtDateTime(d) {
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const mons = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    let h = d.getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    const min = String(d.getMinutes()).padStart(2, '0');
    const sec = String(d.getSeconds()).padStart(2, '0');
    return `${days[d.getDay()]}, ${d.getDate()} ${mons[d.getMonth()]} ${d.getFullYear()} • ${h}:${min}:${sec} ${ampm}`;
  }

  function updateClock() {
    const el = document.getElementById('ckLiveClock');
    if (el) el.textContent = '🕒 ' + fmtDateTime(new Date());
  }

  function lockStartTimeIfNeeded() {
    try {
      if (typeof S !== 'undefined' && S && S.state) {
        if (!S.state.startedAt && (S.balls > 0 || (S.history && S.history.length > 0))) {
          S.state.startedAt = fmtDateTime(new Date());
        }
      }
    } catch (e) {}
  }

  function autoBackup() {
    try {
      if (typeof S !== 'undefined' && S && S.state) {
        const hasData = (S.runs > 0 || S.wickets > 0 || S.balls > 0 || (S.history && S.history.length > 0));
        if (hasData) {
          localStorage.setItem(BAK_KEY, JSON.stringify({
            savedAt: fmtDateTime(new Date()),
            data: S
          }));
        }
      }
    } catch (e) {}
    updateRestoreBtn();
  }

  function updateRestoreBtn() {
    const rb = document.getElementById('ckRestoreBtn');
    if (!rb) return;
    try {
      const raw = localStorage.getItem(BAK_KEY);
      if (!raw) {
        rb.style.display = 'none';
        return;
      }
      const b = JSON.parse(raw);
      const curHasData = (typeof S !== 'undefined' && S && (S.runs > 0 || S.wickets > 0 || S.balls > 0 || (S.history && S.history.length > 0)));
      if (b && b.data && !curHasData) {
        rb.style.display = 'inline-block';
        rb.textContent = `♻️ Restore Match (${b.data.runs}/${b.data.wickets})`;
      } else {
        rb.style.display = 'none';
      }
    } catch (e) {
      rb.style.display = 'none';
    }
  }

  window.restoreSafeBackup = function () {
    try {
      const raw = localStorage.getItem(BAK_KEY);
      if (!raw) return alert('Koi saved backup nahi mila!');
      const b = JSON.parse(raw);
      if (!b || !b.data) return alert('Backup data kharab ho gaya hai.');
      if (!confirm(`Last unsaved match (${b.data.runs}/${b.data.wickets}, saved ${b.savedAt}) wapas laana hai?`)) return;
      S = b.data;
      localStorage.setItem('gpl_live_s', JSON.stringify(S));
      if (typeof draw === 'function') draw();
      if (typeof push === 'function') push();
      updateRestoreBtn();
      alert('Match wapas aa gaya! Ab Save to History daba dena.');
    } catch (e) {
      alert('Restore karne mein error aaya.');
    }
  };

  function hookHistoryModal() {
    if (typeof window.openHist !== 'function' || window.openHist._ckWrapped) return;
    const orig = window.openHist;
    const wrapped = function (idx) {
      orig.apply(this, arguments);
      try {
        const sub = document.getElementById('hmSub');
        const r = (typeof H !== 'undefined') ? H[idx] : null;
        if (sub && r) {
          const started = (r.details && r.details.startedAt)
            ? r.details.startedAt
            : (r.created_at ? fmtDateTime(new Date(r.created_at)) : '');
          if (started && !sub.textContent.includes('Started:')) {
            sub.textContent += (sub.textContent ? ' • ' : '') + '🕒 Started: ' + started;
          }
        }
      } catch (e) {}
    };
    wrapped._ckWrapped = true;
    window.openHist = wrapped;
  }

  function updateUI() {
    const sb = document.getElementById('ckSfxBtn');
    const cb = document.getElementById('ckCommBtn');
    const isVoice = (typeof voiceOn !== 'undefined') ? voiceOn : window.voiceOn;
    const curLang = (typeof cLang !== 'undefined') ? cLang : 'en';
    if (sb) {
      sb.textContent = window.sfxOn ? '🔊 SFX: ON' : '🔇 SFX: OFF';
      sb.classList.toggle('on', window.sfxOn);
    }
    if (cb) {
      cb.textContent = isVoice
        ? `🎙️ Commentary: ON (${curLang === 'hi' ? 'HI' : 'EN'})`
        : '🎙️ Commentary: OFF';
      cb.classList.toggle('on', isVoice);
    }
    updateRestoreBtn();
  }

  window.toggleSFX = function () {
    window.sfxOn = !window.sfxOn;
    localStorage.setItem(SFX_KEY, window.sfxOn ? '1' : '0');
    if (window.sfxOn && typeof playSFX === 'function') playSFX('4');
    updateUI();
  };

  window.onCommBtnClick = function () {
    const isVoice = (typeof voiceOn !== 'undefined') ? voiceOn : window.voiceOn;
    if (isVoice) {
      try { if (typeof voiceOn !== 'undefined') voiceOn = false; } catch (e) {}
      window.voiceOn = false;
      localStorage.setItem('gpl_voice', '0');
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      updateUI();
    } else {
      const m = document.getElementById('ckLangModal');
      if (m) m.classList.add('show');
    }
  };

  window.pickCommLang = function (l) {
    const m = document.getElementById('ckLangModal');
    if (m) m.classList.remove('show');
    if (typeof setLang === 'function') setLang(l);
    try { if (typeof voiceOn !== 'undefined') voiceOn = true; } catch (e) {}
    window.voiceOn = true;
    localStorage.setItem('gpl_voice', '1');
    updateUI();
    if (typeof speak === 'function') {
      speak(l === 'hi' ? 'Hindi commentary chalu ho gayi hai' : 'English commentary is now on');
    }
  };

  function mount() {
    const hero = document.querySelector('.hero') || document.getElementById('heroCard') || document.getElementById('rRun')?.closest('div');
    if (hero) {
      if (!document.getElementById('ckLiveClock')) {
        const clk = document.createElement('div');
        clk.id = 'ckLiveClock';
        clk.className = 'ck-clock-pill';
        hero.appendChild(clk);
      }
      if (!document.getElementById('ckSfxBtn')) {
        const bar = document.createElement('div');
        bar.className = 'ck-audio-bar';
        bar.innerHTML = `
          <button type="button" id="ckSfxBtn" class="ck-abtn" onclick="toggleSFX()"></button>
          <button type="button" id="ckCommBtn" class="ck-abtn" onclick="onCommBtnClick()"></button>
          <button type="button" id="ckRestoreBtn" class="ck-abtn restore" style="display:none" onclick="restoreSafeBackup()"></button>
        `;
        hero.appendChild(bar);
      }
    }

    if (!document.getElementById('ckLangModal')) {
      const modal = document.createElement('div');
      modal.id = 'ckLangModal';
      modal.innerHTML = `
        <div class="ck-lcard">
          <h3>Choose Commentary Language</h3>
          <div class="ck-lbtns">
            <button type="button" onclick="pickCommLang('en')">English</button>
            <button type="button" class="hi" onclick="pickCommLang('hi')">हिंदी (Hindi)</button>
          </div>
        </div>
      `;
      modal.addEventListener('click', e => {
        if (e.target === modal) modal.classList.remove('show');
      });
      document.body.appendChild(modal);
    }

    updateUI();
    updateClock();
    lockStartTimeIfNeeded();
    hookHistoryModal();

    if (!window._ckClockTimer) {
      window._ckClockTimer = setInterval(() => {
        updateClock();
        lockStartTimeIfNeeded();
        autoBackup();
      }, 1000);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
