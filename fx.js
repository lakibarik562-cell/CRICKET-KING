// fx.js — Pure Broadcast Text FX right beside the live score (No background box/plate)
(function () {
  const css = `
    #rRun, #rWkt {
      display: inline-block;
    }
    .fx-inline-wrap {
      display: inline-flex;
      align-items: center;
      margin-left: 10px;
      vertical-align: middle;
      position: relative;
      min-width: 10px;
      min-height: 1.2em;
      pointer-events: none;
    }
    .fx-txt {
      display: inline-block;
      background: none !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
      margin: 0 !important;
      font-weight: 900;
      letter-spacing: 0.6px;
      white-space: nowrap;
      animation: fxInOut 2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .fx-t-run {
      font-size: 1.55rem;
      color: #a7f3d0;
      text-shadow: 0 2px 10px rgba(0,0,0,0.45);
    }
    .fx-t-four {
      font-size: 1.75rem;
      color: #38bdf8;
      text-shadow: 0 0 12px rgba(56,189,248,0.95), 0 0 24px rgba(14,165,233,0.75), 0 2px 8px rgba(0,0,0,0.5);
    }
    .fx-t-six {
      font-size: 1.85rem;
      color: #fde047;
      text-shadow: 0 0 14px rgba(250,204,21,0.95), 0 0 28px rgba(245,158,11,0.85), 0 2px 8px rgba(0,0,0,0.5);
    }
    .fx-t-wkt {
      font-size: 1.7rem;
      color: #ff6b6b;
      text-shadow: 0 0 14px rgba(239,68,68,0.95), 0 0 26px rgba(185,28,28,0.8), 0 2px 8px rgba(0,0,0,0.5);
    }
    .fx-t-info {
      font-size: 1.05rem;
      color: #fef08a;
      text-shadow: 0 2px 8px rgba(0,0,0,0.65);
      animation: fxInOut 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    @keyframes fxInOut {
      0%   { opacity: 0; transform: translateX(18px) scale(0.92); }
      18%  { opacity: 1; transform: translateX(0) scale(1.04); }
      72%  { opacity: 1; transform: translateX(0) scale(1); }
      100% { opacity: 0; transform: translateX(-14px) scale(0.95); }
    }
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // Put transparent inline container right beside the score (#rRun / #rWkt)
  function getInlineSlot() {
    let slot = document.getElementById('fxInlineSlot');
    if (slot) return slot;
    const scoreEl = document.querySelector('.score') || document.getElementById('rRun')?.parentElement;
    if (!scoreEl) return null;
    slot = document.createElement('span');
    slot.id = 'fxInlineSlot';
    slot.className = 'fx-inline-wrap';
    scoreEl.appendChild(slot);
    return slot;
  }

  let fxQueue = [];
  let fxBusy = false;

  function playNext() {
    if (fxBusy || !fxQueue.length) return;
    const slot = getInlineSlot();
    if (!slot) { fxQueue = []; return; }
    fxBusy = true;
    const { text, cls, dur } = fxQueue.shift();
    slot.innerHTML = `<span class="fx-txt ${cls}">${text}</span>`;
    setTimeout(() => {
      slot.innerHTML = '';
      fxBusy = false;
      playNext();
    }, dur);
  }

  function queueFX(text, cls, dur = 2050) {
    fxQueue.push({ text, cls, dur });
    playNext();
  }

  // Smooth rolling score counter (e.g. 18 -> 19 -> 20 -> 21 -> 22 -> 23 -> 24)
  let displayedRuns = null;
  let rollTimer = null;
  function animateRuns(target) {
    const el = document.getElementById('rRun');
    if (!el) return;
    if (displayedRuns === null || target < displayedRuns || target - displayedRuns > 20) {
      displayedRuns = target;
      el.textContent = target;
      return;
    }
    if (target === displayedRuns) return;
    clearInterval(rollTimer);
    const diff = target - displayedRuns;
    const stepMs = Math.max(45, Math.min(110, 420 / diff));
    let cur = displayedRuns;
    rollTimer = setInterval(() => {
      cur++;
      displayedRuns = cur;
      el.textContent = cur;
      if (cur >= target) clearInterval(rollTimer);
    }, stepMs);
  }

  let prev = null;
  const _origDraw = window.draw;
  if (typeof _origDraw === 'function') {
    window.draw = function () {
      _origDraw.apply(this, arguments);

      const x = (typeof S !== 'undefined' && S.state) ? S.state : null;
      if (!x) return;

      const curRuns = Number(S.runs || 0);
      const curWkt = Number(S.wickets || 0);
      const curStr = (x.striker || '').trim();
      const curNStr = (x.nonStriker || '').trim();
      const curBowl = (x.bowler || '').trim();
      const curBalls = Number(S.balls || 0);

      let bowlerOverNum = 1;
      if (curBowl && Array.isArray(x.bowlers)) {
        const bObj = x.bowlers.find(b => b && b.name === curBowl);
        if (bObj && bObj.balls) bowlerOverNum = Math.floor(bObj.balls / 6) + 1;
      }

      if (!prev) {
        prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
        displayedRuns = curRuns;
        return;
      }

      if (x.innings !== prev.inn || (curRuns < prev.runs && curBalls <= prev.balls)) {
        prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
        animateRuns(curRuns);
        return;
      }

      animateRuns(curRuns);

      const dRuns = curRuns - prev.runs;
      const dWkt = curWkt - prev.wkt;

      if (dWkt > 0) {
        queueFX('WICKET! 😢', 'fx-t-wkt', 1900);
        let outName = '';
        if (prev.str && prev.str !== curStr && prev.str !== curNStr) outName = prev.str;
        else if (prev.nstr && prev.nstr !== curStr && prev.nstr !== curNStr) outName = prev.nstr;
        if (outName) {
          queueFX(`${outName} gone`, 'fx-t-info', 2100);
        }
      } else if (dRuns === 4) {
        queueFX('+4 FOUR! 🎉', 'fx-t-four', 2000);
      } else if (dRuns === 6) {
        queueFX('+6 SIX! 🔥', 'fx-t-six', 2100);
      } else if (dRuns > 0) {
        queueFX(`+${dRuns}`, 'fx-t-run', 1400);
      }

      const newBat =
        (curStr && curStr !== prev.str && curStr !== prev.nstr) ? curStr :
        (curNStr && curNStr !== prev.str && curNStr !== prev.nstr) ? curNStr : '';
      if (newBat && prev.balls > 0) {
        queueFX(`${newBat} comes in`, 'fx-t-info', 2100);
      }

      if (curBowl && curBowl !== prev.bowl && prev.balls > 0) {
        const ord = bowlerOverNum === 2 ? '2nd' : bowlerOverNum === 3 ? '3rd' : bowlerOverNum === 1 ? '' : `${bowlerOverNum}th`;
        const msg = ord ? `${curBowl} ${ord} over` : `${curBowl} comes`;
        queueFX(msg, 'fx-t-info', 2100);
      }

      prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
    };
  }
})();

      
