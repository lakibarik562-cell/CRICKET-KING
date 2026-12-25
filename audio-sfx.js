// audio-sfx.js — Auto SFX + 11-Language Voice Commentary inside Main Scorecard
(function () {
  const SFX_KEY = 'cricket_sfx_on';
  const COMM_KEY = 'cricket_comm_on';
  const LANG_KEY = 'cricket_comm_lang';

  const LANGS = [
    { code: 'en-IN', label: 'English', short: 'EN' },
    { code: 'hi-IN', label: 'हिन्दी (Hindi)', short: 'HI' },
    { code: 'zh-CN', label: '中文 (Chinese)', short: 'ZH' },
    { code: 'ja-JP', label: '日本語 (Japanese)', short: 'JA' },
    { code: 'ta-IN', label: 'தமிழ் (Tamil)', short: 'TA' },
    { code: 'te-IN', label: 'తెలుగు (Telugu)', short: 'TE' },
    { code: 'or-IN', label: 'ଓଡ଼ିଆ (Odia)', short: 'OR' },
    { code: 'bn-IN', label: 'বাংলা (Bengali)', short: 'BN' },
    { code: 'gu-IN', label: 'ગુજરાતી (Gujarati)', short: 'GU' },
    { code: 'mr-IN', label: 'मराठी (Marathi)', short: 'MR' },
    { code: 'pa-IN', label: 'ਪੰਜਾਬੀ (Punjabi)', short: 'PA' }
  ];

  let sfxOn = localStorage.getItem(SFX_KEY) !== '0'; // Auto ON by default
  let commOn = localStorage.getItem(COMM_KEY) === '1'; // OFF by default
  let commLang = localStorage.getItem(LANG_KEY) || 'en-IN';
  let audioCtx = null;

  function unlockAudio() {
    if (!audioCtx && (window.AudioContext || window.webkitAudioContext)) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  }
  window.addEventListener('pointerdown', unlockAudio, { once: true });

  // Inject clean CSS for buttons + 11-language modal & hide old header buttons
  const css = `
    #voiceBtn, #langEN, #langHI, .lang-toggle { display: none !important; }
    .sc-audio-bar {
      display: flex;
      gap: 6px;
      align-items: center;
      margin-bottom: 8px;
      flex-wrap: wrap;
    }
    .sc-abtn {
      font-size: 0.7rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.35);
      background: rgba(15,23,42,0.38);
      color: #f8fafc;
      cursor: pointer;
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
    }
    .sc-abtn.on {
      background: rgba(16,185,129,0.9);
      border-color: #a7f3d0;
      color: #fff;
    }
    #commLangModal {
      position: fixed;
      inset: 0;
      z-index: 10000;
      background: rgba(15,23,42,0.65);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    #commLangModal.open { display: flex; }
    .clm-box {
      background: #fff;
      color: #0f172a;
      border-radius: 14px;
      padding: 14px;
      width: 100%;
      max-width: 340px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.35);
    }
    .clm-title { font-weight: 900; font-size: 0.92rem; margin-bottom: 10px; text-align: center; }
    .clm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .clm-btn {
      padding: 8px 10px;
      border-radius: 8px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      font-weight: 700;
      font-size: 0.78rem;
      cursor: pointer;
    }
    .clm-btn.active { background: #0f4c75; color: #fff; border-color: #0f4c75; }
    .clm-cancel {
      margin-top: 10px;
      width: 100%;
      padding: 7px;
      border-radius: 8px;
      border: none;
      background: #e2e8f0;
      color: #334155;
      font-weight: 800;
      font-size: 0.76rem;
      cursor: pointer;
    }
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // Clean synthesized SFX (no heavy MP3s)
  function tone(freq, dur, type = 'sine', vol = 0.12, delay = 0) {
    if (!sfxOn) return;
    unlockAudio();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + delay;
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(t0); o.stop(t0 + dur);
  }

  function playSFX(ev) {
    if (!sfxOn) return;
    if (ev === 'run') { tone(240, 0.08, 'triangle', 0.1); }
    else if (ev === 'four') {
      tone(523, 0.14, 'triangle', 0.14, 0);
      tone(659, 0.16, 'triangle', 0.14, 0.09);
      tone(784, 0.28, 'sine', 0.16, 0.18);
    } else if (ev === 'six') {
      tone(392, 0.14, 'sawtooth', 0.09, 0);
      tone(523, 0.16, 'triangle', 0.14, 0.09);
      tone(659, 0.18, 'triangle', 0.14, 0.18);
      tone(1046, 0.36, 'sine', 0.16, 0.28);
    } else if (ev === 'wicket') {
      tone(300, 0.18, 'sawtooth', 0.14, 0);
      tone(220, 0.22, 'sawtooth', 0.13, 0.14);
      tone(140, 0.34, 'triangle', 0.14, 0.28);
    } else if (ev === 'over') {
      tone(660, 0.12, 'sine', 0.1, 0);
      tone(880, 0.2, 'sine', 0.11, 0.11);
    }
  }

  // Speech engine with safe device-voice check
  function speakText(text) {
    if (!commOn || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const voices = window.speechSynthesis.getVoices() || [];
      const prefix = commLang.split('-')[0];
      const match = voices.find(v => v.lang === commLang) || voices.find(v => v.lang && v.lang.startsWith(prefix));
      if (!match && prefix !== 'en' && prefix !== 'hi') return; // silently skip if voice missing on phone
      if (match) u.voice = match;
      u.lang = match ? match.lang : commLang;
      u.rate = 0.98;
      window.speechSynthesis.speak(u);
    } catch {}
  }

  function updateBtns() {
    const sBtn = document.getElementById('scSfxBtn');
    const cBtn = document.getElementById('scCommBtn');
    if (sBtn) {
      sBtn.textContent = sfxOn ? '🔊 SFX ON' : '🔇 SFX OFF';
      sBtn.classList.toggle('on', sfxOn);
    }
    if (cBtn) {
      const lObj = LANGS.find(l => l.code === commLang) || LANGS[0];
      cBtn.textContent = commOn ? `🎙️ ${lObj.short} ON` : '🎙️ Comm OFF';
      cBtn.classList.toggle('on', commOn);
    }
  }

  function buildUI() {
    const hero = document.getElementById('heroCard') || document.querySelector('.hero');
    if (hero && !document.getElementById('scAudioBar')) {
      const bar = document.createElement('div');
      bar.id = 'scAudioBar';
      bar.className = 'sc-audio-bar';
      bar.innerHTML = `
        <button type="button" id="scSfxBtn" class="sc-abtn"></button>
        <button type="button" id="scCommBtn" class="sc-abtn"></button>
      `;
      hero.insertBefore(bar, hero.firstChild);

      document.getElementById('scSfxBtn').onclick = () => {
        sfxOn = !sfxOn;
        localStorage.setItem(SFX_KEY, sfxOn ? '1' : '0');
        if (sfxOn) playSFX('run');
        updateBtns();
      };
      document.getElementById('scCommBtn').onclick = () => {
        if (commOn) {
          commOn = false;
          localStorage.setItem(COMM_KEY, '0');
          if ('speechSynthesis' in window) window.speechSynthesis.cancel();
          updateBtns();
        } else {
          document.getElementById('commLangModal')?.classList.add('open');
        }
      };
    }

    if (!document.getElementById('commLangModal')) {
      const m = document.createElement('div');
      m.id = 'commLangModal';
      m.innerHTML = `
        <div class="clm-box">
          <div class="clm-title">🎙️ Choose Commentary Language</div>
          <div class="clm-grid">
            ${LANGS.map(l => `<button type="button" class="clm-btn ${l.code === commLang ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`).join('')}
          </div>
          <button type="button" class="clm-cancel" id="clmCancel">Cancel</button>
        </div>
      `;
      document.body.appendChild(m);
      m.querySelectorAll('.clm-btn').forEach(btn => {
        btn.onclick = () => {
          commLang = btn.dataset.lang;
          commOn = true;
          localStorage.setItem(LANG_KEY, commLang);
          localStorage.setItem(COMM_KEY, '1');
          m.querySelectorAll('.clm-btn').forEach(b => b.classList.toggle('active', b === btn));
          m.classList.remove('open');
          updateBtns();
          speakText(commLang.startsWith('hi') ? 'Commentary chalu ho gayi hai' : 'Commentary is now on');
        };
      });
      document.getElementById('clmCancel').onclick = () => m.classList.remove('open');
      m.onclick = e => { if (e.target === m) m.classList.remove('open'); };
    }
    updateBtns();
  }

  window.addEventListener('DOMContentLoaded', buildUI);

  // Hook into draw() to trigger SFX & Voice commentary automatically on live score changes
  let prev = null;
  const _origDraw = window.draw;
  if (typeof _origDraw === 'function') {
    window.draw = function () {
      _origDraw.apply(this, arguments);
      buildUI();
      const x = (typeof S !== 'undefined' && S.state) ? S.state : null;
      if (!x) return;

      const curRuns = Number(S.runs || 0);
      const curWkt = Number(S.wickets || 0);
      const curBalls = Number(S.balls || 0);
      if (!prev) {
        prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
        return;
      }
      if (x.innings !== prev.inn || (curRuns < prev.runs && curBalls <= prev.balls)) {
        prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
        return;
      }

      const dRuns = curRuns - prev.runs;
      const dWkt = curWkt - prev.wkt;
      const overDone = curBalls > prev.balls && curBalls % 6 === 0;
      const ovNum = Math.floor(curBalls / 6);

      if (dWkt > 0) {
        playSFX('wicket');
        speakText(commLang.startsWith('hi') ? `Wicket! Score ${curRuns} par ${curWkt}` : `Wicket! Score is ${curRuns} for ${curWkt}`);
      } else if (dRuns === 6) {
        playSFX('six');
        speakText(commLang.startsWith('hi') ? `Shandar chhakka! Score ${curRuns}` : `Huge six! Score moves to ${curRuns}`);
      } else if (dRuns === 4) {
        playSFX('four');
        speakText(commLang.startsWith('hi') ? `Zabardast chauka! Score ${curRuns}` : `Great four! Score is ${curRuns}`);
      } else if (dRuns > 0) {
        playSFX('run');
        if (overDone) {
          speakText(commLang.startsWith('hi') ? `${ovNum} over ke baad score ${curRuns} par ${curWkt}` : `${curRuns} for ${curWkt} in ${ovNum} over`);
        }
      } else if (overDone) {
        playSFX('over');
        speakText(commLang.startsWith('hi') ? `${ovNum} over samapt, score ${curRuns} par ${curWkt}` : `End of over ${ovNum}, ${curRuns} for ${curWkt}`);
      }

      prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
    };
  }
})();
