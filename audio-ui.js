// audio-ui.js — Fixed for exact index.html variables (sfxOn, voiceOn, cLang)
(function () {
  const SFX_KEY = 'ck_sfx_on';
  window.sfxOn = localStorage.getItem(SFX_KEY) !== '0';

  // Keep local voiceOn in sync with OFF default on load
  try {
    if (typeof voiceOn !== 'undefined') voiceOn = false;
  } catch (e) {}
  window.voiceOn = false;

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
    const isVoice = (typeof voiceOn !== 'undefined') ? voiceOn : window.voiceOn;
    const curLang = (typeof cLang !== 'undefined') ? cLang : 'en';
    if (sb) {
      sb.textContent = window.sfxOn ? '🔊
        
