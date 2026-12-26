// audio-ui.js — Separate SFX (default ON) & Voice Commentary (default OFF + EN/HI popup)
(function () {
  const SFX_KEY = 'ck_sfx_on';
  // Default ON for SFX, OFF for Voice Commentary
  window.sfxOn = localStorage.getItem(SFX_KEY) !== '0';
  window.voiceOn = false;

  // CSS for clean scorecard audio bar + language popup
  const st = document.createElement('style');
  st.textContent = `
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
      backdrop-filter: blur(4px);
    }
    .ck-abtn.on {
      background: rgba(16,185,129,0.9);
      border-color: #a7f3d0;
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
    .ck-lcard h3 {
      margin: 0 0 12px;
      font-size: 1rem;
      font-weight: 800;
    }
    .ck-lbtns {
      display: flex;
      gap: 10px;
    }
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
    .ck-lbtns button.hi {
      background: var(--acc, #00a896);
    }
  `;
  document.head.appendChild(st);

  function updateUI() {
    const sb = document.getElementById('ckSfxBtn');
    const cb = document.getElementById('ckCommBtn');
    if (sb) {
      sb.textContent = window.sfxOn ? '🔊 SFX: ON' : '🔇 SFX: OFF';
      sb.classList.toggle('on', window.sfxOn);
    }
    if (cb) {
      const lng = (typeof lang !== 'undefined' && lang === 'hi') ? 'HI' : 'EN';
      cb.textContent = window.voiceOn ? `🎙️ Commentary: ON (${lng})` : '🎙️ Commentary: OFF';
      cb.classList.toggle('on', window.voiceOn);
    }
  }

  window.toggleSFX = function () {
    window.sfxOn = !window.sfxOn;
    localStorage.setItem(SFX_KEY, window.sfxOn ? '1' : '0');
    updateUI();
  };

  window.onCommBtnClick = function () {
    if (window.voiceOn) {
      // Turn OFF directly
      window.voiceOn = false;
      localStorage.setItem('gpl_voice', '0');
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      updateUI();
    } else {
      // Open Language Popup
      const m = document.getElementById('ckLangModal');
      if (m) m.classList.add('show');
    }
  };

  window.pickCommLang = function (l) {
    const m = document.getElementById('ckLangModal');
    if (m) m.classList.remove('show');
    if (typeof setLang === 'function') setLang(l);
    window.voiceOn = true;
    localStorage.setItem('gpl_voice', '1');
    updateUI();
    if (typeof speak === 'function') {
      speak(l === 'hi' ? 'Hindi commentary chalu ho gayi hai' : 'English commentary is now on');
    }
  };

  // Override playSFX / sfx wrapper if present so SFX works independently of voiceOn
  const _origVoiceCheck = window.speak;
  if (typeof _origVoiceCheck === 'function') {
    window.speak = function () {
      if (!window.voiceOn) return;
      return _origVoiceCheck.apply(this, arguments);
    };
  }

  window.addEventListener('DOMContentLoaded', () => {
    // 1. Hide old header Voice & EN/HI buttons
    ['voiceBtn', 'langEN', 'langHI'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = 'none';
    });

    // 2. Insert new audio bar inside the Scorecard card
    const hero = document.querySelector('.hero') || document.getElementById('heroCard') || document.getElementById('rRun')?.closest('div');
    if (hero) {
      const bar = document.createElement('div');
      bar.className = 'ck-audio-bar';
      bar.innerHTML = `
        <button type="button" id="ckSfxBtn" class="ck-abtn" onclick="toggleSFX()"></button>
        <button type="button" id="ckCommBtn" class="ck-abtn" onclick="onCommBtnClick()"></button>
      `;
      hero.appendChild(bar);
    }

    // 3. Create Language Selection Popup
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

    updateUI();
  });
})();
