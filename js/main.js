
/* =====================================================================
   Rosenkavalier-Landingpage: Scrollytelling
   Reines Vanilla-JS, keine externen Abhängigkeiten, offline lauffähig.
   ===================================================================== */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  function progress(section) {
    var rect = section.getBoundingClientRect();
    var total = section.offsetHeight - window.innerHeight;
    if (total <= 0) return 0;
    return clamp(-rect.top / total, 0, 1);
  }
  function scrollToEl(id) { var el = $(id); if (el) window.scrollTo({ top: el.offsetTop, behavior: "smooth" }); }

  /* ---------- Partikel-Effekt (Herzen, Rosenblätter, Funken) ---------- */
  var cv = $("fx"), ctx = cv.getContext("2d"), parts = [];
  function resizeCv() { cv.width = window.innerWidth; cv.height = window.innerHeight; }
  resizeCv(); window.addEventListener("resize", resizeCv);
  var SYMS = ["💛", "🌹", "✨", "💕", "❤️"];
  function burst(x, y, n) {
    n = n || 40;
    for (var i = 0; i < n; i++) {
      parts.push({
        x: x, y: y, vx: (Math.random() - 0.5) * 9, vy: Math.random() * -9 - 2,
        s: Math.random() * 16 + 14, sym: SYMS[(Math.random() * SYMS.length) | 0],
        life: 110 + Math.random() * 50, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.2
      });
    }
    if (!burst.running) { burst.running = true; requestAnimationFrame(tickParts); }
  }
  function burstCenter(n) { burst(window.innerWidth / 2, window.innerHeight * 0.55, n); }
  function tickParts() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      p.vy += 0.22; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.globalAlpha = clamp(p.life / 40, 0, 1); ctx.font = p.s + "px serif";
      ctx.fillText(p.sym, 0, 0); ctx.restore();
      if (p.life <= 0 || p.y > cv.height + 40) parts.splice(i, 1);
    }
    if (parts.length) requestAnimationFrame(tickParts);
    else { burst.running = false; ctx.clearRect(0, 0, cv.width, cv.height); }
  }

  /* ---------- Reveal ---------- */
  var io = new IntersectionObserver(function (en) {
    en.forEach(function (e) { if (e.isIntersecting) e.target.classList.add("in"); });
  }, { threshold: 0.15 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- Szene 1: Rosenblätter ---------- */
  var petals = $("petals");
  for (var pi = 0; pi < 26; pi++) {
    var pe = document.createElement("i"); pe.className = "petal";
    pe.style.left = Math.random() * 100 + "%";
    pe.style.animationDuration = (7 + Math.random() * 8) + "s";
    pe.style.animationDelay = (-Math.random() * 12) + "s";
    pe.style.opacity = (0.35 + Math.random() * 0.5).toFixed(2);
    pe.style.transform = "scale(" + (0.6 + Math.random() * 0.9).toFixed(2) + ")";
    petals.appendChild(pe);
  }
  $("startBtn").addEventListener("click", function () {
    var r = this.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 50);
    setTimeout(function () { scrollToEl("gifts"); }, 450);
  });

  /* ---------- Szene 2: Geschenke fallen ein ---------- */
  var sGifts = $("gifts"), gifts = Array.prototype.slice.call(document.querySelectorAll(".gift"));
  var touchFill = $("touchFill"), touchNum = $("touchNum"), giftSeen = {};
  function updateGifts() {
    var p = progress(sGifts);
    gifts.forEach(function (g, i) {
      var at = parseFloat(g.getAttribute("data-at"));
      var t = clamp((p - at) / 0.14, 0, 1), e = ease(t);
      g.style.opacity = t > 0 ? 1 : 0;
      g.style.transform = "translateY(" + ((1 - e) * -110) + "vh) rotate(" + ((1 - e) * -10 + (i % 2 ? 1.2 : -1.2)) + "deg)";
      if (t >= 1 && !giftSeen[i]) { giftSeen[i] = true; var r = g.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 20, 18); }
      if (t < 0.2) giftSeen[i] = false;
    });
    var pct = Math.round(clamp(p / 0.95, 0, 1) * 100);
    touchFill.style.width = pct + "%";
    touchNum.textContent = pct >= 100 ? "100 % (Taschentuch)" : pct + " %";
  }

  /* ---------- Szene 3: Schild bekommt Risse, Ritter stößt durch ---------- */
  var sShield = $("shield"), sign = $("sign"), knight = $("knight"), me = $("me"),
      bubMe = $("bubMe"), bubHim = $("bubHim"), shieldNote = $("shieldNote"),
      shieldTitle = $("shieldTitle"), shieldSub = $("shieldSub"), cr = ["cr1", "cr2", "cr3", "cr4"].map($);
  var shieldPhases = [
    [0.00, "Scroll weiter. Er klopft schon.", "Ich brauche manchmal Raum.", "Klopf klopf! 🌹"],
    [0.18, "Ich: stehe hinter meinem Schild. Gewohnheit.", "Das ist mein Freiraum!", "Ich hab nur Blumen dabei."],
    [0.38, "Er klopft wieder. Freundlich. Beharrlich. Ohne Rammbock.", "Ich zieh die Mauer nicht zu. Versprochen.", "Ich hab auch Schokolade."],
    [0.58, "Das Schild kriegt Risse. Und ich ehrlich gesagt auch gute Laune.", "Okay, okay ... ein Spalt ist offen.", "Ich warte auch draußen. Gern."],
    [0.78, "Er stößt durch. Nicht gewaltsam, eher wie Efeu: liebevoll, aber zielstrebig.", "Du bist nicht das Problem.", "Und du nicht meins."],
    [0.92, "Mauer? Welche Mauer? Das Schild lehnt jetzt an der Wand. Mit Herz.", "Ich lass dich rein. Aber die Tür bleibt meine.", "Deal. 🌹"]
  ];
  function updateShield() {
    var p = progress(sShield);
    var e = ease(clamp(p / 0.85, 0, 1));
    knight.style.transform = "translateX(" + (-e * 360) + "px)";
    var w = window.innerWidth < 600 ? 150 : 190;
    var pushed = clamp((p - 0.55) / 0.35, 0, 1);
    sign.style.transform = "translateX(calc(-50% + " + (pushed * 130) + "px)) rotate(" + (pushed * 24) + "deg)";
    sign.style.opacity = 1 - clamp((p - 0.9) / 0.1, 0, 0.35);
    var crackAmt = clamp((p - 0.1) / 0.55, 0, 1);
    cr.forEach(function (c, i) {
      var t = clamp(crackAmt * 1.6 - i * 0.22, 0, 1);
      c.style.strokeDasharray = "300";
      c.style.strokeDashoffset = String(Math.round(300 - t * 300));
    });
    me.style.transform = "translateX(" + (pushed * 40) + "px)";
    var ph = shieldPhases[0];
    shieldPhases.forEach(function (x) { if (p >= x[0]) ph = x; });
    shieldNote.textContent = ph[1]; bubMe.textContent = ph[2]; bubHim.textContent = ph[3];
    bubMe.classList.toggle("on", p > 0.04); bubHim.classList.toggle("on", p > 0.08);
    if (p > 0.9) { shieldTitle.innerHTML = 'Das Schild <span class="accent">bleibt stehen</span>. Die Tür ist trotzdem offen.'; shieldSub.textContent = "(Beides geht. Das habe ich gelernt.)"; }
    else { shieldTitle.innerHTML = 'Und jetzt kommt das <span class="accent">Aber</span>.'; shieldSub.textContent = "(Ein freundliches Aber. Kein Aber mit Ausrufezeichen.)"; }
  }

  /* ---------- Szene 4: Atmen ---------- */
  var sBreath = $("breath"), orb = $("orb"), orbText = $("orbText"), bts = Array.prototype.slice.call(document.querySelectorAll(".bt"));
  function updateBreath() {
    var p = progress(sBreath);
    var cycle = Math.sin(p * Math.PI * 2 * 4.5 - Math.PI / 2);   // 4,5 Atemzüge
    var scale = 1 + (cycle + 1) / 2 * 0.9;
    orb.style.transform = "scale(" + scale.toFixed(3) + ")";
    var inhale = Math.cos(p * Math.PI * 2 * 4.5 - Math.PI / 2) > 0;
    orbText.textContent = inhale ? "einatmen" : "ausatmen";
    var idx = -1;
    bts.forEach(function (b, i) { if (p >= parseFloat(b.getAttribute("data-at"))) idx = i; });
    bts.forEach(function (b, i) { b.classList.toggle("on", i === idx); });
  }

  /* ---------- Szene 5: Chat, den ich nicht abschicken kann ---------- */
  var sQuiet = $("quiet"), chat = $("chat"), typed = $("typed"), quietNote = $("quietNote");
  var chatScript = [
    [0.04, "him", "Hey, wie geht's dir heute? 🌹"],
    [0.16, "typing", "Mir geht's gut, ich wollte nur"],
    [0.26, "typing", "Mir geht's gut, ich wollte nur sagen dass ich"],
    [0.36, "del", ""],
    [0.44, "him", "Alles okay bei dir?"],
    [0.54, "typing", "Ja, alles gut, ich brauch nur gerade"],
    [0.64, "del", ""],
    [0.72, "me", "Ich denk an dich. 🤍 Ich meld mich bald, ja?"],
    [0.86, "him", "Klar. Ich freu mich einfach auf dich. 🌹"]
  ];
  var chatNotes = [
    [0, "Spoiler: Es ist Ratlosigkeit, kein Desinteresse."],
    [0.2, "Ich tippe. Ich lösche. Ich tippe. Ich lösche."],
    [0.5, "Ich will nichts Falsches sagen. Und dich schon gar nicht verletzen."],
    [0.75, "Schweigen heißt bei mir nicht: weg. Es heißt: sortiere mich noch."],
    [0.88, "Und trotzdem komme ich zurück. Immer."]
  ];
  var chatState = -1;
  function updateQuiet() {
    var p = progress(sQuiet), idx = -1;
    chatScript.forEach(function (s, i) { if (p >= s[0]) idx = i; });
    if (idx !== chatState) {
      chatState = idx; chat.innerHTML = ""; typed.textContent = "";
      for (var i = 0; i <= idx; i++) {
        var s = chatScript[i];
        if (s[1] === "him" || s[1] === "me") {
          var d = document.createElement("div"); d.className = "msg " + s[1]; d.textContent = s[2]; chat.appendChild(d);
        }
      }
      var last = idx >= 0 ? chatScript[idx] : null;
      if (last && last[1] === "typing") typed.textContent = last[2];
    }
    var note = chatNotes[0][1];
    chatNotes.forEach(function (n) { if (p >= n[0]) note = n[1]; });
    quietNote.textContent = note;
  }

  /* ---------- Szene 7: Fahrt nach Nürnberg ---------- */
  var sRoad = $("road"), car = $("car"), roadSky = $("roadSky"), roadStars = $("roadStars"),
      roadMoon = $("roadMoon"), hillsFar = $("hillsFar"), hillsNear = $("hillsNear"), lane = $("lane"),
      kmEl = $("km"), quip = $("quip");
  for (var si = 0; si < 80; si++) {
    var st = document.createElement("i");
    st.style.left = Math.random() * 100 + "%"; st.style.top = Math.random() * 70 + "%";
    st.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2); roadStars.appendChild(st);
  }
  function hexMix(a, b, t) {
    var A = [1, 3, 5].map(function (i) { return parseInt(a.substr(i, 2), 16); });
    var B = [1, 3, 5].map(function (i) { return parseInt(b.substr(i, 2), 16); });
    return "rgb(" + A.map(function (v, i) { return Math.round(lerp(v, B[i], t)); }).join(",") + ")";
  }
  var quips = [
    [0, "Playlist läuft. Snacks sind eingepackt."],
    [0.2, "Wir singen falsch, aber mit Überzeugung."],
    [0.4, "Navi: „In 200 Metern: Romantik.“"],
    [0.6, "Es wird dunkler. Gut. Dafür sind wir ja unterwegs."],
    [0.8, "Noch ein paar Kilometer. Ich bin erstaunlich aufgeregt."],
    [0.95, "Angekommen. Jetzt nur noch nach oben schauen."]
  ];
  function updateRoad() {
    var p = progress(sRoad), vw = window.innerWidth;
    car.style.transform = "translateX(" + (p * vw * 0.52) + "px) translateY(" + (Math.sin(p * 120) * 1.5) + "px)";
    lane.style.transform = "translateX(" + (-((p * 4200) % 140)) + "px)";
    hillsFar.style.transform = "translateX(" + (-p * 220) + "px)";
    hillsNear.style.transform = "translateX(" + (-p * 520) + "px)";
    roadSky.style.background = "linear-gradient(180deg," + hexMix("#f7a8b4", "#0d1128", clamp(p * 1.5, 0, 1)) + "," +
      hexMix("#ffe0b8", "#2a2350", clamp(p * 1.3, 0, 1)) + ")";
    roadStars.style.opacity = clamp((p - 0.4) * 2.2, 0, 1);
    roadMoon.style.opacity = clamp((p - 0.5) * 2, 0, 1);
    kmEl.textContent = Math.max(0, Math.round((1 - p) * 187));
    var q = quips[0][1]; quips.forEach(function (x) { if (p >= x[0]) q = x[1]; }); quip.textContent = q;
  }

  /* ---------- Scroll-Loop ---------- */
  var topFill = $("topFill"), hint = $("scrollHint"), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      topFill.style.width = (h > 0 ? window.scrollY / h * 100 : 0) + "%";
      hint.classList.toggle("hide", window.scrollY > 120);
      updateGifts(); updateShield(); updateBreath(); updateQuiet(); updateRoad();
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------- QUIZ ---------- */
  var q1yes = $("q1yes"), q1no = $("q1no"), q1hint = $("q1hint"), fleeCount = 0;
  var fleeMsgs = [
    "Nimm dir Zeit. Aber nicht zu viel Raum. (Haha.)",
    "Das Nein braucht gerade auch Freiraum.",
    "Es hat den Raum zu wörtlich genommen.",
    "Unabhängigkeit: Der Button übt sie vor.",
    "Das Nein hat gelernt: Nähe ja, anfassen nein.",
    "Du darfst es weiter versuchen. Es ist rührend.",
    "Fun Fact: Das Nein ist auch nicht an dir gescheitert.",
    "Okay, nimm einfach das Ja. Das freut sich."
  ];
  function flee(ev) {
    var b = q1no;
    if (!b.classList.contains("fleeing")) {
      var r0 = b.getBoundingClientRect();
      var ph = document.createElement("span");
      ph.style.cssText = "display:inline-block;width:" + r0.width + "px;height:" + r0.height + "px";
      b.parentNode.insertBefore(ph, b);
      b.classList.add("fleeing"); b.style.left = r0.left + "px"; b.style.top = r0.top + "px";
    }
    var w = b.offsetWidth, h = b.offsetHeight, m = 12;
    var maxX = window.innerWidth - w - m, maxY = window.innerHeight - h - m;
    var mx = ev && ev.clientX != null ? ev.clientX : window.innerWidth / 2;
    var my = ev && ev.clientY != null ? ev.clientY : window.innerHeight / 2;
    var nx, ny, tries = 0;
    do { nx = m + Math.random() * (maxX - m); ny = m + Math.random() * (maxY - m); tries++; }
    while (Math.hypot(nx + w / 2 - mx, ny + h / 2 - my) < 260 && tries < 30);
    b.style.left = nx + "px"; b.style.top = ny + "px";
    fleeCount++; q1hint.textContent = fleeMsgs[Math.min(fleeMsgs.length - 1, Math.floor(fleeCount / 3))];
  }
  q1no.addEventListener("mouseenter", flee);
  q1no.addEventListener("pointerdown", function (e) { e.preventDefault(); flee(e); });
  q1no.addEventListener("touchstart", function (e) { e.preventDefault(); flee(e.touches[0]); }, { passive: false });
  q1no.addEventListener("click", function (e) { e.preventDefault(); flee(e); });
  document.addEventListener("mousemove", function (e) {
    if (!q1no.classList.contains("fleeing")) return;
    var r = q1no.getBoundingClientRect();
    if (Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < 90) flee(e);
  });
  q1yes.addEventListener("click", function () {
    var r = q1yes.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 40);
    q1hint.textContent = "Danke. Das bedeutet mir wirklich viel. 🤍";
    setTimeout(function () { window.scrollTo({ top: $("q2").getBoundingClientRect().top + window.scrollY - 120, behavior: "smooth" }); }, 700);
  });

  var q2range = $("q2range"), q2out = $("q2out");
  var q2texts = [
    [0, "Null Rosen: Mutig. Aber nicht nötig. Du reichst auch ohne."],
    [8, "Eine kleine Handvoll: Perfekt. Das ist genau meine Größe."],
    [25, "Ein Dutzend: Klassiker. Ich bin hin und weg."],
    [50, "Meine Vase bittet um Gnade."],
    [75, "Ich brauche ein größeres Zuhause."],
    [100, "Okay. Der Hausmeister ruft an."]
  ];
  function q2update() {
    var v = +q2range.value, t = q2texts[0][1]; q2texts.forEach(function (x) { if (v >= x[0]) t = x[1]; });
    q2out.textContent = v + " Rosen: " + t;
    if (v === 100 && !q2update.done) { q2update.done = true; burstCenter(50); }
  }
  q2range.addEventListener("input", q2update); q2update();

  var q3out = $("q3out");
  document.querySelectorAll("#q3opts .opt").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelectorAll("#q3opts .opt").forEach(function (x) { x.classList.remove("picked"); });
      b.classList.add("picked"); q3out.textContent = b.getAttribute("data-t");
      var r = b.getBoundingClientRect(); burst(r.left + 40, r.top, 22);
    });
  });

  var q4yes = $("q4yes"), q4no = $("q4no"), q4out = $("q4out");
  var q4Labels = ["Lieber nicht", "Wirklich nicht?", "Ganz sicher?", "Sternenhimmel!", "Bitte bitte nicht ...", "Okay, ich meine Ja"];
  var q4i = 0;
  q4no.addEventListener("click", function () {
    if (q4i === q4Labels.length - 1) { q4yes.click(); return; }
    q4i++; q4no.textContent = q4Labels[q4i];
    q4yes.style.transform = "scale(" + (1 + q4i * 0.14) + ")"; q4yes.style.margin = (q4i * 4) + "px " + (q4i * 8) + "px";
    q4out.textContent = q4i < 5 ? "Das Ja wird größer. Das ist kein Zufall." : "Das Nein hat aufgegeben. Es heißt jetzt Ja.";
  });
  q4yes.addEventListener("click", function () {
    q4out.textContent = "Ich auch. Sehr. 🌹";
    var r = q4yes.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 60);
  });
  $("toRoad").addEventListener("click", function () { scrollToEl("road"); });

  /* ---------- FINALE: Sternenhimmel ---------- */
  var sc = $("starCv"), sx = sc.getContext("2d"), finale = $("finale"), stars = [], shoots = [], wishes = $("wishes");
  function sizeSky() {
    sc.width = finale.offsetWidth || window.innerWidth; sc.height = finale.offsetHeight || window.innerHeight;
    stars = [];
    var n = Math.round(sc.width * sc.height / 5200);
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * sc.width, y: Math.random() * sc.height * 0.85, r: Math.random() * 1.6 + 0.3, ph: Math.random() * 6, sp: 0.5 + Math.random() * 2 });
  }
  sizeSky(); window.addEventListener("resize", sizeSky);
  var wishTexts = [
    "Wunsch angenommen: Noch viele Fahrten nach Nürnberg.",
    "Wunsch angenommen: Nähe ohne Druck, Freiheit ohne Distanz.",
    "Wunsch angenommen: Genug Rosen, aber nie zu viele für die Vase.",
    "Wunsch angenommen: Mehr gemeinsame Sterne, weniger Termine.",
    "Wunsch angenommen: Immer genau die richtigen Worte. Oder gute Pausen.",
    "Wunsch angenommen: Dass wir beide wir selbst bleiben. Zusammen."
  ];
  var wishI = 0;
  function shoot(x, y) {
    var sw = sc.width, sh = sc.height;
    var startX = x != null ? x : Math.random() * sw * 0.7 + sw * 0.1, startY = y != null ? y : Math.random() * sh * 0.3;
    shoots.push({ x: startX, y: startY, vx: 9 + Math.random() * 4, vy: 4 + Math.random() * 2, life: 55 });
    wishes.textContent = wishTexts[wishI++ % wishTexts.length];
  }
  sc.addEventListener("click", function (e) {
    var r = sc.getBoundingClientRect(); shoot(e.clientX - r.left, e.clientY - r.top);
    burst(e.clientX, e.clientY, 10);
  });
  sc.addEventListener("touchstart", function (e) {
    var t = e.touches[0], r = sc.getBoundingClientRect(); shoot(t.clientX - r.left, t.clientY - r.top);
  }, { passive: true });
  $("wishBtn").addEventListener("click", function () { shoot(); setTimeout(shoot, 450); burstCenter(30); });
  var lastAuto = 0;
  function skyLoop(ts) {
    requestAnimationFrame(skyLoop);
    var r = finale.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    sx.clearRect(0, 0, sc.width, sc.height);
    stars.forEach(function (s) {
      var a = 0.45 + 0.55 * Math.abs(Math.sin(ts / 1000 * s.sp + s.ph));
      sx.globalAlpha = a; sx.fillStyle = "#fff"; sx.beginPath(); sx.arc(s.x, s.y, s.r, 0, 6.283); sx.fill();
    });
    sx.globalAlpha = 1;
    if (ts - lastAuto > 5500) { lastAuto = ts; shoot(); }
    for (var i = shoots.length - 1; i >= 0; i--) {
      var m = shoots[i]; m.x += m.vx; m.y += m.vy; m.life--;
      var g = sx.createLinearGradient(m.x, m.y, m.x - m.vx * 9, m.y - m.vy * 9);
      g.addColorStop(0, "rgba(255,240,190," + clamp(m.life / 40, 0, 1) + ")"); g.addColorStop(1, "rgba(255,240,190,0)");
      sx.strokeStyle = g; sx.lineWidth = 2.5; sx.beginPath(); sx.moveTo(m.x, m.y); sx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9); sx.stroke();
      if (m.life <= 0) shoots.splice(i, 1);
    }
  }
  requestAnimationFrame(skyLoop);

  var finSeen = false;
  new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      if (e.isIntersecting && !finSeen) { finSeen = true; sizeSky(); burstCenter(70); setTimeout(function () { shoot(); }, 900); }
    });
  }, { threshold: 0.35 }).observe(finale);

  $("againBtn").addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); burstCenter(40); });
})();
