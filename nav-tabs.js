// nav-tabs.js — Safe Top 3-Tab Navigation (Scorecard | Auction | Registration)
(function () {
  function mountTopNavTabs() {
    if (document.getElementById('ckTopTabs')) return;

    const style = document.createElement('style');
    style.textContent = `
      .ck-top-tabs {
        display: flex; gap: 6px; padding: 8px 10px;
        background: rgba(15, 23, 42, 0.92);
        position: sticky; top: 0; z-index: 999;
        justify-content: center; flex-wrap: wrap;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      }
      .ck-tab-btn {
        border: 1px solid rgba(255,255,255,0.2);
        background: rgba(255,255,255,0.1);
        color: #fff; padding: 6px 14px; border-radius: 999px;
        font-size: 0.8rem; font-weight: 800; cursor: pointer;
        text-decoration: none;
      }
      .ck-tab-btn.active {
        background: #f59e0b; color: #0f172a; border-color: #fde68a;
      }
    `;
    document.head.appendChild(style);

    const bar = document.createElement('div');
    bar.id = 'ckTopTabs';
    bar.className = 'ck-top-tabs';
    bar.innerHTML = `
      <button type="button" class="ck-tab-btn active" id="tabScoreBtn" onclick="ckSwitchTab('score')">🏏 Scorecard</button>
      <button type="button" class="ck-tab-btn" id="tabAuctionBtn" onclick="ckSwitchTab('auction')">🔨 Auction</button>
      <button type="button" class="ck-tab-btn" id="tabRegBtn" onclick="ckSwitchTab('reg')">📝 Registration</button>
    `;

    const hdr = document.querySelector('header');
    if (hdr && hdr.parentNode) {
      hdr.parentNode.insertBefore(bar, hdr.nextSibling);
    } else {
      document.body.prepend(bar);
    }
  }

  window.ckSwitchTab = function (tab) {
    document.querySelectorAll('.ck-tab-btn').forEach(b => b.classList.remove('active'));
    if (tab === 'score') {
      document.getElementById('tabScoreBtn')?.classList.add('active');
      const frame = document.getElementById('ckSubFrame');
      if (frame) frame.style.display = 'none';
      Array.from(document.body.children).forEach(el => {
        if (el.id !== 'ckTopTabs' && el.id !== 'ckSubFrame' && el.tagName !== 'HEADER' && el.tagName !== 'SCRIPT') {
          el.style.display = el.dataset.origDisplay || '';
        }
      });
    } else {
      const btnId = tab === 'auction' ? 'tabAuctionBtn' : 'tabRegBtn';
      document.getElementById(btnId)?.classList.add('active');
      Array.from(document.body.children).forEach(el => {
        if (el.id !== 'ckTopTabs' && el.id !== 'ckSubFrame' && el.tagName !== 'HEADER' && el.tagName !== 'SCRIPT' && !el.classList.contains('ck-modal-bg')) {
          if (el.style.display !== 'none') el.dataset.origDisplay = el.style.display;
          el.style.display = 'none';
        }
      });
      let frame = document.getElementById('ckSubFrame');
      if (!frame) {
        frame = document.createElement('iframe');
        frame.id = 'ckSubFrame';
        frame.style.cssText = 'width:100%;height:calc(100vh - 110px);border:none;display:block;background:#f1f5f9;';
        document.body.appendChild(frame);
      }
      const targetUrl = tab === 'reg' ? 'auction.html#reg' : 'auction.html';
      if (frame.getAttribute('src') !== targetUrl) frame.setAttribute('src', targetUrl);
      frame.style.display = 'block';
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountTopNavTabs);
  else mountTopNavTabs();
})();
