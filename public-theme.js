// public-theme.js — Public Viewer Custom Theme (saves per device via localStorage)
const PUB_KEY = 'cricket_pub_theme';

function getPubTheme() {
  try { return JSON.parse(localStorage.getItem(PUB_KEY) || 'null'); } catch { return null; }
}
function savePubTheme(th) {
  try { localStorage.setItem(PUB_KEY, JSON.stringify(th)); } catch {}
}
function clearPubTheme() {
  try { localStorage.removeItem(PUB_KEY); } catch {}
}

// Wrap applyTheme so viewers keep their own choice once they pick one
const _origApplyTheme = window.applyTheme;
window.applyTheme = function(th) {
  const pub = getPubTheme();
  const active = pub ? { ...(th || {}), ...pub } : th;
  if (_origApplyTheme) _origApplyTheme(active);
};

// Public viewer panel toggle & actions
function openPubTheme() {
  const box = document.getElementById('pubThemeBox');
  if (!box) return;
  box.open = !box.open;
  box.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function setPubLayout(ly) {
  const cur = getPubTheme() || { ...(S.state.theme || {}) };
  cur.layout = ly;
  savePubTheme(cur);
  _origApplyTheme(cur);
}
function setPubDesign(st) {
  const cur = getPubTheme() || { ...(S.state.theme || {}) };
  cur.style = st;
  savePubTheme(cur);
  _origApplyTheme(cur);
}
function setPubFont(ft) {
  const cur = getPubTheme() || { ...(S.state.theme || {}) };
  cur.font = ft;
  savePubTheme(cur);
  _origApplyTheme(cur);
}
function setPubColor(pri, acc, gold) {
  const cur = getPubTheme() || { ...(S.state.theme || {}) };
  cur.pri = pri; cur.acc = acc; cur.gold = gold;
  savePubTheme(cur);
  _origApplyTheme(cur);
}
function resetPubTheme() {
  clearPubTheme();
  if (S.state && S.state.theme) _origApplyTheme(S.state.theme);
}

// Inject a sleek floating button + collapsible panel for Public Viewers
window.addEventListener('DOMContentLoaded', () => {
  const wrap = document.querySelector('.wrap');
  if (!wrap) return;

  const panel = document.createElement('details');
  panel.id = 'pubThemeBox';
  panel.style.cssText = 'margin:8px 0;background:var(--card,#fff);border:1px solid var(--bdr,#cbd5e1);border-radius:10px;padding:8px 10px';
  panel.innerHTML = `
    <summary style="font-size:.82rem;font-weight:800;color:var(--pri);cursor:pointer">
      🎨 Customize Your View (Only for Your Device)
    </summary>
    <div style="margin-top:8px">
      <label style="display:block;font-size:.76rem;font-weight:700">Layout:</label>
      <div class="chips" style="margin-top:4px">
        ${['classic','tvgrid','stadium','compact','dashboard','cinema','magazine','scorefirst','splithero','ultrawide','commfirst','bowlfirst','twocolall','heroflip','stickyhero']
          .map(k => `<button type="button" class="chip" onclick="setPubLayout('${k}')">${k}</button>`).join('')}
      </div>
      <label style="display:block;font-size:.76rem;font-weight:700;margin-top:8px">Card Design:</label>
      <div class="chips" style="margin-top:4px">
        ${['classic','glass','neon','sharp','broadcast','soft','brutal','outlined','gradientcard','stripe','elevated','ribbon','minimal','frame','cyber']
          .map(k => `<button type="button" class="chip" onclick="setPubDesign('${k}')">${k}</button>`).join('')}
      </div>
      <label style="display:block;font-size:.76rem;font-weight:700;margin-top:8px">Text / Badge Style:</label>
      <div class="chips" style="margin-top:4px">
        ${['default','mono','caps','tight','wide','italic','pillbtn','bigscore','micro','boldall','serif','glowtxt','badgebox','underhdr','centerhdr']
          .map(k => `<button type="button" class="chip" onclick="setPubFont('${k}')">${k}</button>`).join('')}
      </div>
      <label style="display:block;font-size:.76rem;font-weight:700;margin-top:8px">Quick Colors:</label>
      <div class="tgrid" id="pubTheme50" style="margin-top:4px"></div>
      <button type="button" class="btn br sm" style="margin-top:8px;width:100%" onclick="resetPubTheme()">
        ↺ Reset to Admin Default Theme
      </button>
    </div>
  `;
  wrap.insertBefore(panel, wrap.children[1] || wrap.firstChild);

  // Fill quick 50 colours if THEMES_50 exists
  if (typeof THEMES_50 !== 'undefined') {
    const g = document.getElementById('pubTheme50');
    if (g) g.innerHTML = THEMES_50.map(([n,p,a,gd]) =>
      `<button type="button" class="tbtn" style="background:linear-gradient(135deg,${p},${a})" onclick="setPubColor('${p}','${a}','${gd}')">${n}</button>`
    ).join('');
  }

  // Apply saved public theme immediately on load if present
  const pub = getPubTheme();
  if (pub && _origApplyTheme) _origApplyTheme(pub);
});
