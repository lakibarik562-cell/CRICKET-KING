// fx.js — Live Broadcast Animations, Rolling Score Counter & Event Popups
(function () {
  // Inject CSS for smooth slide/fade/glow FX
  const css = `
    #fxLayer {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-start;
      padding-top: 14vh;
      overflow: hidden;
    }
    .fx-toast {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 12px 24px;
      border-radius: 16px;
      font-weight: 900;
      letter-spacing: 1px;
      color: #fff;
      text-align: center;
      background: rgba(15, 23, 42, 0.86);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      animation: fxSlideFade 1.9s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .fx-run {
      background: linear-gradient(135deg, var(--pri, #0f4c75), var(--acc, #00a896));
      font-size: 2rem;
    }
    .fx-four {
      background: linear-gradient(135deg, #0284c7, #06b6d4);
      border: 2px solid #bae6fd;
      box-shadow: 0 0 28px rgba(56, 189, 248, 0.75);
      font-size: 2.3rem;
    }
    .fx-six {
      background: linear-gradient(135deg, #b45309, #f59e0b);
      border: 2px solid #fef08a;
      box-shadow: 0 0 32px rgba(250, 204, 21, 0.85);
      font-size: 2.5rem;
    }
    .fx-wicket {
      background: linear-gradient(135deg, #991b1b, #ef4444);
      border: 2px solid #fecaca;
      box-shadow: 0 0 30px rgba(239, 68, 68, 0.8);
      font-size: 2.2rem;
    }
    .fx-info {
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid var(--gold, #f59e0b);
      font-size: 1.05rem;
      padding: 9px 18px;
      margin-top: 8px;
      animation: fxSlideFade 2.2s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }
    .fx-sub {
      font-size: 0.9rem;
      font-weight: 700;
      opacity: 0.95;
      letter-spacing: 0.4px;
    }
    @keyframes fxSlideFade {
      0%   { opacity: 0; transform: translateX(48px) scale(0.92); }
      15%  { opacity: 1; transform: translateX(0) scale(1.03); }
      75%  { opacity: 1; transform: translateX(0) scale(1); }
      100% { opacity: 0; transform: translateX(-48px) scale(0.94); }
    }
    .fx-roll {
      transition: transform 0.25s ease;
    }
  `;
  const st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  // Create overlay container
  function getLayer() {
    let el = document.getElementById('fxLayer');
    if (!el) {
      el = document.createElement('div');
      el.id = 'fxLayer';
      document.body.appendChild(el);
    }
    return el;
  }

  function showToast(html, cls, delayMs = 0) {
    setTimeout(() => {
      const layer = getLayer();
      const t = document.createElement('div');
      t.className = `fx-toast ${cls}`;
      t.innerHTML = html;
      layer.appendChild(t);
      setTimeout(() => t.remove(), cls === 'fx-info' ? 2300 : 2000);
    }, delayMs);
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
    const start = displayedRuns;
    const diff = target - start;
    const stepMs = Math.max(45, Math.min(110, 420 / diff));
    let cur = start;
    rollTimer = setInterval(() => {
      cur++;
      displayedRuns = cur;
      el.textContent = cur;
      if (cur >= target) clearInterval(rollTimer);
    }, stepMs);
  }

  // State tracker to detect changes automatically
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

      // Compute bowler overs count (how many overs this bowler has started/bowled)
      let bowlerOverNum = 1;
      if (curBowl && Array.isArray(x.bowlers)) {
        const bObj = x.bowlers.find(b => b && b.name === curBowl);
        if (bObj && bObj.balls) {
          bowlerOverNum = Math.floor(bObj.balls / 6) + 1;
        }
      }

      // First render: just save baseline without popping alerts
      if (!prev) {
        prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
        displayedRuns = curRuns;
        return;
      }

      // Innings switch or reset
      if (x.innings !== prev.inn || (curRuns < prev.runs && curBalls <= prev.balls)) {
        prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
        animateRuns(curRuns);
        return;
      }

      // Animate main score rolling counter
      animateRuns(curRuns);

      const dRuns = curRuns - prev.runs;
      const dWkt = curWkt - prev.wkt;

      // 1. Wicket event
      if (dWkt > 0) {
        showToast(`<div>WICKET! 😢</div>`, 'fx-wicket', 0);
        // Find who got out (whichever previous batter is no longer at crease)
        let outName = '';
        if (prev.str && prev.str !== curStr && prev.str !== curNStr) outName = prev.str;
        else if (prev.nstr && prev.nstr !== curStr && prev.nstr !== curNStr) outName = prev.nstr;
        if (outName) {
          showToast(`<div class="fx-sub">${outName} gone 😔</div>`, 'fx-info', 700);
        }
      } else if (dRuns === 4) {
        showToast(`<div>+4 FOUR! 🎉</div>`, 'fx-four', 0);
      } else if (dRuns === 6) {
        showToast(`<div>+6 SIX! 🔥🎉</div>`, 'fx-six', 0);
      } else if (dRuns > 0 && dRuns <= 3) {
        showToast(`<div>+${dRuns}</div>`, 'fx-run', 0);
      } else if (dRuns > 0) {
        showToast(`<div>+${dRuns}</div>`, 'fx-run', 0);
      }

      // 2. New Batter coming in
      const newBat =
        (curStr && curStr !== prev.str && curStr !== prev.nstr) ? curStr :
        (curNStr && curNStr !== prev.str && curNStr !== prev.nstr) ? curNStr : '';
      if (newBat && prev.balls > 0) {
        const delay = dWkt > 0 ? 1500 : 300;
        showToast(`<div class="fx-sub">🏏 Batsman ${newBat} comes in</div>`, 'fx-info', delay);
      }

      // 3. New Bowler or Returning Bowler over
      if (curBowl && curBowl !== prev.bowl && prev.balls > 0) {
        const ord = bowlerOverNum === 2 ? '2nd' : bowlerOverNum === 3 ? '3rd' : bowlerOverNum === 1 ? '' : `${bowlerOverNum}th`;
        const msg = ord ? `🎯 ${curBowl} ${ord} over comes` : `🎯 ${curBowl} comes`;
        showToast(`<div class="fx-sub">${msg}</div>`, 'fx-info', 400);
      }

      prev = { runs: curRuns, wkt: curWkt, str: curStr, nstr: curNStr, bowl: curBowl, balls: curBalls, inn: x.innings };
    };
  }
})();
