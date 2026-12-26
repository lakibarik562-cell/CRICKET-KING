// audio-fx.js — Separate Commentary (Default OFF + Lang Popup) & Clean SFX (Default ON) inside Scorecard
(function () {
  // 1. State (SFX Auto ON, Commentary Default OFF)
  let sfxOn = localStorage.getItem('gpl_sfx') !== '0'; // Default ON
  window.voiceOn = false; // Default OFF on page load
  if (typeof localStorage !== 'undefined') localStorage.setItem('gpl_voice', '0');

  // 2. Clean CSS for Scorecard Audio Bar & Language Popup
  const css = `
    .sc-audio-bar {
      display: flex;
      gap: 6px;
      align-items: center;
      justify-content: flex-end;
      flex-wrap: wrap;
      margin-bottom: 6px;
      position: relative;
      z-index: 30;
    }
    .sc-aud-btn {
      border: 1px solid rgba(255, 255, 255, 0.38);
      background: rgba(15, 23, 42, 0.42);
      color: #fff;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 4px 10px;
      border-radius: 999px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      backdrop-filter: blur(4px);
      -webkit-backdrop-filter: blur(4px);
      transition: all 0.2s ease;
    }
    .sc-aud-btn.on {
      background: rgba(16, 185, 129, 0.88);
      border-color: #a7f3d0;
      color: #fff;
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.45);
    }
    .sc-lang-pop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.55);
      backdrop-filter: blur(3px);
      -webkit-backdrop-filter: blur(3px);
      z-index: 10000;
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
    }
    .sc-lang-pop.show {
      display: flex;
    }
    .sc-lang-card {
      background: #fff;
      color: #0f172a;
      border-radius: 16px;
      padding: 18px 20px;
      width: 100%;
      max-width: 280px;
      text-align: center;
      box-shadow: 0 16px 36px rgba(0, 0, 0, 0.3);
    }
    .sc-lang-card h4 {
      margin: 0 0 12px;
      font-size: 0.95rem;
      font-weight: 800;
    }
    .sc-lang-opts {
      display: flex;
      gap: 10px;
      justify-content: center;
    }
    .sc-lang-btn {
      flex: 1;
      padding: 10px 12px;
      border: 2px solid var(--pri, #0f4c75);
      background: #f8fafc;
      color: var(--pri, #0f4c75);
      font-weight: 800;
      font-size: 0.85rem;
      border-radius: 10px;
      cursor: pointer;
    }
    .sc-lang-btn:active {
      background: var(--pri, #0f4c75);
      color: #fff;
    }
  `;
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // 3. Clean Web Audio Synth SFX (Lightweight, zero external mp3 lag)
  let audioCtx = null;
  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    return audioCtx;
  }

  function tone(freq, dur, type = 'sine', vol = 0.16, delay = 0) {
    const ctx = getCtx();
    if (!ctx) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    g.gain.setValueAtTime(vol, ctx.currentTime + delay);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + dur);
    o.connect(g);
    g.connect(ctx.destination);
    o.start(ctx.currentTime + delay);
    o.stop(ctx.currentTime + delay + dur);
  }

  function playSFX(kind) {
    if (!sfxOn) return;
    try {
      if (kind === 'run') {
        // Subtle crisp bat tap
        tone(520, 0.08, 'triangle', 0.12, 0);
      } else if (kind === 'four') {
        // Bright ascending 4 chime
        tone(523, 0.14, 'triangle', 0.18, 0);
        tone(659, 0.16, 'triangle', 0.18, 0.09);
        tone(784, 0.25, 'triangle', 0.2, 0.18);
      } else if (kind === 'six') {
        // Punchy 6 celebration chord
        tone(440, 0.12, 'sawtooth', 0.12, 0);
        tone(659, 0.18, 'triangle', 0.2, 0.08);
        tone(880, 0.22, 'triangle', 0.22, 0.16);
        tone(1046, 0.35, 'triangle', 0.22, 0.24);
      } else if (kind === 'wicket') {
        // Dramatic descending wicket drop
        tone(360, 0.18, 'sawtooth', 0.16, 0);
        tone(260, 0.22, 'sawtooth', 0.15, 0.12);
        tone(170, 0.35, 'triangle', 0.18, 0.24);
      }
    } catch (e) {}
  }

  // Unlock AudioContext on first user touch
  document.addEventListener('pointerdown', () => getCtx(), { once: true });

  // 4. UI Builder (Moves Controls inside #heroCard & hides old top voice button)
  function updateBtns() {
    const sBtn = document.getElementById('scSfxBtn');
    const cBtn = document.getElementById('scCommBtn');
    if (sBtn) {
      sBtn.classList.toggle('on', sfxOn);
      sBtn.innerHTML = sfxOn ? '🔊 SFX ON' : '🔇 SFX OFF';
    }
    if (cBtn) {
      const on = Boolean(window.voiceOn);
      cBtn.classList.toggle('on', on);
      cBtn.innerHTML = on ? '🎙️ Commentary ON' : '🎙️ Commentary';
    }
  }

  window.toggleSFX = function () {
    sfxOn = !sfxOn;
    localStorage.setItem('gpl_sfx', sfxOn ? '1' : '0');
    if (sfxOn) playSFX('run');
    updateBtns();
  };

  window.toggleCommBtn = function () {
    if (window.voiceOn) {
      // Turn Commentary OFF immediately
      window.voiceOn = false;
      localStorage.setItem('gpl_voice', '0');
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      updateBtns();
    } else {
      // Show Language Picker Popup
      const pop = document.getElementById('scLangPop');
      if (pop) pop.classList.add('show');
    }
  };

  window.pickCommLang = function (lang) {
    const pop = document.getElementById('scLangPop');
    if (pop) pop.classList.remove('show');
    if (typeof window.setLang === 'function') window.setLang(lang);
    window.voiceOn = true;
    localStorage.setItem('gpl_voice', '1');
    updateBtns();
    if (typeof window.speak === 'function') {
      window.speak(lang === 'hi' ? 'Hindi commentary chalu ho gayi hai' : 'English commentary is now on');
    }
  };

  function initUI() {
    // Hide the old header voice button
    const oldBtn = document.getElementById('voiceBtn');
    if (oldBtn) oldBtn.style.display = 'none';

    const hero = document.getElementById('heroCard') || document.querySelector('.hero');
    if (!hero || document.getElementById('scAudioBar')) return;

    const bar = document.createElement('div');
    bar.id = 'scAudioBar';
    bar.className = 'sc-audio-bar';
    bar.innerHTML = `
      <button type="button" id="scSfxBtn" class="sc-aud-btn" onclick="toggleSFX()"></button>
      <button type="button" id="scCommBtn" class="sc-aud-btn" onclick="toggleCommBtn()"></button>
    `;
    hero.insertBefore(bar, hero.firstChild);

    const pop = document.createElement('div');
    pop.id = 'scLangPop';
    pop.className = 'sc-lang-pop';
    pop.innerHTML = `
      <div class="sc-lang-card">
        <h4>Select Commentary Language</h4>
        <div class="sc-lang-opts">
          <button type="button" class="sc-lang-btn" onclick="pickCommLang('en')">English</button>
          <button type="button" class="sc-lang-btn" onclick="pickCommLang('hi')">Hindi</button>
        </div>
      </div>
    `;
    pop.addEventListener('click', (e) => {
      if (e.target === pop) pop.classList.remove('show');
    });
    document.body.appendChild(pop);

    updateBtns();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }

  // 5. Hook into draw() to fire SFX cleanly on live updates
  let prev = null;
  const _origDraw = window.draw;
  if (typeof _origDraw === 'function') {
    window.draw = function () {
      _origDraw.apply(this, arguments);
      const x = (typeof S !== 'undefined' && S.state) ? S.state : null;
      if (!x) return;

      const curRuns = Number(S.runs || 0);
      const curWkt = Number(S.wickets || 0);
      const curBalls = Number(S.balls || 0);

      if (!prev) {
        prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
        return;
      }

      if (x.innings !== prev.inn || curRuns < prev.runs) {
        prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
        return;
      }

      const dRuns = curRuns - prev.runs;
      const dWkt = curWkt - prev.wkt;

      if (dWkt > 0) playSFX('wicket');
      else if (dRuns === 6) playSFX('six');
      else if (dRuns === 4) playSFX('four');
      else if (dRuns > 0) playSFX('run');

      prev = { runs: curRuns, wkt: curWkt, balls: curBalls, inn: x.innings };
    };
  }
})();
