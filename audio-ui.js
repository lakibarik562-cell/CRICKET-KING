// audio-ui.js — Complete Clean All-in-One Version
(function () {
  const SFX_KEY = 'ck_sfx_on';
  const BAK_KEY = 'ck_safe_backup';
  const META_KEY = 'ck_hist_meta';
  const DELAY_KEY = 'ck_match_delay';

  window.sfxOn = localStorage.getItem(SFX_KEY) !== '0';
  window.ckShot = '';

  const SHOTS_LIST = [
    'Normal / Skip', 'Uppercut', 'Cut', 'Drive', 'Full Drive',
    'Inside Out', 'Flick', 'Pull', 'Hook', 'Sweep',
    'Paddle Sweep', 'Slog Sweep', 'Helicopter', 'Supla Shot',
    'Nataraj Shot', 'Unbelievable Stylish Shot'
  ];

  try { if (typeof voiceOn !== 'undefined') voiceOn = false; } catch (e) {}
  window.voiceOn = false;

  const st = document.createElement('style');
  st.textContent = `
    #voiceBtn, #langEN, #langHI { display: none !important; }
    .ck-clock-pill {
      display: inline-block; margin-top: 8px; padding: 4px 10px;
      border-radius: 999px; background: rgba(15,23,42,0.45);
      border: 1px solid rgba(255,255,255,0.28); color: #e2e8f0;
      font-size: 0.76rem; font-weight: 700; letter-spacing: 0.3px;
    }
    .ck-audio-bar { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 10px; }
    .ck-abtn {
      border: 1px solid rgba(255,255,255,0.35); background: rgba(15,23,42,0.45);
      color: #fff; font-size: 0.78rem; font-weight: 800; padding: 6px 12px;
      border-radius: 999px; cursor: pointer;
    }
    .ck-abtn.on { background: rgba(16,185,129,0.92); border-color: #a7f3d0; }
    .ck-abtn.restore {
      background: rgba(245,158,11,0.95); border-color: #fde68a; color: #0f172a;
    }
    .ck-flow-bar {
      display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
      margin: 8px 0; padding: 8px 10px; background: #f8fafc;
      border: 1px solid #cbd5e1; border-radius: 10px; font-size: 0.78rem;
    }
    .ck-fchip {
      border: 1px solid #94a3b8; background: #fff; color: #0f172a;
      padding: 5px 10px; border-radius: 999px; font-weight: 700;
      cursor: pointer; font-size: 0.76rem;
    }
    .ck-fchip.active {
      background: var(--pri, #0f4c75); color: #fff; border-color: var(--pri, #0f4c75);
    }
    .ck-farrow { color: #64748b; font-weight: 900; font-size: 0.85rem; }
    .ck-modal-bg {
      position: fixed; inset: 0; z-index: 10000;
      background: rgba(15,23,42,0.65); display: none;
      align-items: center; justify-content: center; padding: 16px;
    }
    .ck-modal-bg.show { display: flex; }
    .ck-lcard {
      background: #fff; color: #0f172a; border-radius: 16px;
      padding: 16px 18px; width: 100%; max-width: 340px;
      text-align: center; box-shadow: 0 20px 50px rgba(0,0,0,0.35);
      max-height: 80vh; overflow-y: auto;
    }
    .ck-lcard h3 { margin: 0 0 12px; font-size: 1rem; font-weight: 800; }
    .ck-lbtns { display: flex; gap: 10px; }
    .ck-lbtns button {
      flex: 1; border: none; border-radius: 10px; padding: 10px;
      font-size: 0.9rem; font-weight: 800; cursor: pointer;
      color: #fff; background: var(--pri, #0f4c75);
    }
    .ck-lbtns button.hi { background: var(--acc, #00a896); }
    .ck-grid-btns { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .ck-grid-btns button {
      border: 1px solid #cbd5e1; background: #f1f5f9; color: #0f172a;
      border-radius: 10px; padding: 9px 6px; font-size: 0.82rem;
      font-weight: 700; cursor: pointer;
    }
    .ck-grid-btns button.sel {
      background: var(--pri, #0f4c75); color: #fff; border-color: var(--pri, #0f4c75);
    }
    .ck-delay-banner {
      margin-top: 10px; padding: 10px 12px; border-radius: 12px;
      background: linear-gradient(135deg, #f59e0b, #ea580c);
      color: #fff; text-align: center;
      box-shadow: 0 6px 18px rgba(234,88,12,0.35);
    }
    .ck-delay-reason {
      font-size: 0.95rem; font-weight: 900; letter-spacing: 0.8px;
      text-transform: uppercase;
    }
    .ck-delay-sub {
      font-size: 0.72rem; font-weight: 800; opacity: 0.95; margin-top: 2px;
      letter-spacing: 0.5px;
    }
    .ck-delay-time {
      font-size: 1.35rem; font-weight: 900; margin-top: 2px;
      font-variant-numeric: tabular-nums;
    }
    .ck-delay-box {
      margin: 10px 0; padding: 10px; border-radius: 10px;
      background: #fff7ed; border: 1px solid #fdba74;
    }
    .ck-delay-box label {
      display: block; font-size: 0.75rem; font-weight: 800;
      color: #9a3412; margin-bottom: 4px;
    }
    .ck-delay-row { display: flex; gap: 8px; flex-wrap: wrap; }
    .ck-delay-row input {
      flex: 1; min-width: 110px; padding: 7px 9px; border-radius: 8px;
      border: 1px solid #fdba74; font-size: 0.82rem; background: #fff;
    }
    .ck-delay-row button {
      border: none; border-radius: 8px; padding: 7px 12px;
      font-size: 0.78rem; font-weight: 800; cursor: pointer; color: #fff;
    }
    .ck-d-start { background: #ea580c; }
    .ck-d-clear { background: #475569; }
  `;
  document.head.appendChild(st);

  function fmtDateTime(d) {
    const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const mons = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    let h = d.getHours();
    const ampm = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${days[d.getDay()]}, ${d.getDate()} ${mons[d.getMonth()]} ${d.getFullYear()} • ${h}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')} ${ampm}`;
  }

  function updateClock() {
    const el = document.getElementById('ckLiveClock');
    if (el) el.textContent = '🕒 ' + fmtDateTime(new Date());
  }

  // Admin ke liye bhi Live + Visits badge hamesha visible rakho
  function ensureVisitorBadgeVisible() {
    document.querySelectorAll('header span, header div, .top-bar span, .top-bar div, #liveCnt, #visitCnt, #liveBadge, #viewerBadge').forEach(el => {
      const txt = (el.textContent || '').toLowerCase();
      if ((txt.includes('live') && txt.includes('visit')) || el.id === 'liveCnt' || el.id === 'visitCnt') {
        el.classList.remove('hide');
        el.style.display = el.tagName === 'DIV' ? 'inline-flex' : '';
        el.style.visibility = 'visible';
        el.style.opacity = '1';
      }
    });
  }

  function lockStartTimeIfNeeded() {
    try {
      if (typeof S !== 'undefined' && S && S.state && !S.state.startedAt && (S.balls > 0 || (S.history && S.history.length > 0))) {
        S.state.startedAt = fmtDateTime(new Date());
      }
    } catch (e) {}
  }

  function autoBackup() {
    try {
      if (typeof S !== 'undefined' && S && S.state) {
        const hasData = (S.runs > 0 || S.wickets > 0 || S.balls > 0 || (S.history && S.history.length > 0));
        if (hasData) {
          localStorage.setItem(BAK_KEY, JSON.stringify({ savedAt: fmtDateTime(new Date()), data: S }));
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
      if (!raw) { rb.style.display = 'none'; return; }
      const b = JSON.parse(raw);
      const curHasData = (typeof S !== 'undefined' && S && (S.runs > 0 || S.wickets > 0 || S.balls > 0 || (S.history && S.history.length > 0)));
      const rstWrap = document.getElementById('rstWrap');
      const undoVisible = rstWrap && !rstWrap.classList.contains('hide');
      if (b && b.data && !curHasData && !undoVisible) {
        rb.style.display = 'inline-block';
        rb.textContent = `♻️ Restore Match (${b.data.runs}/${b.data.wickets})`;
      } else {
        rb.style.display = 'none';
      }
    } catch (e) { rb.style.display = 'none'; }
  }

  function hookReset() {
    if (typeof window.resetAll === 'function' && !window.resetAll._ckWrapped) {
      const orig = window.resetAll;
      const wrapped = function () {
        const res = orig.apply(this, arguments);
        setTimeout(() => {
          const curHasData = (typeof S !== 'undefined' && S && (S.runs > 0 || S.wickets > 0 || S.balls > 0));
          if (!curHasData) localStorage.removeItem(BAK_KEY);
          updateRestoreBtn();
        }, 150);
        return res;
      };
      wrapped._ckWrapped = true;
      window.resetAll = wrapped;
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
    } catch (e) { alert('Restore karne mein error aaya.'); }
  };

  // ---------- Venue & Match Type (1st + 2nd Innings + History) ----------
  function syncVenueAndType() {
    const vEl = document.getElementById('eVenue');
    const tEl = document.getElementById('eMatchType');
    if (typeof S !== 'undefined' && S && S.state) {
      if (vEl && vEl.value.trim()) S.state.venue = vEl.value.trim();
      if (tEl && tEl.value) S.state.matchType = tEl.value;
    }
  }

  function renderVenueInHero() {
    try {
      const el = document.getElementById('mNoTxt');
      if (!el || typeof S === 'undefined' || !S || !S.state) return;
      const mt = S.state.matchType ? ` • ${S.state.matchType}` : '';
      const vn = S.state.venue ? ` • 📍 ${S.state.venue}` : '';
      const base = el.textContent
        .split(' • 📍')[0]
        .split(' • League')[0]
        .split(' • Quarter Final')[0]
        .split(' • Semi Final')[0]
        .split(' • Grand Finale')[0];
      if ((mt || vn) && !el.textContent.includes(S.state.venue || S.state.matchType)) {
        el.textContent = base + mt + vn;
      }
    } catch (e) {}
  }

  function saveHistMeta(key, meta) {
    try {
      const all = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      all[key] = meta;
      localStorage.setItem(META_KEY, JSON.stringify(all));
    } catch (e) {}
  }

  function getHistMeta(r) {
    try {
      const all = JSON.parse(localStorage.getItem(META_KEY) || '{}');
      const key = `${r.match_no || ''}|${r.title || r.match_title || ''}|${r.score || ''}`;
      return all[key] || null;
    } catch (e) { return null; }
  }

  function hookSaveSetup() {
    if (typeof window.saveSetup === 'function' && !window.saveSetup._ckWrapped) {
      const orig = window.saveSetup;
      const wrapped = function () {
        syncVenueAndType();
        const res = orig.apply(this, arguments);
        syncVenueAndType();
        setTimeout(renderVenueInHero, 100);
        return res;
      };
      wrapped._ckWrapped = true;
      window.saveSetup = wrapped;
    }
  }

  function hookStart2nd() {
    if (typeof window.start2nd === 'function' && !window.start2nd._ckWrapped) {
      const orig = window.start2nd;
      const wrapped = function () {
        syncVenueAndType();
        const savedVenue = (typeof S !== 'undefined' && S && S.state) ? S.state.venue : '';
        const savedType = (typeof S !== 'undefined' && S && S.state) ? S.state.matchType : '';
        const res = orig.apply(this, arguments);
        if (typeof S !== 'undefined' && S && S.state) {
          if (savedVenue) S.state.venue = savedVenue;
          if (savedType) S.state.matchType = savedType;
        }
        localStorage.removeItem(BAK_KEY);
        updateRestoreBtn();
        setTimeout(renderVenueInHero, 100);
        return res;
      };
      wrapped._ckWrapped = true;
      window.start2nd = wrapped;
    }
  }

  function hookSaveHistory() {
    if (typeof window.saveHistory === 'function' && !window.saveHistory._ckWrapped) {
      const orig = window.saveHistory;
      const wrapped = function () {
        syncVenueAndType();
        const vn = (typeof S !== 'undefined' && S && S.state && S.state.venue) ? S.state.venue : '';
        const mt = (typeof S !== 'undefined' && S && S.state && S.state.matchType) ? S.state.matchType : '';
        const stt = (typeof S !== 'undefined' && S && S.state && S.state.startedAt) ? S.state.startedAt : '';
        const res = orig.apply(this, arguments);
        setTimeout(() => {
          try {
            if (typeof H !== 'undefined' && H.length) {
              const latest = H[0];
              if (latest) {
                latest.details = latest.details || {};
                if (vn) latest.details.venue = vn;
                if (mt) latest.details.matchType = mt;
                if (stt) latest.details.startedAt = stt;
                const key = `${latest.match_no || ''}|${latest.title || latest.match_title || ''}|${latest.score || ''}`;
                saveHistMeta(key, { venue: vn, matchType: mt, startedAt: stt });
                localStorage.setItem('gpl_hist', JSON.stringify(H));
              }
            }
          } catch (e) {}
        }, 200);
        return res;
      };
      wrapped._ckWrapped = true;
      window.saveHistory = wrapped;
    }
  }

  function hookHistoryModal() {
    if (typeof window.openHist !== 'function' || window.openHist._ckWrapped) return;
    const orig = window.openHist;
    const wrapped = function (idx) {
      orig.apply(this, arguments);
      try {
        const sub = document.getElementById('hmSub');
        const r = (typeof H !== 'undefined') ? H[idx] : null;
        if (sub && r) {
          const det = r.details || {};
          const meta = getHistMeta(r) || {};
          const started = det.startedAt || meta.startedAt || (r.created_at ? fmtDateTime(new Date(r.created_at)) : '');
          const mShow = det.matchType || meta.matchType || '';
          const vShow = det.venue || meta.venue || '';
          if (started && !sub.textContent.includes('Started:')) {
            sub.textContent += (sub.textContent ? ' • ' : '') + '🕒 Started: ' + started;
          }
          if (mShow && !sub.textContent.includes(mShow)) {
            sub.textContent += ' • 🏆 ' + mShow;
          }
          if (vShow && !sub.textContent.includes(vShow)) {
            sub.textContent += ' • 📍 ' + vShow;
          }
        }
      } catch (e) {}
    };
    wrapped._ckWrapped = true;
    window.openHist = wrapped;
  }

  // ---------- 1-Line Ball -> Region -> Shot Flow ----------
  function renderFlowChips() {
    const dBtn = document.getElementById('ckChipDeliv');
    const zBtn = document.getElementById('ckChipZone');
    const sBtn = document.getElementById('ckChipShot');
    const curD = (typeof deliv !== 'undefined') ? deliv : 'Normal';
    const curZ = (typeof zone !== 'undefined') ? zone : 'Any';
    const curS = window.ckShot || '';
    if (dBtn) { dBtn.textContent = 'Ball: ' + curD; dBtn.classList.toggle('active', curD !== 'Normal'); }
    if (zBtn) { zBtn.textContent = 'Region: ' + curZ; zBtn.classList.toggle('active', curZ !== 'Any'); }
    if (sBtn) { sBtn.textContent = 'Shot: ' + (curS || 'Select'); sBtn.classList.toggle('active', !!curS); }
  }

  function openFlowModal(title, items, selectedVal, onPick) {
    const m = document.getElementById('ckFlowModal');
    const t = document.getElementById('ckFlowTitle');
    const g = document.getElementById('ckFlowGrid');
    if (!m || !t || !g) return;
    t.textContent = title;
    g.innerHTML = items.map(it =>
      `<button type="button" class="${it === selectedVal ? 'sel' : ''}">${it}</button>`
    ).join('');
    Array.from(g.querySelectorAll('button')).forEach((b, i) => {
      b.onclick = () => {
        m.classList.remove('show');
        onPick(items[i]);
      };
    });
    m.classList.add('show');
  }

  window.ckPickDeliv = function () {
    const list = (typeof DELIVS !== 'undefined') ? DELIVS : ['Normal','Yorker','Good Length','Full Length','Short Ball','Bouncer','Slower','Full Toss'];
    const cur = (typeof deliv !== 'undefined') ? deliv : 'Normal';
    openFlowModal('1. Select Ball Type', list, cur, val => {
      if (typeof setDeliv === 'function') setDeliv(val);
      renderFlowChips();
      setTimeout(() => window.ckPickZone(true), 120);
    });
  };

  window.ckPickZone = function (autoNext) {
    const list = (typeof ZONES !== 'undefined') ? ZONES : ['Any','Cover','Mid-Off','Mid-On','Mid-Wicket','Square Leg','Fine Leg','Point','Third Man','Long-On','Long-Off'];
    const cur = (typeof zone !== 'undefined') ? zone : 'Any';
    openFlowModal('2. Select Field Region', list, cur, val => {
      if (typeof setZone === 'function') setZone(val);
      renderFlowChips();
      if (autoNext) setTimeout(() => window.ckPickShot(), 120);
    });
  };

  window.ckPickShot = function () {
    openFlowModal('3. Select Shot Type', SHOTS_LIST, window.ckShot || 'Normal / Skip', val => {
      window.ckShot = (val === 'Normal / Skip') ? '' : val;
      renderFlowChips();
    });
  };

  function hookGenComm() {
    if (typeof window.genComm === 'function' && !window.genComm._ckWrapped) {
      const orig = window.genComm;
      const wrapped = function () {
        const res = orig.apply(this, arguments);
        try {
          if (window.ckShot && res && typeof res === 'object') {
            if (res.en) res.en = `[${window.ckShot}] ` + res.en;
            if (res.hi) res.hi = `[${window.ckShot}] ` + res.hi;
          }
          window.ckShot = '';
          setTimeout(renderFlowChips, 50);
        } catch (e) {}
        return res;
      };
      wrapped._ckWrapped = true;
      window.genComm = wrapped;
    }
  }

  // ---------- SFX & Commentary Toggles ----------
  function updateUI() {
    const sb = document.getElementById('ckSfxBtn');
    const cb = document.getElementById('ckCommBtn');
    const isVoice = (typeof voiceOn !== 'undefined') ? voiceOn : window.voiceOn;
    const curLang = (typeof cLang !== 'undefined') ? cLang : 'en';
    if (sb) { sb.textContent = window.sfxOn ? '🔊 SFX: ON' : '🔇 SFX: OFF'; sb.classList.toggle('on', window.sfxOn); }
    if (cb) { cb.textContent = isVoice ? `🎙️ Commentary: ON (${curLang === 'hi' ? 'HI' : 'EN'})` : '🎙️ Commentary: OFF'; cb.classList.toggle('on', isVoice); }
    updateRestoreBtn();
    renderFlowChips();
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
      window.voiceOn = false; localStorage.setItem('gpl_voice', '0');
      if ('speechSynthesis' in window) speechSynthesis.cancel();
      updateUI();
    } else {
      document.getElementById('ckLangModal')?.classList.add('show');
    }
  };

  window.pickCommLang = function (l) {
    document.getElementById('ckLangModal')?.classList.remove('show');
    if (typeof setLang === 'function') setLang(l);
    try { if (typeof voiceOn !== 'undefined') voiceOn = true; } catch (e) {}
    window.voiceOn = true; localStorage.setItem('gpl_voice', '1');
    updateUI();
    if (typeof speak === 'function') speak(l === 'hi' ? 'Hindi commentary chalu ho gayi hai' : 'English commentary is now on');
  };

  // ---------- Dynamic Match Delay / Break Timer ----------
  window.ckStartDelay = function () {
    const rEl = document.getElementById('ckDelayReasonInput');
    const mEl = document.getElementById('ckDelayMinsInput');
    const reason = (rEl && rEl.value.trim()) ? rEl.value.trim() : 'MATCH DELAY';
    const mins = parseFloat(mEl ? mEl.value : '0');
    if (!mins || mins <= 0) return alert('Duration (minutes) daal, jaise 30');
    const endAt = Date.now() + Math.round(mins * 60 * 1000);
    localStorage.setItem(DELAY_KEY, JSON.stringify({ reason, endAt }));
    renderDelayBanner();
  };

  window.ckClearDelay = function () {
    localStorage.removeItem(DELAY_KEY);
    renderDelayBanner();
  };

  function renderDelayBanner() {
    const banner = document.getElementById('ckDelayBanner');
    if (!banner) return;
    try {
      const raw = localStorage.getItem(DELAY_KEY);
      if (!raw) { banner.style.display = 'none'; return; }
      const d = JSON.parse(raw);
      if (!d || !d.endAt) { banner.style.display = 'none'; return; }
      const diff = d.endAt - Date.now();
      banner.style.display = 'block';
      if (diff <= 0) {
        banner.innerHTML = `
          <div class="ck-delay-reason">${d.reason.toUpperCase()}</div>
          <div class="ck-delay-sub">MATCH WILL RESUME</div>
          <div class="ck-delay-time">ANYTIME NOW</div>
        `;
        return;
      }
      const totalSec = Math.floor(diff / 1000);
      const hrs = Math.floor(totalSec / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const tStr = hrs > 0
        ? `${String(hrs).padStart(2,'0')}:${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`
        : `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
      banner.innerHTML = `
        <div class="ck-delay-reason">${d.reason.toUpperCase()}</div>
        <div class="ck-delay-sub">MATCH WILL BE RESUME IN</div>
        <div class="ck-delay-time">⏱ ${tStr}</div>
      `;
    } catch (e) { banner.style.display = 'none'; }
  }

  function mountDelayUI() {
    const hero = document.querySelector('.hero') || document.getElementById('heroCard') || document.getElementById('rRun')?.closest('div');
    if (hero && !document.getElementById('ckDelayBanner')) {
      const b = document.createElement('div');
      b.id = 'ckDelayBanner';
      b.className = 'ck-delay-banner';
      b.style.display = 'none';
      hero.appendChild(b);
    }

    const setup = document.getElementById('setupSec');
    if (setup && !document.getElementById('ckDelayBox')) {
      const box = document.createElement('div');
      box.id = 'ckDelayBox';
      box.className = 'ck-delay-box';
      box.innerHTML = `
        <label>⏱ Delay / Break Timer (Live Scorecard par dikhega)</label>
        <div class="ck-delay-row">
          <input id="ckDelayReasonInput" placeholder="Reason (e.g. Drinks Break)">
          <input id="ckDelayMinsInput" type="number" min="1" placeholder="Minutes (e.g. 30)">
          <button type="button" class="ck-d-start" onclick="ckStartDelay()">Start</button>
          <button type="button" class="ck-d-clear" onclick="ckClearDelay()">Stop</button>
        </div>
      `;
      setup.appendChild(box);
    }
    renderDelayBanner();
  }

  function mount() {
    const hero = document.querySelector('.hero') || document.getElementById('heroCard') || document.getElementById('rRun')?.closest('div');
    if (hero) {
      if (!document.getElementById('ckLiveClock')) {
        const clk = document.createElement('div');
        clk.id = 'ckLiveClock'; clk.className = 'ck-clock-pill'; hero.appendChild(clk);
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

    const adm = document.getElementById('admBox');
    if (adm && !document.getElementById('ckFlowBar')) {
      const fbar = document.createElement('div');
      fbar.id = 'ckFlowBar';
      fbar.className = 'ck-flow-bar';
      fbar.innerHTML = `
        <button type="button" id="ckChipDeliv" class="ck-fchip" onclick="ckPickDeliv()">Ball: Normal</button>
        <span class="ck-farrow">➔</span>
        <button type="button" id="ckChipZone" class="ck-fchip" onclick="ckPickZone(true)">Region: Any</button>
        <span class="ck-farrow">➔</span>
        <button type="button" id="ckChipShot" class="ck-fchip" onclick="ckPickShot()">Shot: Select</button>
      `;

      adm.querySelectorAll('label').forEach(lbl => {
        const txt = lbl.textContent.toLowerCase();
        if (txt.includes('delivery type') || txt.includes('fielding area') || txt.includes('shot /')) {
          lbl.style.display = 'none';
        }
      });
      adm.querySelectorAll('button[onclick*="setDeliv"], button[onclick*="setZone"]').forEach(btn => {
        const row = btn.closest('.chips, div');
        if (row && row.id !== 'ckFlowBar' && row.id !== 'admBox') {
          row.style.display = 'none';
        }
      });

      const noteInput = adm.querySelector('input[placeholder*="commentary" i]');
      const runBtn = adm.querySelector('button[onclick*="addRun"], button[onclick*="score("]');
      if (noteInput) {
        noteInput.parentNode.insertBefore(fbar, noteInput);
      } else if (runBtn) {
        const runRow = runBtn.closest('.grid, div');
        if (runRow && runRow.parentNode) runRow.parentNode.insertBefore(fbar, runRow);
      } else {
        adm.appendChild(fbar);
      }
    }

    if (!document.getElementById('ckLangModal')) {
      const modal = document.createElement('div');
      modal.id = 'ckLangModal'; modal.className = 'ck-modal-bg';
      modal.innerHTML = `
        <div class="ck-lcard">
          <h3>Choose Commentary Language</h3>
          <div class="ck-lbtns">
            <button type="button" onclick="pickCommLang('en')">English</button>
            <button type="button" class="hi" onclick="pickCommLang('hi')">हिंदी (Hindi)</button>
          </div>
        </div>
      `;
      modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('show'); });
      document.body.appendChild(modal);
    }

    if (!document.getElementById('ckFlowModal')) {
      const fm = document.createElement('div');
      fm.id = 'ckFlowModal'; fm.className = 'ck-modal-bg';
      fm.innerHTML = `
        <div class="ck-lcard">
          <h3 id="ckFlowTitle">Select</h3>
          <div class="ck-grid-btns" id="ckFlowGrid"></div>
          <button type="button" style="margin-top:10px;width:100%;padding:8px;border:none;border-radius:8px;background:#e2e8f0;font-weight:700;cursor:pointer" onclick="document.getElementById('ckFlowModal').classList.remove('show')">Close</button>
        </div>
      `;
      fm.addEventListener('click', e => { if (e.target === fm) fm.classList.remove('show'); });
      document.body.appendChild(fm);
    }

    hookReset();
    hookGenComm();
    hookSaveSetup();
    hookStart2nd();
    hookSaveHistory();
    hookHistoryModal();
    updateUI();
    updateClock();
    mountDelayUI();
    lockStartTimeIfNeeded();
    ensureVisitorBadgeVisible();

    if (!window._ckClockTimer) {
      window._ckClockTimer = setInterval(() => {
        updateClock();
        renderDelayBanner();
        lockStartTimeIfNeeded();
        autoBackup();
        ensureVisitorBadgeVisible();
        hookReset();
        hookGenComm();
        hookSaveSetup();
        hookStart2nd();
        hookSaveHistory();
        renderVenueInHero();
      }, 1000);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
 
