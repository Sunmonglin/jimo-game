/* 入站须知：首次进入本站时弹出「免责声明与用户协议」，同意后通过 localStorage 记住 */
(function () {
  "use strict";
  var KEY = "jimo_consent_v2";
  var accepted = false;
  try { accepted = window.localStorage.getItem(KEY) === "1"; } catch (e) {}
  if (accepted || window.__jimoConsentLoaded) return;
  window.__jimoConsentLoaded = true;

  function build() {
    var mask = document.createElement("div");
    mask.className = "consent-mask";
    mask.id = "consentMask";
    mask.setAttribute("role", "dialog");
    mask.setAttribute("aria-modal", "true");
    mask.setAttribute("aria-labelledby", "consentTitle");
    mask.innerHTML =
      '<div class="consent-box">' +
        '<div class="consent-kicker">NOTICE · 入站须知</div>' +
        '<h2 id="consentTitle">免责声明与用户协议</h2>' +
        '<p class="consent-lead">欢迎来到忌魔游戏网 · 游戏百科！进入本站前，请阅读并同意以下内容：</p>' +
        '<ul class="consent-list">' +
          '<li>本站是<strong>非商业性的游戏文化资料站（游戏百科）</strong>，与任天堂、世嘉、索尼、微软等任何游戏厂商均无隶属、合作或授权关系；站内提到的游戏名称与商标归其权利人所有。</li>' +
          '<li>本站<strong>只提供文字条目与游戏封面图</strong>（封面版权归原开发商 / 发行商所有，仅作介绍与评论用途），不提供、不托管、不链接任何游戏本体、ROM、模拟器或下载资源。</li>' +
          '<li>使用本站即表示你已阅读并同意<a href="/disclaimer" target="_blank" rel="noopener">《免责声明》</a>与<a href="/terms" target="_blank" rel="noopener">《用户协议》</a>，并了解<a href="/copyright" target="_blank" rel="noopener">《版权声明》</a>与<a href="/privacy" target="_blank" rel="noopener">《隐私政策》</a>。</li>' +
          '<li>如不同意上述任何内容，请选择「不同意并离开」，停止使用本站。</li>' +
        '</ul>' +
        '<div class="consent-btns">' +
          '<button type="button" class="consent-btn primary" id="consentAccept">同意并进入</button>' +
          '<button type="button" class="consent-btn ghost" id="consentDecline">不同意并离开</button>' +
        '</div>' +
        '<p class="consent-note">点击「同意并进入」后，本提示将不再重复出现（清除浏览器网站数据后会再次提示）。</p>' +
      '</div>';
    return mask;
  }

  function show() {
    if (document.getElementById("consentMask")) return;
    var mask = build();
    document.body.appendChild(mask);
    var prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.classList.add("consent-lock");
    var okBtn = mask.querySelector("#consentAccept");
    var noBtn = mask.querySelector("#consentDecline");

    function onKey(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); return; }
      if (e.key === "Tab") {
        if (e.shiftKey && document.activeElement === okBtn) { e.preventDefault(); noBtn.focus(); }
        else if (!e.shiftKey && document.activeElement === noBtn) { e.preventDefault(); okBtn.focus(); }
        return;
      }
      /* 弹窗打开时屏蔽页面级快捷键（如 / 聚焦搜索） */
      e.stopPropagation();
      if (e.key === "/") { e.preventDefault(); }
    }
    function close() {
      document.body.style.overflow = prevOverflow;
      document.documentElement.classList.remove("consent-lock");
      document.removeEventListener("keydown", onKey, true);
      if (mask.parentNode) mask.parentNode.removeChild(mask);
    }
    okBtn.addEventListener("click", function () {
      try { window.localStorage.setItem(KEY, "1"); } catch (e) {}
      close();
    });
    noBtn.addEventListener("click", function () {
      try { window.localStorage.removeItem(KEY); } catch (e) {}
      window.location.href = "/leave.html";
    });
    document.addEventListener("keydown", onKey, true);
    requestAnimationFrame(function () { mask.classList.add("on"); });
    try { okBtn.focus(); } catch (e) {}
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", show);
  else show();
})();
