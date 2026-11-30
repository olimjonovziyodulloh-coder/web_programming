/* Intro: "Name catch" — comic opening. Runs only when .intro-active is set on <html>. */
(function () {
  "use strict";

  if (!document.documentElement.classList.contains("intro-active")) return;

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var main = document.getElementById("main");
  var root = document.createElement("div");
  root.id = "intro-root";
  root.setAttribute("role", "dialog");
  root.setAttribute("aria-modal", "true");
  root.setAttribute("aria-label", "Intro");
  document.body.appendChild(root);

  // lock page
  document.body.style.overflow = "hidden";
  if (main) { main.setAttribute("inert", ""); main.setAttribute("aria-hidden", "true"); }

  var skipBtn = document.createElement("button");
  skipBtn.type = "button";
  skipBtn.className = "intro-skip";
  skipBtn.textContent = "Skip intro";
  root.appendChild(skipBtn);

  function finish() {
    // reveal real logo letters
    var lgO = document.getElementById("lgO");
    var lgZ = document.getElementById("lgZ");
    if (lgO) lgO.style.visibility = "visible";
    if (lgZ) lgZ.style.visibility = "visible";
    if (root && root.parentNode) root.parentNode.removeChild(root);
    document.body.style.overflow = "";
    if (main) { main.removeAttribute("inert"); main.removeAttribute("aria-hidden"); }
    document.documentElement.classList.remove("intro-active");
    try { sessionStorage.setItem("oz-intro-seen", "1"); } catch (e) {}
    if (main) main.focus();
  }
  skipBtn.addEventListener("click", finish);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { e.preventDefault(); finish(); }
  });

  // ---------- reduced motion: static cover ----------
  if (reduced) {
    var staticCover = document.createElement("div");
    staticCover.className = "intro-cover intro-cover--static";
    staticCover.innerHTML =
      '<div class="intro-halftone"></div>' +
      '<div class="intro-glow intro-glow--red"></div>' +
      '<div class="intro-glow intro-glow--blue"></div>' +
      '<div class="intro-skyline" aria-hidden="true"></div>' +
      '<div class="intro-center">' +
        '<h1 class="intro-name" aria-label="Olimjonov Ziyodulloh">OLIMJONOV ZIYODULLOH</h1>' +
        '<p class="intro-caption">Issue #2026</p>' +
        '<p class="intro-sub">Web Programming Student · Gachon University</p>' +
      '</div>' +
      '<button type="button" class="intro-enter">Enter</button>';
    root.appendChild(staticCover);
    var enter = staticCover.querySelector(".intro-enter");
    enter.addEventListener("click", finish);
    enter.focus();
    return;
  }

  // ---------- build cover ----------
  var cover = document.createElement("div");
  cover.className = "intro-cover";
  cover.innerHTML =
    '<div class="intro-halftone" aria-hidden="true"></div>' +
    '<div class="intro-glow intro-glow--red" aria-hidden="true"></div>' +
    '<div class="intro-glow intro-glow--blue" aria-hidden="true"></div>' +
    '<div class="intro-actionlines" aria-hidden="true"></div>' +
    '<div class="intro-skyline" aria-hidden="true"></div>' +
    '<div class="intro-center">' +
      '<h1 class="intro-name" id="intro-name" aria-label="Olimjonov Ziyodulloh"></h1>' +
      '<p class="intro-caption">Issue #2026</p>' +
      '<p class="intro-sub">Web Programming Student · Gachon University</p>' +
    '</div>' +
    '<div class="intro-prompt-wrap">' +
      '<button type="button" class="intro-prompt">Scroll to pull</button>' +
    '</div>' +
    '<div class="intro-thwip" aria-hidden="true">Thwip!</div>';
  root.appendChild(cover);

  var nameEl = cover.querySelector("#intro-name");
  var fullName = "OLIMJONOV ZIYODULLOH";
  var letters = [];
  fullName.split("").forEach(function (ch) {
    var span = document.createElement("span");
    span.className = "intro-letter";
    span.setAttribute("aria-hidden", "true");
    if (ch === " ") { span.className += " intro-space"; span.innerHTML = "&nbsp;"; }
    else span.textContent = ch;
    nameEl.appendChild(span);
    letters.push(span);
  });

  // build skyline SVG
  var skyline = cover.querySelector(".intro-skyline");
  skyline.innerHTML = buildSkyline();

  // ---------- scene 2: Thwip ----------
  var webLayer = document.createElement("div");
  webLayer.className = "intro-web";
  webLayer.setAttribute("aria-hidden", "true");
  cover.appendChild(webLayer);

  var starburst = document.createElement("div");
  starburst.className = "intro-starburst";
  starburst.setAttribute("aria-hidden", "true");
  cover.appendChild(starburst);

  var orbWeb = document.createElement("div");
  orbWeb.className = "intro-orbweb";
  orbWeb.setAttribute("aria-hidden", "true");
  cover.appendChild(orbWeb);

  // positions measured after fonts
  var nameRect, tipX, tipY, originX, originY;
  var logoO, logoZ;

  function measure() {
    nameRect = nameEl.getBoundingClientRect();
    // tip = right end of name (rightmost letter)
    var lastLetter = letters[letters.length - 1];
    var lr = lastLetter.getBoundingClientRect();
    tipX = lr.right;
    tipY = lr.top + lr.height * 0.55;
    originX = window.innerWidth * 0.08;
    originY = window.innerHeight * 0.92;
    var o = document.getElementById("lgO");
    var z = document.getElementById("lgZ");
    if (o && z) {
      logoO = o.getBoundingClientRect();
      logoZ = z.getBoundingClientRect();
    }
  }

  function buildSkyline() {
    // far buildings (dark navy, blue rim) + near (near-black, red rim) + yellow windows
    var w = window.innerWidth;
    var h = window.innerHeight;
    var far = "", near = "", wins = "";
    var seed = 7;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    // far layer
    var x = 0;
    while (x < w) {
      var bw = 30 + Math.floor(rnd() * 50);
      var bh = 60 + Math.floor(rnd() * 120);
      far += '<rect x="' + x + '" y="' + (h - bh) + '" width="' + bw + '" height="' + bh + '" fill="#0b1220"/>';
      far += '<rect x="' + x + '" y="' + (h - bh) + '" width="' + bw + '" height="2" fill="#2f6bff" opacity="0.7"/>';
      if (rnd() > 0.6) wins += '<rect x="' + (x + 6) + '" y="' + (h - bh + 8) + '" width="4" height="4" fill="#ffd60a" opacity="0.8"/>';
      x += bw + 2;
    }
    // near layer
    x = 0;
    while (x < w) {
      var bw2 = 40 + Math.floor(rnd() * 70);
      var bh2 = 90 + Math.floor(rnd() * 160);
      near += '<rect x="' + x + '" y="' + (h - bh2) + '" width="' + bw2 + '" height="' + bh2 + '" fill="#05060a"/>';
      near += '<rect x="' + x + '" y="' + (h - bh2) + '" width="' + bw2 + '" height="3" fill="#d9141b" opacity="0.85"/>';
      if (rnd() > 0.5) wins += '<rect x="' + (x + 10) + '" y="' + (h - bh2 + 12) + '" width="5" height="5" fill="#ffd60a" opacity="0.9"/>';
      x += bw2 + 4;
    }
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" width="100%" height="100%">' +
      far + near + wins + '</svg>';
  }

  document.fonts.ready.then(function () {
    measure();
    // position name letters absolutely for animation
    var nameRect0 = nameEl.getBoundingClientRect();
    letters.forEach(function (sp) {
      var r = sp.getBoundingClientRect();
      sp.style.left = (r.left - nameRect0.left) + "px";
      sp.style.top = (r.top - nameRect0.top) + "px";
      sp.style.position = "absolute";
      sp.style.transformOrigin = "center center";
    });
    nameEl.style.position = "relative";
    nameEl.style.width = nameRect0.width + "px";
    nameEl.style.height = nameRect0.height + "px";

    // Scene 2 timing
    runThwip();
    setTimeout(function () { scrollReady = true; }, 750);
  });

  // ---------- web drawing helpers ----------
  var webProgress = 0; // 0 slack .. 1 taut (within 0..0.55)
  var scrollReady = false;
  var progress = 0; // 0..1 overall
  var targetProgress = 0;
  var rafId = null;

  function runThwip() {
    // build web svg (double strand) inside webLayer
    measure();
    webLayer.innerHTML = buildWeb(originX, originY, tipX, tipY, 0.6);
    // starburst at tip
    starburst.style.left = (tipX - 40) + "px";
    starburst.style.top = (tipY - 40) + "px";
    starburst.classList.add("intro-starburst--in");
    // orb web at tip
    orbWeb.style.left = (tipX - 90) + "px";
    orbWeb.style.top = (tipY - 90) + "px";
    orbWeb.innerHTML = buildOrbWeb();
    orbWeb.classList.add("intro-orbweb--in");
    // thwip tag
    var tag = cover.querySelector(".intro-thwip");
    tag.style.left = (tipX + 10) + "px";
    tag.style.top = (tipY - 60) + "px";
    tag.classList.add("intro-thwip--in");
    setTimeout(function () { tag.classList.remove("intro-thwip--in"); tag.classList.add("intro-thwip--out"); }, 600);
  }

  function buildWeb(ox, oy, tx, ty, sag) {
    // double strand sine-offset + blue ghost
    var dx = tx - ox, dy = ty - oy;
    var len = Math.sqrt(dx * dx + dy * dy);
    var steps = 40;
    var pts1 = [], pts2 = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var x = ox + dx * t;
      var y = oy + dy * t;
      // sag: downward curve (positive y) shrinking with tautness; tautness handled by sag param
      var sagAmt = Math.sin(t * Math.PI) * sag * 60;
      var perpX = -dy / len, perpY = dx / len;
      var wobble = Math.sin(t * Math.PI * 6) * 3 * (1 - t * 0.5);
      pts1.push((x + perpX * (sagAmt * 0.3 + wobble)).toFixed(1) + "," + (y + perpY * 0 + sagAmt).toFixed(1));
      pts2.push((x + perpX * (-sagAmt * 0.3 - wobble)).toFixed(1) + "," + (y + sagAmt * 0.6).toFixed(1));
    }
    var ghost = '<path d="M' + pts1.join(" L") + '" fill="none" stroke="#2f6bff" stroke-width="4" opacity="0.5" transform="translate(3,3)"/>';
    var strand1 = '<path d="M' + pts1.join(" L") + '" fill="none" stroke="#f4efe6" stroke-width="2.5" stroke-linecap="round"/>';
    var strand2 = '<path d="M' + pts2.join(" L") + '" fill="none" stroke="#f4efe6" stroke-width="2" stroke-linecap="round" opacity="0.85"/>';
    return '<svg viewBox="0 0 ' + window.innerWidth + ' ' + window.innerHeight + '" width="100%" height="100%" preserveAspectRatio="none">' +
      ghost + strand1 + strand2 + '</svg>';
  }

  function buildOrbWeb() {
    // 13 uneven spokes, sagging rings as curves, missing segments, wispy strands
    var cx = 90, cy = 90, R = 70;
    var spokes = 13;
    var angles = [];
    for (var i = 0; i < spokes; i++) {
      angles.push((i / spokes) * Math.PI * 2 + (Math.sin(i * 1.7) * 0.15));
    }
    var svg = '<svg viewBox="0 0 180 180" width="100%" height="100%">';
    // spokes
    angles.forEach(function (a) {
      var x = cx + Math.cos(a) * R;
      var y = cy + Math.sin(a) * R;
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#f4efe6" stroke-width="1.4" opacity="0.9"/>';
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#2f6bff" stroke-width="2.4" opacity="0.35" transform="translate(2,2)"/>';
    });
    // rings as curves (sagging), a few missing
    for (var r = 1; r <= 4; r++) {
      var rad = R * (r / 5) + (r === 2 ? 4 : 0);
      var d = "";
      var start = true;
      for (var i = 0; i <= spokes; i++) {
        var idx = i % spokes;
        var a = angles[idx];
        // skip a segment on ring 2 and 4
        if ((r === 2 || r === 4) && (idx === 3 || idx === 7)) { start = true; continue; }
        var x = cx + Math.cos(a) * rad;
        var y = cy + Math.sin(a) * rad + Math.sin(a * 3) * 3;
        if (start) { d += "M" + x.toFixed(1) + "," + y.toFixed(1); start = false; }
        else d += " L" + x.toFixed(1) + "," + y.toFixed(1);
      }
      svg += '<path d="' + d + '" fill="none" stroke="#f4efe6" stroke-width="1.3" opacity="0.9"/>';
      svg += '<path d="' + d + '" fill="none" stroke="#2f6bff" stroke-width="2.3" opacity="0.3" transform="translate(2,2)"/>';
    }
    // wispy strands
    for (var i = 0; i < 5; i++) {
      var a = angles[i * 2];
      var x = cx + Math.cos(a) * (R + 8);
      var y = cy + Math.sin(a) * (R + 8);
      svg += '<path d="M' + x.toFixed(1) + ',' + y.toFixed(1) + ' Q' + (x + Math.cos(a) * 12).toFixed(1) + ',' + (y + Math.sin(a) * 12 + 6).toFixed(1) + ' ' + (x + Math.cos(a) * 6).toFixed(1) + ',' + (y + Math.sin(a) * 6 - 4).toFixed(1) + '" fill="none" stroke="#f4efe6" stroke-width="1" opacity="0.7"/>';
    }
    svg += '</svg>';
    return svg;
  }

  // ---------- scroll drive ----------
  var promptBtn = cover.querySelector(".intro-prompt");

  function onWheel(e) {
    if (!scrollReady) return;
    e.preventDefault();
    var delta = e.deltaY;
    if (delta > 0) targetProgress = Math.min(1, targetProgress + delta / 600);
    else if (delta < 0) targetProgress = Math.max(0, targetProgress + delta / 600);
    if (targetProgress > 0) ensureRaf();
  }
  function onTouchStart(e) { touchStartY = e.touches[0].clientY; }
  var touchStartY = null;
  function onTouchMove(e) {
    if (!scrollReady) return;
    if (touchStartY === null) return;
    var dy = touchStartY - e.touches[0].clientY;
    if (dy > 0) { e.preventDefault(); targetProgress = Math.min(1, targetProgress + dy / 400); touchStartY = e.touches[0].clientY; ensureRaf(); }
  }
  function onKey(e) {
    if (!scrollReady) return;
    if (e.key === "ArrowDown" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      targetProgress = Math.min(1, targetProgress + 0.08);
      ensureRaf();
    } else if (e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      targetProgress = Math.max(0, targetProgress - 0.08);
      ensureRaf();
    }
  }
  function onPromptClick() {
    if (!scrollReady) return;
    // auto-play
    targetProgress = 1;
    ensureRaf();
  }

  window.addEventListener("resize", function () { measure(); });
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("touchstart", onTouchStart, { passive: true });
  window.addEventListener("touchmove", onTouchMove, { passive: false });
  window.addEventListener("keydown", onKey);
  promptBtn.addEventListener("click", onPromptClick);

  var rafRunning = false;
  function ensureRaf() {
    if (rafRunning) return;
    rafRunning = true;
    requestAnimationFrame(tick);
  }
  function tick() {
    // ease progress toward target
    progress += (targetProgress - progress) * 0.12;
    if (Math.abs(targetProgress - progress) < 0.001) progress = targetProgress;
    applyProgress(progress);
    if (progress < 1 && (Math.abs(targetProgress - progress) > 0.001 || targetProgress === 1)) {
      requestAnimationFrame(tick);
    } else {
      rafRunning = false;
      if (progress >= 1) finish();
    }
  }

  function applyProgress(p) {
    // 0..0.55: tauten
    var taut = Math.min(1, p / 0.55);
    // ease
    var e = taut < 0.5 ? 2 * taut * taut : 1 - Math.pow(-2 * taut + 2, 2) / 2;
    var sag = 0.6 * (1 - e);
    // update web svg
    webLayer.innerHTML = buildWeb(originX, originY, tipX, tipY, sag);
    // line thickness via svg path stroke-width already; thicken by scaling webLayer
    webLayer.style.transform = "scale(" + (1 + e * 0.15) + ")";
    webLayer.style.transformOrigin = "0 0";

    // name yank + scale
    var yank = e * 0.12; // fraction of viewport
    var scale = 1 + e * 0.5;
    nameEl.style.transform = "translate(" + (-window.innerWidth * 0.05 * e) + "px, " + (window.innerHeight * yank) + "px) scale(" + scale + ")";
    // letter tremble
    letters.forEach(function (sp, i) {
      var trem = (Math.sin(performance.now() * 0.03 + i) * 1.5 * e);
      sp.style.transform = "translate(" + trem + "px, " + (Math.cos(performance.now() * 0.04 + i) * 1.2 * e) + "px)";
    });

    // skyline sink + zoom
    skyline.style.transform = "translateY(" + (e * 40) + "px) scale(" + (1 + e * 0.08) + ")";
    skyline.style.transformOrigin = "bottom center";

    // subtitle & prompt fade
    var sub = cover.querySelector(".intro-sub");
    var cap = cover.querySelector(".intro-caption");
    var pr = cover.querySelector(".intro-prompt-wrap");
    var op = 1 - e;
    if (sub) sub.style.opacity = op;
    if (cap) cap.style.opacity = op;
    if (pr) pr.style.opacity = op;

    // flash + snap at 0.55
    if (p >= 0.55 && p < 0.58) {
      if (!cover.classList.contains("intro-flash")) cover.classList.add("intro-flash");
    }
    if (p >= 0.58) {
      webLayer.style.opacity = Math.max(0, 1 - (p - 0.58) / 0.08);
      starburst.style.opacity = Math.max(0, 1 - (p - 0.58) / 0.08);
      orbWeb.style.opacity = Math.max(0, 1 - (p - 0.58) / 0.08);
      cover.classList.remove("intro-flash");
    }

    // 0.55..1: letter flight
    if (p > 0.55) {
      var q = (p - 0.55) / 0.45;
      q = q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2;
      // O and Z fly to logo
      var nameRect2 = nameEl.getBoundingClientRect();
      letters.forEach(function (sp, i) {
        var ch = sp.textContent;
        var isO = (i === 0); // first letter O of Olimjonov
        var isZ = (fullName.indexOf("Z") === i); // Z of Ziyodulloh
        if (isO || isZ) {
          var target = isO ? logoO : logoZ;
          if (target) {
            var sx = nameRect2.left + parseFloat(sp.style.left || 0);
            var sy = nameRect2.top + parseFloat(sp.style.top || 0);
            var tx = target.left;
            var ty = target.top;
            var cx = sx + (tx - sx) * q;
            var cy = sy + (ty - sy) * q + Math.sin(q * Math.PI) * -40 * (isO ? 1 : -1);
            var sc = 1 + (target.width / sp.getBoundingClientRect().width - 1) * q;
            var rot = (isZ ? 2 : -2) * (1 - q);
            sp.style.transform = "translate(" + (cx - sx) + "px, " + (cy - sy) + "px) scale(" + sc + ") rotate(" + rot + "deg)";
            sp.style.opacity = 1;
          }
        } else {
          // others scale up, spin, fly out
          var angle = (i / letters.length) * Math.PI * 2;
          var dist = q * (window.innerWidth * 0.6);
          sp.style.transform = "translate(" + (Math.cos(angle) * dist) + "px, " + (Math.sin(angle) * dist) + "px) scale(" + (1 + q * 2.5) + ") rotate(" + (q * 360) + "deg)";
          sp.style.opacity = Math.max(0, 1 - q * 1.2);
        }
      });
      // fade intro bg + skyline, slide page up
      cover.style.opacity = Math.max(0, 1 - q * 1.3);
      var page = document.querySelector("main");
      if (page) page.style.transform = "translateY(" + ((1 - q) * 50) + "px)";
    }
  }

  // cleanup on finish already defined
})();
