// audio-ui.js — Runs immediately (no DOMContentLoaded issue)
(function () {
  const SFX_KEY = 'ck_sfx_on';
  window.sfxOn = localStorage.getItem(SFX_KEY) !== '0';

  try { if (typeof voiceOn !== 'undefined') voiceOn = false; } catch (e) {}
  window.voiceOn = false;

  const st = document.createElement('style');
  st.textContent = `
    #voiceBtn, #langEN, #langHI { display: none !important; }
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
    if (hero && !document.getElementById('ckSfxBtn')) {
      const bar = document.createElement('div');
      bar.className = 'ck-audio-bar';
      bar.innerHTML = `
        <button type="button" id="ckSfxBtn" class="ck-abtn" onclick="toggleSFX()"></button>
        <button type="button" id="ckCommBtn" class="ck-abtn" onclick="onCommBtnClick()"></button>
      `;
      hero.appendChild(bar);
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
  }

  // Run right now, AND also on DOMContentLoaded if still loading
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();

