/* 忌魔游戏网 · 游戏百科 前端交互：类型筛选 / 年份排序 / 搜索 / 时间线筛选 / QQ 群复制 */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Toast ---------- */
  var toast = $("#toast"), toastTimer = null;
  function say(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("on"); }, 2200);
  }

  /* ---------- QQ 群复制 ---------- */
  var qq = $("#qqGroup");
  if (qq) {
    qq.addEventListener("click", function () {
      var b = qq.querySelector("b");
      var v = qq.getAttribute("data-qq") || (b ? b.textContent : "");
      var done = function () { say("已复制 QQ 群号：" + v); };
      var fail = function () { say("QQ 群号：" + v + "（请手动复制）"); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(done, fail);
      else fail();
    });
  }

  /* ---------- 顶部搜索：回车跳转到百科页并带上关键词 ---------- */
  var siteSearch = $("#siteSearch");
  if (siteSearch) {
    siteSearch.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var q = siteSearch.value.trim();
        if (q) window.location.href = "/library?q=" + encodeURIComponent(q);
      } else if (e.key === "Escape") { siteSearch.value = ""; siteSearch.blur(); }
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key !== "/" || !siteSearch) return;
    var t = document.activeElement && document.activeElement.tagName;
    if (t === "INPUT" || t === "TEXTAREA") return;
    e.preventDefault(); siteSearch.focus(); siteSearch.select();
  });

  /* ---------- 首页：按类型切换卡片 ---------- */
  var homeTabs = $("#homeTabs");
  if (homeTabs) {
    var homeGrid = $("#homeGrid"), homeHint = $("#homeHint");
    var hCards = $$(".card", homeGrid), hTotal = hCards.length;
    homeTabs.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest(".tab") : null;
      if (!btn) return;
      var k = btn.getAttribute("data-genre");
      $$(".tab", homeTabs).forEach(function (x) {
        var on = x === btn;
        x.classList.toggle("on", on);
        x.setAttribute("aria-selected", on ? "true" : "false");
      });
      var shown = 0;
      hCards.forEach(function (c) {
        var ok = c.getAttribute("data-genre") === k;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (homeHint) homeHint.innerHTML = "按发行年份升序排列 · 当前展示 <b>" + shown + "</b> 条 · 全站共 <b>" + hTotal + "</b> 条";
    });
  }

  /* ---------- 游戏百科页：类型筛选 + 关键词搜索 + 年份升 / 降序 ---------- */
  var wikiRoot = $("#wikiRoot");
  if (wikiRoot) {
    var wTabs = $$("#wikiTabs .tab"), wSections = $$(".genre-section", wikiRoot);
    var wSearch = $("#wikiSearch"), wSort = $("#sortBtn"), wCount = $("#wikiCount"), wHint = $("#wikiHint"), wEmpty = $("#wikiEmpty");
    var wCur = "all", wQ = "", wDesc = false, wNames = {};
    wTabs.forEach(function (t) {
      var em = t.querySelector("em");
      var name = t.textContent;
      if (em) name = name.replace(em.textContent, "");
      wNames[t.getAttribute("data-genre")] = name.replace(/\s+/g, " ").trim();
    });
    function wApply() {
      var q = wQ.toLowerCase(), shown = 0;
      wSections.forEach(function (sec) {
        var okG = wCur === "all" || sec.getAttribute("data-genre") === wCur;
        var grid = $(".grid", sec);
        var cards = grid ? $$(".card", grid) : [];
        cards.sort(function (a, b) {
          var ya = +a.getAttribute("data-year"), yb = +b.getAttribute("data-year");
          if (ya !== yb) return wDesc ? yb - ya : ya - yb;
          return (+a.getAttribute("data-idx")) - (+b.getAttribute("data-idx"));
        });
        var vis = 0;
        cards.forEach(function (c) {
          var ok = okG && (!q || (c.getAttribute("data-q") || "").indexOf(q) > -1);
          c.hidden = !ok;
          if (ok) vis++;
          if (grid) grid.appendChild(c);
        });
        sec.hidden = vis === 0;
        shown += vis;
      });
      if (wCount) wCount.textContent = shown;
      if (wHint) wHint.textContent = (wDesc ? "年份降序" : "年份升序") + " · " + (wCur === "all" ? "全部类型" : (wNames[wCur] || wCur)) + (wQ ? " · 搜索「" + wQ + "」" : "");
      if (wEmpty) wEmpty.hidden = shown !== 0;
      if (wSort) {
        wSort.setAttribute("aria-pressed", wDesc ? "true" : "false");
        wSort.innerHTML = (wDesc ? "年份降序" : "年份升序") + ' <span class="arr">' + (wDesc ? "↓" : "↑") + "</span>";
      }
    }
    function wSetTab(k) {
      wCur = k;
      wTabs.forEach(function (t) {
        var on = t.getAttribute("data-genre") === k;
        t.classList.toggle("on", on);
        t.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
    wTabs.forEach(function (t) {
      t.addEventListener("click", function () {
        wSetTab(t.getAttribute("data-genre"));
        try { history.replaceState(null, "", (wCur === "all" ? location.pathname : "#genre-" + wCur) + location.search); } catch (e) {}
        wApply();
      });
    });
    if (wSearch) {
      wSearch.addEventListener("input", function () { wQ = wSearch.value.trim(); wApply(); });
      wSearch.addEventListener("keydown", function (e) {
        if (e.key === "Escape") { wSearch.value = ""; wQ = ""; wApply(); wSearch.blur(); }
      });
    }
    if (wSort) wSort.addEventListener("click", function () { wDesc = !wDesc; wApply(); });

    var params = {};
    (location.search || "").replace(/^\?/, "").split("&").forEach(function (kv) {
      if (!kv) return;
      var p = kv.split("=");
      try { params[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " ")); } catch (e) {}
    });
    if (params.q) { wQ = params.q; if (wSearch) wSearch.value = params.q; }
    var hm = (location.hash || "").match(/^#genre-([a-z]+)$/);
    if (hm && wNames[hm[1]]) wSetTab(hm[1]);
    window.addEventListener("hashchange", function () {
      var m = (location.hash || "").match(/^#genre-([a-z]+)$/);
      if (m && wNames[m[1]]) {
        wSetTab(m[1]); wApply();
        var sec = document.getElementById("genre-" + m[1]);
        if (sec && sec.scrollIntoView) sec.scrollIntoView();
      } else if (!location.hash) { wSetTab("all"); wApply(); }
    });
    wApply();
  }

  /* ---------- 年份时间线页：按类型筛选 ---------- */
  var timelineRoot = $("#timelineRoot");
  if (timelineRoot) {
    var tlTabs = $$("#tlTabs .tab"), tlCount = $("#tlCount"), tlEmpty = $("#tlEmpty");
    var tlItems = $$(".t-item", timelineRoot), tlRows = $$(".year-row", timelineRoot), tlDecades = $$(".decade", timelineRoot);
    function tlApply(k) {
      var shown = 0;
      tlItems.forEach(function (it) {
        var ok = k === "all" || it.getAttribute("data-genre") === k;
        it.hidden = !ok;
        if (ok) shown++;
      });
      tlRows.forEach(function (row) {
        var vis = $$(".t-item", row).filter(function (it) { return !it.hidden; }).length;
        row.hidden = vis === 0;
        var sm = $(".year-num small", row);
        if (sm) sm.textContent = vis + " 款";
      });
      tlDecades.forEach(function (dec) {
        var vis = $$(".year-row", dec).filter(function (r) { return !r.hidden; }).length;
        dec.hidden = vis === 0;
        var sp = $(".decade-head span", dec);
        if (sp && dec.getAttribute("data-range")) sp.textContent = dec.getAttribute("data-range") + " · " + vis + " 款";
      });
      if (tlCount) tlCount.textContent = shown;
      if (tlEmpty) tlEmpty.hidden = shown !== 0;
    }
    tlTabs.forEach(function (t) {
      t.addEventListener("click", function () {
        tlTabs.forEach(function (x) {
          var on = x === t;
          x.classList.toggle("on", on);
          x.setAttribute("aria-selected", on ? "true" : "false");
        });
        tlApply(t.getAttribute("data-genre"));
      });
    });
  }
})();
