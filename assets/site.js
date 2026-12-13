(function () {
  "use strict";
  var K = window.KADE || {};
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || /[?&]static/.test(location.search);
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return "€" + n; };

  // ---------- меню ----------
  var menu = $("#menu");
  $$(".burger").forEach(function (b) {
    function set(open) {
      menu.classList.toggle("open", open); b.setAttribute("aria-expanded", open);
      document.body.classList.toggle("lock", open);
      $$(".burger").forEach(function (x) { x.setAttribute("aria-expanded", open); });
      if (open) { var a = $("a", menu); a && a.focus(); } else { var vis = $$(".burger").filter(function (x) { var r = x.getBoundingClientRect(); return x.offsetParent !== null && getComputedStyle(x).visibility !== "hidden" && r.bottom > 0 && r.top < window.innerHeight; })[0]; if (vis) vis.focus(); else if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
    }
    b.addEventListener("click", function () { set(!menu.classList.contains("open")); });
    $(".menu__close").addEventListener("click", function () { set(false); });
    document.addEventListener("keydown", function (e) {
      if (!menu.classList.contains("open")) return;
      if (e.key === "Escape") { set(false); return; }
      if (e.key === "Tab") { var f = $$("a[href],button", menu).filter(function (x) { return !x.disabled && x.offsetParent !== null; }); if (!f.length) return; var fi = f[0], la = f[f.length - 1]; if (e.shiftKey && (document.activeElement === fi || !menu.contains(document.activeElement))) { la.focus(); e.preventDefault(); } else if (!e.shiftKey && (document.activeElement === la || !menu.contains(document.activeElement))) { fi.focus(); e.preventDefault(); } }
    });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { menu.classList.remove("open"); document.body.classList.remove("lock"); }); });
    window.addEventListener("scroll", function () { if (menu.classList.contains("open") && window.scrollY > 40) set(false); }, { passive: true });
  });
  // burger в шапке главной лежит над меню
  var bh = $(".hsub .burger"); if (bh) { bh.style.position = "relative"; bh.style.zIndex = 70; }

  var fb2 = $(".bar--float");
  if (fb2) { var onS = function () { fb2.classList.toggle("show", window.scrollY > window.innerHeight * 0.7); }; window.addEventListener("scroll", onS, { passive: true }); onS(); }

  var ob = $("#openNow");
  if (ob) {
    var bd = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Brussels" })), dy = bd.getDay();
    var hrs = dy === 1 ? "Closed today" : dy === 4 ? "Open today<br>10:00–21:00" : "Open today<br>10:00–18:00";
    ob.innerHTML = '<span class="dot"></span>' + hrs;
  }
  if (!/tickets\.html$/.test(location.pathname)) {
    var cf = document.createElement("a"); cf.className = "cta-fix"; var lg = $(".bar__logo, .hero__logo"); var rt = lg ? (lg.getAttribute("href") || "").replace("index.html", "") : ""; cf.href = rt + "tickets.html"; cf.innerHTML = 'Book tickets<span>From €16</span>'; document.body.appendChild(cf);
    var tg = function () { cf.classList.toggle("show", window.scrollY > window.innerHeight * 0.8); }; window.addEventListener("scroll", tg, { passive: true }); tg();
  }

  // ---------- появление блоков ----------
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (el) { io.observe(el); });
    var skipPast = function () { if (window.scrollY < 20) return; $$(".rv").forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight) { el.style.transition = "none"; el.classList.add("in"); } }); };
    window.addEventListener("load", skipPast); skipPast();
    var sc = $(".dark__sculpt");
    if (sc) new IntersectionObserver(function (es, o) { es.forEach(function (e) { if (e.isIntersecting) { sc.classList.add("in"); o.disconnect(); } }); }, { rootMargin: "100px" }).observe(sc);
  } else { $$(".rv").forEach(function (el) { el.classList.add("in"); }); var s2 = $(".dark__sculpt"); if (s2) s2.classList.add("in"); }

  // ---------- герой: знак и картинка ----------
  var hero = $(".hero");
  if (hero) {
    requestAnimationFrame(function () { hero.classList.add("go"); });
    var g = window.gsap;
    if (g && !reduce) {
      var lp = $$(".hero__logo .lp");
      g.from(".hero__logo", { scale: 1.03, duration: 1.4, ease: "expo.out", transformOrigin: "50% 100%" });
      g.from(lp, { y: 120, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.06, delay: 0.1 });
      g.from(".hsub > *", { y: 20, opacity: 0, duration: 0.8, ease: "power2.out", stagger: 0.1, delay: 0.55 });
      g.from(".hero__l > *", { y: 20, opacity: 0, duration: 0.8, ease: "power2.out", stagger: 0.15, delay: 0.6 });
      g.from(".hero__r > *", { y: 20, opacity: 0, duration: 0.8, ease: "power2.out", stagger: 0.15, delay: 0.9 });
    }
  }

  // ---------- тёмная секция: главы + «песок» ----------
  var sand = $("#sand");
  if (sand) {
    var imgs = $$("img", sand), list = $$("#chap a"), cur = 2, busy = null, timer = null, cnt = $("#cnt span");
    var NS = "http://www.w3.org/2000/svg";
    function mkFilter(id) {
      var s = document.createElementNS(NS, "svg"); s.setAttribute("width", 0); s.setAttribute("height", 0); s.style.position = "absolute";
      s.innerHTML = '<filter id="' + id + '" x="-30%" y="-30%" width="160%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="1.8" numOctaves="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G" result="d"/><feOffset in="d" dx="0" dy="0" result="o"/><feGaussianBlur in="o" stdDeviation="0"/></filter>';
      document.body.appendChild(s); return s.querySelector("filter");
    }
    var fIn = mkFilter("sandIn"), fOut = mkFilter("sandOut");
    function setF(f, scale, dx, dy, blur) {
      f.querySelector("feDisplacementMap").setAttribute("scale", scale); var o = f.querySelector("feOffset"); o.setAttribute("dx", dx); o.setAttribute("dy", dy);
      f.querySelector("feGaussianBlur").setAttribute("stdDeviation", blur);
    }
    function show(n, instant) {
      if (n === cur && !instant) return;
      var from = imgs[cur], to = imgs[n]; cur = n;
      list.forEach(function (a, i) { a.classList.toggle("on", i === n); });
      $("#chlabel").textContent = "Chapter 0" + (n + 1);
      if (cnt) cnt.style.transform = "translateY(-" + (n * 100 / list.length) + "%)";
      if (instant || reduce) { imgs.forEach(function (im, i) { im.hidden = i !== n; im.style.opacity = ""; im.style.filter = ""; }); return; }
      if (busy) { cancelAnimationFrame(busy); imgs.forEach(function (im, i) { if (i !== n && im !== from) im.hidden = true; }); }
      to.hidden = false; to.style.filter = "url(#sandIn)"; from.style.filter = "url(#sandOut)";
      var t0 = null, dur = 900;
      function step(t) {
        if (!t0) t0 = t; var p = Math.min(1, (t - t0) / dur);
        var pi = 1 - Math.pow(1 - p, 4), po = Math.pow(p, 3);
        setF(fOut, po * 150, -30 * po, 120 * po, 6 * po); from.style.opacity = Math.max(0, 1 - po * 1.2);
        setF(fIn, (1 - pi) * 150, 30 * (1 - pi), -80 * (1 - pi), 6 * (1 - pi)); to.style.opacity = Math.min(1, pi * 1.2);
        if (p < 1) busy = requestAnimationFrame(step); else { from.hidden = true; from.style.filter = to.style.filter = ""; from.style.opacity = to.style.opacity = ""; busy = null; }
      }
      to.style.opacity = 0; busy = requestAnimationFrame(step);
    }
    list.forEach(function (a, i) {
      a.addEventListener("mouseenter", function () { show(i); });
      a.addEventListener("focus", function () { show(i); });
    });
    // автопрокрутки нет (правило проекта: без автодвижения): главу меняют наведение, фокус, касание и жест колеса
    var panel = $(".panel");
    // тачскрин: первое касание выбирает главу, второе открывает коллекцию
    if (window.matchMedia("(hover: none)").matches) {
      var was = cur; // касание сначала эмулирует наведение, поэтому текущую главу запоминаем до него
      list.forEach(function (a, i) {
        a.addEventListener("pointerdown", function () { was = cur; });
        a.addEventListener("click", function (e) { if (i !== was) { e.preventDefault(); show(i); was = i; } });
      });
    }
    // один жест = одна глава: шаг по первому событию после паузы >= 200 мс, инерция тачпада игнорируется;
    // отвечает только на горизонтальный жест, обычная вертикальная прокрутка страницы не перехватывается
    var lastWheel = 0;
    panel.addEventListener("wheel", function (e) {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
      var n = cur + (e.deltaX > 0 ? 1 : -1), now = performance.now(), fresh = now - lastWheel > 200;
      lastWheel = now;
      if (n < 0 || n >= imgs.length) return;
      e.preventDefault();
      if (fresh) show(n);
    }, { passive: false });
    show(cur, true);
  }

  // ---------- фильтры (выставки, коллекция, события) ----------
  function filterGroup(group, items, attr, label) {
    var cur = "all";
    function apply() {
      var n = 0;
      items.forEach(function (it) { var ok = cur === "all" || it.getAttribute(attr) === cur; it.hidden = !ok; if (ok) n++; });
      $$("button", group).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === cur); });
      return n;
    }
    $$("button", group).forEach(function (b) { b.addEventListener("click", function () { cur = b.dataset.f; if (onchange) onchange(apply()); }); });
    var onchange = null;
    return { set: function (v) { cur = v; }, get: function () { return cur; }, apply: apply, on: function (f) { onchange = f; } };
  }
  var ext = $("#extabs");
  if (ext) {
    var fe = filterGroup(ext, $$("#exgrid .xcard"), "data-status"), en = $("#exn");
    fe.on(function (n) { en.textContent = n + (n === 1 ? " exhibition" : " exhibitions"); history.replaceState(null, "", fe.get() === "all" ? location.pathname : "#" + fe.get()); });
    var h = location.hash.replace("#", ""); if (["now", "soon", "past"].indexOf(h) > -1) fe.set(h);
    en.textContent = fe.apply() + " exhibitions";
  }
  var cg = $("#wgrid");
  if (cg) {
    var cards = $$(".wc", cg), st = { medium: "all", period: "all" };
    function capply() {
      var n = 0;
      cards.forEach(function (c) { var ok = (st.medium === "all" || c.dataset.medium === st.medium) && (st.period === "all" || c.dataset.period === st.period); c.hidden = !ok; if (ok) n++; });
      $$("#cf1 button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === st.medium); });
      $$("#cf2 button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.f === st.period); });
      $("#cn").textContent = n + (n === 1 ? " work" : " works"); $("#cempty").hidden = n > 0;
      var q = []; if (st.medium !== "all") q.push("medium=" + encodeURIComponent(st.medium)); if (st.period !== "all") q.push("period=" + encodeURIComponent(st.period));
      history.replaceState(null, "", location.pathname + (q.length ? "?" + q.join("&") : ""));
    }
    $$("#cf1 button").forEach(function (b) { b.addEventListener("click", function () { st.medium = b.dataset.f; capply(); }); });
    $$("#cf2 button").forEach(function (b) { b.addEventListener("click", function () { st.period = b.dataset.f; capply(); }); });
    $("#creset").addEventListener("click", function () { st.medium = st.period = "all"; capply(); });
    var qs = new URLSearchParams(location.search); if (qs.get("medium")) st.medium = qs.get("medium"); if (qs.get("period")) st.period = qs.get("period"); capply();
  }
  var evt = $("#evtabs");
  if (evt) { var fv = filterGroup(evt, $$("#evlist .ev"), "data-type"), evn = $("#evn"); fv.on(function (n) { evn.textContent = n + (n === 1 ? " event" : " events"); }); evn.textContent = fv.apply() + " events"; }

  // ---------- Look closer: просмотр работы ----------
  function Viewer(root, w, opts) {
    opts = opts || {};
    var stage = $(".vw__stage", root), pan = $(".vw__pan", root), tools = $(".vw__tools", root), spotsUl = $(".vw__spots", root), cap = $(".vw__cap", root);
    var hs = $$(".hs", root), scale = 1, tx = 0, ty = 0, MAX = 3, drag = null, pointers = {}, pinch = null;
    $$("[hidden]", tools.parentNode).forEach(function (e) { if (e === tools || e === spotsUl) e.hidden = false; });
    hs.forEach(function (b) { b.hidden = false; });
    var fb = $(".vw__fallback", root); if (fb) fb.hidden = true;
    function dims() { return { w: stage.clientWidth, h: stage.clientHeight }; }
    function clamp() { var d = dims(); tx = Math.min(0, Math.max(d.w - d.w * scale, tx)); ty = Math.min(0, Math.max(d.h - d.h * scale, ty)); }
    function apply(anim) {
      clamp(); pan.classList.toggle("anim", !!anim && !reduce);
      pan.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
      stage.classList.toggle("z", scale > 1.01); stage.style.touchAction = scale > 1.01 ? "none" : "pan-y";
      hs.forEach(function (b) { b.style.transform = "scale(" + 1 / scale + ")"; });
      var rb = $('[data-a="reset"]', tools); if (rb) rb.disabled = scale <= 1.01 && tx === 0 && ty === 0;
    }
    function zoomAt(ns, cx, cy, anim) {
      ns = Math.max(1, Math.min(MAX, ns)); var k = ns / scale;
      tx = cx - (cx - tx) * k; ty = cy - (cy - ty) * k; scale = ns; apply(anim);
    }
    function focusSpot(k) {
      var s = w.spots[k], d = dims(); var ns = 2.6; scale = ns;
      tx = d.w / 2 - (s[0] / 100) * d.w * ns; ty = d.h / 2 - (s[1] / 100) * d.h * ns; apply(true);
      hs.forEach(function (b, i) { b.setAttribute("aria-pressed", i === k); });
      $$("button", spotsUl).forEach(function (b, i) { b.setAttribute("aria-pressed", i === k); });
      cap.innerHTML = "<h3>" + (k + 1) + ". " + s[2] + "</h3><p>" + s[3] + "</p>";
      var rr = stage.getBoundingClientRect(); if (rr.top < 0 || rr.bottom > window.innerHeight) stage.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
    }
    function reset() {
      scale = 1; tx = ty = 0; apply(true);
      hs.forEach(function (b) { b.setAttribute("aria-pressed", "false"); }); $$("button", spotsUl).forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
      cap.innerHTML = "<h3>Look closer</h3><p>Choose a numbered detail to zoom in on it.</p>";
    }
    hs.forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); focusSpot(+b.dataset.k); }); });
    $$("button", spotsUl).forEach(function (b) { b.addEventListener("click", function () { focusSpot(+b.dataset.k); }); });
    tools.addEventListener("click", function (e) {
      var a = e.target.closest("button"); if (!a) return; var d = dims();
      if (a.dataset.a === "in") zoomAt(scale * 1.5, d.w / 2, d.h / 2, true);
      if (a.dataset.a === "out") { zoomAt(scale / 1.5, d.w / 2, d.h / 2, true); if (scale <= 1.01) reset(); }
      if (a.dataset.a === "reset") reset();
    });
    stage.addEventListener("click", function (e) { if (e.target.closest(".hs") || drag && drag.moved) return; if (scale <= 1.01) { var r = stage.getBoundingClientRect(); zoomAt(2, e.clientX - r.left, e.clientY - r.top, true); } });
    stage.addEventListener("wheel", function (e) { if (!e.ctrlKey && scale <= 1.01) return; e.preventDefault(); var r = stage.getBoundingClientRect(); zoomAt(scale * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    stage.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".hs")) return; stage.setPointerCapture(e.pointerId); pointers[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pointers);
      if (ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: scale }; drag = null; }
      else drag = { x: e.clientX, y: e.clientY, tx: tx, ty: ty, moved: false };
    });
    stage.addEventListener("pointermove", function (e) {
      if (!pointers[e.pointerId]) return; pointers[e.pointerId] = [e.clientX, e.clientY];
      var ids = Object.keys(pointers);
      if (pinch && ids.length === 2) { var a = pointers[ids[0]], b = pointers[ids[1]], r = stage.getBoundingClientRect(); zoomAt(pinch.s * Math.hypot(a[0] - b[0], a[1] - b[1]) / pinch.d, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); return; }
      if (drag && scale > 1.01) { var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; stage.classList.add("drag"); } tx = drag.tx + dx; ty = drag.ty + dy; apply(); }
    });
    function up(e) { delete pointers[e.pointerId]; if (Object.keys(pointers).length < 2) pinch = null; stage.classList.remove("drag"); setTimeout(function () { drag = null; }, 0); }
    stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
    stage.addEventListener("keydown", function (e) {
      var d = dims(), s = 60;
      if (e.key === "+" || e.key === "=") { zoomAt(scale * 1.5, d.w / 2, d.h / 2, true); e.preventDefault(); }
      else if (e.key === "-") { zoomAt(scale / 1.5, d.w / 2, d.h / 2, true); e.preventDefault(); }
      else if (e.key === "0") reset();
      else if (scale > 1.01 && /Arrow/.test(e.key)) { if (e.key === "ArrowLeft") tx += s; if (e.key === "ArrowRight") tx -= s; if (e.key === "ArrowUp") ty += s; if (e.key === "ArrowDown") ty -= s; apply(); e.preventDefault(); }
    });
    window.addEventListener("resize", function () { reset(); });
    apply();
    return { reset: reset };
  }
  var vp = $("[data-viewer-page]");
  if (vp) { var w0 = K.works.filter(function (x) { return x.id === vp.dataset.viewerPage; })[0]; if (w0) Viewer(vp, w0); }

  // полноэкранный просмотр из сетки коллекции и из героя
  var dlg = null, curW = 0, lastFocus = null;
  function openWork(id) {
    var idx = -1; K.works.forEach(function (x, i) { if (x.id === id) idx = i; }); if (idx < 0) return;
    var w = K.works[idx]; curW = idx; var wasOpen = dlg && dlg.classList.contains("open"); if (!wasOpen) lastFocus = document.activeElement;
    try { if (!wasOpen) history.pushState({ w: 1 }, "", "?work=" + id); else history.replaceState({ w: 1 }, "", "?work=" + id); } catch (er) {}
    if (!dlg) { dlg = document.createElement("div"); dlg.className = "dlg"; dlg.setAttribute("role", "dialog"); dlg.setAttribute("aria-modal", "true"); dlg.setAttribute("aria-label", "Look closer"); document.body.appendChild(dlg); }
    var base = document.querySelector('link[rel="stylesheet"]').getAttribute("href").replace("assets/site.css", "");
    var src = base + "assets/img/works/" + w.id + "-960.webp", src2 = base + "assets/img/works/" + w.id + "-1600.webp";
    dlg.innerHTML = '<div class="dlg__bar"><span>' + (idx + 1) + " / " + K.works.length + '</span><div><button type="button" data-p aria-label="Previous work">←</button><button type="button" data-n aria-label="Next work">→</button><a href="' + base + "works/" + w.id + '.html">Open page</a><button type="button" data-x>Close</button></div></div>' +
      '<section class="vw"><div class="vw__stage" tabindex="0" aria-label="Artwork image. Press plus to zoom."><div class="vw__pan"><img src="' + src2 + '" srcset="' + src + " 960w, " + src2 + ' 1600w" sizes="(min-width:960px) 58vw, 100vw" alt="' + w.title.replace(/"/g, "&quot;") + " by " + w.artist + '">' +
      w.spots.map(function (s, k) { return '<button class="hs" type="button" style="left:' + s[0] + "%;top:" + s[1] + '%" aria-label="Detail ' + (k + 1) + ": " + s[2] + '" aria-pressed="false" data-k="' + k + '"><i>' + (k + 1) + "</i></button>"; }).join("") + "</div></div>" +
      '<div class="vw__ui"><h2>' + w.title + '</h2><p class="vw__by">' + w.artist + ", " + w.year + " · " + w.medium + '</p><p class="vw__txt">' + w.text + "</p>" +
      '<div class="vw__tools" role="group" aria-label="Zoom controls"><button type="button" data-a="in" aria-label="Zoom in">+</button><button type="button" data-a="out" aria-label="Zoom out">−</button><button type="button" data-a="reset">Reset</button></div>' +
      '<ul class="vw__spots">' + w.spots.map(function (s, k) { return '<li><button type="button" data-k="' + k + '" aria-pressed="false"><i>' + (k + 1) + "</i>" + s[2] + "</button></li>"; }).join("") + "</ul>" +
      '<div class="vw__cap" aria-live="polite"><h3>Look closer</h3><p>Choose a numbered detail to zoom in on it.</p></div>' +
      '<dl class="vw__meta"><div><dt>Materials</dt><dd>' + w.materials + "</dd></div><div><dt>Size</dt><dd>" + w.size + "</dd></div><div><dt>Accession</dt><dd>" + w.acc + "</dd></div><div><dt>Medium</dt><dd>" + w.medium + "</dd></div></dl></div></section>";
    dlg.classList.add("open"); document.body.classList.add("lock"); dlg.scrollTop = 0;
    Viewer(dlg, w);
    $("[data-x]", dlg).addEventListener("click", function () { closeWork(); });
    $("[data-p]", dlg).addEventListener("click", function () { openWork(K.works[(curW + K.works.length - 1) % K.works.length].id); });
    $("[data-n]", dlg).addEventListener("click", function () { openWork(K.works[(curW + 1) % K.works.length].id); });
    $("[data-x]", dlg).focus();
  }
  function closeWork(fromPop) { if (!dlg) return; if (fromPop !== true && history.state && history.state.w) { history.back(); return; } dlg.classList.remove("open"); document.body.classList.remove("lock"); dlg.innerHTML = ""; if (lastFocus) lastFocus.focus(); }
  (function () { var m = /[?&]work=(w\d+)/.exec(location.search); if (m) setTimeout(function () { openWork(m[1]); try { history.replaceState({ w: 1 }, "", "?work=" + m[1]); } catch (er) {} }, 0); })();
  window.addEventListener("popstate", function () { if (dlg && dlg.classList.contains("open")) closeWork(true); });
  document.addEventListener("keydown", function (e) {
    if (!dlg || !dlg.classList.contains("open")) return;
    if (e.key === "Escape") closeWork();
    else if (e.key === "ArrowLeft" && e.target.tagName !== "DIV") $("[data-p]", dlg).click();
    else if (e.key === "ArrowRight" && e.target.tagName !== "DIV") $("[data-n]", dlg).click();
    else if (e.key === "Tab") { var f = $$("button,a[href]", dlg).filter(function (x) { return !x.disabled; }); if (!f.length) return; var fi = f[0], la = f[f.length - 1]; if (e.shiftKey && document.activeElement === fi) { la.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === la) { fi.focus(); e.preventDefault(); } }
  });
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-work]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (window.innerWidth < 600 && a.classList.contains("wc")) return; // на телефоне сетка ведёт на страницу работы
    e.preventDefault(); openWork(a.dataset.work);
  });

  // ---------- общие формы ----------
  function setErr(fld, msg) {
    var f = fld.closest(".fld"); if (!f) return; f.classList.toggle("err", !!msg); var em = $(".em", f); if (em) em.textContent = msg || "";
    fld.setAttribute("aria-invalid", msg ? "true" : "false");
  }
  var EMAIL = /^[^\s@.][^\s@]*@([^\s@.]+\.)+[^\s@.]{2,}$/;
  function vName(i) { var v = i.value.trim(); if (!v) return "Enter your full name."; if (v.length < 2) return "The name is too short."; return ""; }
  function vMail(i) { var v = i.value.trim(); if (!v) return "Enter your email address."; if (!EMAIL.test(v)) return "Enter an address like name@example.com."; return ""; }
  function vPhone(i) { var v = i.value.trim(); if (!v) return ""; if (!/^\+?[0-9 ()\-]{7,18}$/.test(v)) return "Use digits, spaces and + only, for example +32 3 555 01 40."; return ""; }
  function live(i, fn) { i.addEventListener("blur", function () { setErr(i, fn(i)); }); i.addEventListener("input", function () { if (i.closest(".fld").classList.contains("err")) setErr(i, fn(i)); }); }
  function ref() { var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "KD-"; for (var i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }

  // ---------- события ----------
  $$("[data-res]").forEach(function (b) {
    var box = $("#f-" + b.dataset.res), form = $("form", box), done = $(".done__t", box);
    b.addEventListener("click", function () { var o = box.hidden; box.hidden = !o; b.setAttribute("aria-expanded", o); if (o) $("input", form).focus(); });
    $("[data-cancel]", form).addEventListener("click", function () { box.hidden = true; b.setAttribute("aria-expanded", "false"); b.focus(); });
    var n = $('[name="name"]', form), m = $('[name="email"]', form); live(n, vName); live(m, vMail);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var a = vName(n), c = vMail(m); setErr(n, a); setErr(m, c); if (a || c) { (a ? n : m).focus(); return; }
      var q = $('[name="n"]', form).value, ev = K.events.filter(function (x) { return x.id === b.dataset.res; })[0];
      form.hidden = true; done.hidden = false; done.innerHTML = "<strong>Reserved: " + q + (q === "1" ? " place" : " places") + ".</strong> " + ref() + " · " + ev.title + ". A confirmation would be sent to " + m.value.trim().replace(/</g, "&lt;") + ". Demo: nothing was sent.";
      b.textContent = "Reserved"; b.disabled = true;
    });
  });

  // ---------- членство ----------
  var mf = $("#mform");
  if (mf) {
    var mn = $("#mn"), me = $("#me"), mc = $('[name="terms"]', mf);
    live(mn, vName); live(me, vMail);
    $$("[data-tier]").forEach(function (b) { b.addEventListener("click", function () { $("#mt").value = b.dataset.tier; location.hash = "join"; mn.focus({ preventScroll: true }); $("#join").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); }); });
    mf.addEventListener("submit", function (e) {
      e.preventDefault(); mc.addEventListener("change", function () { $("#mce").style.display = mc.checked ? "none" : "block"; });
      var a = vName(mn), c = vMail(me); setErr(mn, a); setErr(me, c); var t = !mc.checked; $("#mce").style.display = t ? "block" : "none"; $("#mc").classList.toggle("err", t);
      if (a || c || t) { (a ? mn : c ? me : mc).focus(); return; }
      var sel = $("#mt").selectedOptions[0].textContent;
      mf.hidden = true; var d = $("#mdone"); d.hidden = false; $("#mdt").textContent = sel + ". Your card would be sent to " + me.value.trim() + ". Reference " + ref() + "."; d.focus();
    });
  }

  // ---------- часы: подсветить сегодня ----------
  var hrs = $("#hrs");
  if (hrs) { var dn = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][new Date().getDay()]; var tr = $('tr[data-d="' + dn + '"]', hrs); if (tr) tr.classList.add("today"); }

  // ---------- билеты ----------
  var tk = $("#tk");
  if (tk) {
    var S = { step: 1, date: null, slot: null, qty: {} }, T = K.tickets;
    var MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    function closed(d) { var m = d.getMonth(), day = d.getDate(); return d.getDay() === 1 || (m === 11 && day === 25) || (m === 0 && day === 1); }
    function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0); }
    function hoursOf(d) { var g = d.getDay(); return g === 4 ? [10, 21] : g === 6 ? [10, 19] : [10, 18]; }
    function slotsOf(d) {
      var h = hoursOf(d), out = [], t;
      for (t = h[0] * 60; t <= (h[1] - 1) * 60; t += 30) {
        var lab = ("0" + Math.floor(t / 60)).slice(-2) + ":" + (t % 60 ? "30" : "00");
        var used = hash(iso(d) + lab) % 46, left = Math.max(0, 40 - used - (t < 600 ? 4 : 0));
        if (d.getDay() === 4 && t >= 1080) { left = Math.max(0, 40 - hash(iso(d) + lab) % 30); }
        out.push({ t: lab, left: left, late: d.getDay() === 4 && t >= 1080 });
      }
      return out;
    }
    var cal = $("#cal"), today = new Date(); today.setHours(12, 0, 0, 0);
    var html = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(function (x) { return '<span class="cal__h">' + x + "</span>"; }).join(""), lastM = -1;
    var first = new Date(today); var offs = (first.getDay() + 6) % 7;
    for (var z = 0; z < offs; z++) html += '<span class="cal__gap"></span>';
    for (var n = 0; n < 35; n++) {
      var d = new Date(today); d.setDate(today.getDate() + n);
      if (d.getMonth() !== lastM && n > 0 && false) { lastM = d.getMonth(); }
      var dis = closed(d);
      html += '<button type="button" data-w="' + d.toLocaleDateString("en-GB", { weekday: "short" }) + '" data-d="' + iso(d) + '" aria-pressed="false"' + (dis ? " disabled" : "") + ' aria-label="' + d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + (dis ? ", closed" : "") + '">' + d.getDate() + "<small>" + (n === 0 || d.getDate() === 1 ? MON[d.getMonth()].slice(0, 3) : dis ? "Closed" : (d.getDay() === 4 ? "Late" : "")) + "</small></button>";
    }
    cal.innerHTML = html;
    function dateOf(s) { return new Date(s + "T12:00:00"); }
    function total() { var s = 0; T.forEach(function (t) { s += t.price * (S.qty[t.id] || 0); }); var d = S.date && dateOf(S.date); if (d && S.slot && S.slot.late) s = Math.round(s / 2); return s; }
    function count() { var s = 0; T.forEach(function (t) { s += S.qty[t.id] || 0; }); return s; }
    function qtxt() { var a = []; T.forEach(function (t) { if (S.qty[t.id]) a.push(S.qty[t.id] + " × " + t.name); }); return a.join(", ") || "None"; }
    function summary() {
      $("#sd").textContent = S.date ? dateOf(S.date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "Not chosen";
      $("#st").textContent = S.slot ? S.slot.t + (S.slot.late ? " (Thursday evening)" : "") : "Not chosen"; $("#sq").textContent = qtxt();
      $("#stot").textContent = $("#btot").textContent = money(total());
      var ok = S.step === 1 ? !!S.date : S.step === 2 ? !!S.slot : S.step === 3 ? count() > 0 : true;
      $("#next").disabled = $("#bnext").disabled = !ok;
    }
    function go(n) {
      S.step = n;
      for (var i = 1; i <= 5; i++) { var s = $("#s" + i); if (s) s.hidden = i !== n; }
      $$("#steps li").forEach(function (li, i) { li.className = i + 1 === n ? "on" : i + 1 < n ? "fin" : ""; });
      $("#nav1").hidden = n >= 4; $("#tkbar").hidden = n >= 4; $("#back").hidden = n === 1;
      $("#next").textContent = $("#bnext").textContent = n === 3 ? "Continue to details" : "Continue";
      summary(); var h = $("#s" + n + " h2"); h && h.setAttribute("tabindex", "-1"); h && h.focus({ preventScroll: false });
    }
    function buildSlots() {
      var d = dateOf(S.date), sl = slotsOf(d); $("#s2sub").textContent = d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) + ". Last entry one hour before closing.";
      var h = "", late = false;
      sl.forEach(function (x, i) {
        if (x.late && !late) { late = true; h += "<h3>Thursday evening · half price</h3>"; } if (i === 0) h += "<h3>Daytime</h3>";
        h += '<button type="button" data-t="' + x.t + '" aria-pressed="false"' + (x.left ? "" : " disabled") + ">" + x.t + "<small" + (x.left && x.left < 9 ? ' class="low"' : "") + ">" + (x.left ? (x.left < 9 ? x.left + " left" : "Available") : "Sold out") + "</small></button>";
      });
      $("#slots").innerHTML = h; S.slotList = sl;
      var now = new Date(), isToday = d.toDateString() === now.toDateString();
      $$("#slots button").forEach(function (b) { var tt = b.dataset.t.split(":"); if (isToday && (+tt[0] * 60 + +tt[1]) <= now.getHours() * 60 + now.getMinutes()) { b.disabled = true; $("small", b).textContent = "Passed"; }
        if (S.slot && S.slot.t === b.dataset.t && !b.disabled) b.setAttribute("aria-pressed", "true"); });
      if (S.slot && !$$("#slots button").some(function (b) { return b.getAttribute("aria-pressed") === "true"; })) S.slot = null;
    }
    cal.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return; S.date = b.dataset.d; S.slot = null;
      $$("button", cal).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); summary();
    });
    $("#slots").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return; S.slot = S.slotList.filter(function (x) { return x.t === b.dataset.t; })[0];
      $$("#slots button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); summary();
    });
    $("#tt").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var li = b.closest("li"), id = li.dataset.id, d = +b.dataset.d, v = (S.qty[id] || 0) + d;
      if (v < 0 || (d > 0 && count() >= 10)) return; S.qty[id] = v; $("output", li).textContent = v;
      $$("li", $("#tt")).forEach(function (l) { var q = S.qty[l.dataset.id] || 0; $('[data-d="-1"]', l).disabled = q === 0; $('[data-d="1"]', l).disabled = count() >= 10; });
      $("#e3").hidden = true; summary();
    });
    function next() {
      if (S.step === 1 && S.date) { buildSlots(); go(2); }
      else if (S.step === 2 && S.slot) go(3);
      else if (S.step === 3) {
        var adults = (S.qty.adult || 0) + (S.qty.concession || 0) + (S.qty.family || 0);
        if (!adults && (S.qty.under19 || 0) > 0) { var e3 = $("#e3"); e3.hidden = false; $(".em", e3).textContent = "Add at least one adult, concession or family ticket to go with the under-19 tickets."; return; }
        go(4);
      }
    }
    $("#next").addEventListener("click", next); $("#bnext").addEventListener("click", next);
    $("#back").addEventListener("click", function () { go(S.step - 1); });
    $("[data-back]").addEventListener("click", function () { go(3); });
    var tn = $("#tn"), te = $("#te"), tp = $("#tp"), tcb = $('[name="terms"]', $("#tkform")); tcb.addEventListener("change", function () { var el = $("#tce"); if (el) el.style.display = tcb.checked ? "none" : "block"; });
    live(tn, vName); live(te, vMail); live(tp, vPhone);
    $("#tkform").addEventListener("submit", function (e) {
      e.preventDefault(); var a = vName(tn), c = vMail(te), p = vPhone(tp), t = !tcb.checked;
      setErr(tn, a); setErr(te, c); setErr(tp, p); $("#tce").style.display = t ? "block" : "none"; $("#tc").classList.toggle("err", t);
      if (a || c || p || t) { (a ? tn : c ? te : p ? tp : tcb).focus(); return; }
      var code = ref(), d = dateOf(S.date); go(5); S.code = code; $("#ref").textContent = code;
      $("#s5t").textContent = count() + (count() === 1 ? " ticket" : " tickets") + " for " + d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) + " at " + S.slot.t + ". Total " + money(total()) + ". Confirmation for " + tn.value.trim() + " would go to " + te.value.trim() + ".";
      $("#s5").focus();
    });
    $("#ics").addEventListener("click", function (e) {
      e.preventDefault(); var t = S.slot.t.split(":"), d = dateOf(S.date), p = function (n) { return ("0" + n).slice(-2); };
      var st = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "T" + t[0] + t[1] + "00", en = d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "T" + p(+t[0] + 2) + t[1] + "00";
      var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Kade//Demo//EN", "BEGIN:VEVENT", "UID:" + S.code + "@kade.example", "DTSTAMP:" + st, "DTSTART;TZID=Europe/Brussels:" + st, "DTEND;TZID=Europe/Brussels:" + en, "SUMMARY:Visit to Kade Museum (demo)", "LOCATION:14 Pakhuis Quay\\, Antwerp", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" })); a.download = "kade-visit.ics"; document.body.appendChild(a); a.click(); a.remove();
    });
    $("#again").addEventListener("click", function () { location.reload(); });
    $("#tkform").hidden = false; summary();
    $("#tkbar").hidden = false;
  }
})();

/* ---------- согласие на cookies и карта Google (карта грузится только после согласия) ---------- */
(function () {
  'use strict';
  var KEY = 'kade-consent';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var mem = null;
  function get() { try { var v = localStorage.getItem(KEY); return v ? JSON.parse(v) : mem; } catch (e) { return mem; } }
  function set(v) { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* приватный режим */ } }
  var pl = $('a[href*="privacy.html"]'), base = pl ? pl.getAttribute('href').replace(/privacy\.html.*$/, '') : '';

  // баннер на каждой странице сайта
  var bar = $('[data-consent-bar]');
  if (!bar) {
    bar = document.createElement('div');
    bar.className = 'gm-bar'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-labelledby', 'gm-bar-t'); bar.setAttribute('data-consent-bar', ''); bar.hidden = true;
    bar.innerHTML = '<p id="gm-bar-t"><strong>Cookies.</strong> The site works without them. Maps and&nbsp;other embedded content come from Google and&nbsp;set their own cookies. <a href="' + base + 'privacy.html#cookies">Details</a></p><div class="gm-bar__b"><button class="gm-b gm-b--ghost" type="button" data-consent="necessary">Necessary only</button><button class="gm-b" type="button" data-consent="all">Accept all</button></div>';
    document.body.appendChild(bar);
  }

  // «Cookie settings» в подвале: после последней ссылки на политику конфиденциальности в каждом блоке подвала
  if (!$('[data-consent-open]')) {
    var done = [];
    $$('footer a[href*="privacy.html"], .sheet__sm a[href*="privacy.html"]').forEach(function (a) {
      var host = a.closest('footer, .sheet__sm'); if (!host) return;
      var group = $$('a[href*="privacy.html"]', host), last = group[group.length - 1];
      if (a !== last || done.indexOf(host) > -1) return; done.push(host);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'gm-cs'; b.setAttribute('data-consent-open', ''); b.textContent = 'Cookie settings';
      var li = a.closest('li');
      if (li) { var n = document.createElement('li'); n.appendChild(b); li.parentNode.insertBefore(n, li.nextSibling); }
      else { a.parentNode.insertBefore(b, a.nextSibling); if (a.parentNode.tagName === 'P' && /·/.test(a.parentNode.textContent)) a.parentNode.insertBefore(document.createTextNode(' · '), b); }
    });
  }

  function mapSrc(m) { return 'https://www.google.com/maps?q=' + encodeURIComponent(m.getAttribute('data-gmap-q')) + '&output=embed'; }
  function sync() {
    var c = get(), on = !!(c && c.maps);
    bar.hidden = !!c;
    $$('[data-gmap]').forEach(function (m) {
      var frame = $('[data-gmap-frame]', m), ph = $('[data-gmap-ph]', m), f = $('iframe', frame);
      if (on) {
        if (f && f.getAttribute('src') !== mapSrc(m)) { f.remove(); f = null; }
        if (!f) {
          f = document.createElement('iframe'); f.src = mapSrc(m); f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
          f.title = m.getAttribute('data-gmap-title') || 'Map'; f.allowFullscreen = true; frame.appendChild(f);
        }
      } else if (f) f.remove();
      frame.hidden = !on; ph.hidden = on;
    });
  }
  $$('[data-consent]').forEach(function (b) { b.addEventListener('click', function () { set({ maps: b.getAttribute('data-consent') === 'all' }); sync(); }); });
  $$('[data-gmap-show]').forEach(function (b) { b.addEventListener('click', function () { set({ maps: true }); sync(); }); });
  $$('[data-consent-open]').forEach(function (b) { b.addEventListener('click', function () { bar.hidden = false; var f = $('button', bar); if (f) f.focus(); }); });
  // для карт, у которых адрес меняется (список магазинов)
  window.GMap = { setQuery: function (m, q, title, href) { m.setAttribute('data-gmap-q', q); if (title) m.setAttribute('data-gmap-title', title); var a = $('[data-gmap-link]', m); if (a) a.href = href || ('https://www.google.com/maps?q=' + encodeURIComponent(q)); sync(); } };
  sync();
})();

/* Окно открыто: страница под ним заблокирована (html/body {overflow:hidden}), полоса прокрутки исчезает, вёрстка не должна ехать.
   Пока блокировка включена, вместо полосы ставим отступ справа такой же ширины. Следит за class/style у html и body,
   поэтому работает с любым способом блокировки (стиль, класс). Источник: tools/site/scroll-lock-pad.snippet.js (2026-12-14). */
(function () {
  var h = document.documentElement, b, sw = 0, on = false;
  function locked() { return /hidden|clip/.test(getComputedStyle(h).overflowY) || /hidden|clip/.test(getComputedStyle(b).overflowY); }
  function measure() { if (!on) sw = Math.max(0, innerWidth - h.clientWidth); }
  function sync() {
    var l = locked();
    if (l && !on) { on = true; h.style.paddingRight = sw ? sw + 'px' : ''; }
    else if (!l && on) { on = false; h.style.paddingRight = ''; measure(); }
  }
  function start() {
    b = document.body; measure();
    var mo = new MutationObserver(sync), cfg = { attributes: true, attributeFilter: ['class', 'style'] };
    mo.observe(h, cfg); mo.observe(b, cfg);
    addEventListener('resize', measure);
  }
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
})();
