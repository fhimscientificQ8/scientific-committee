(function () {
  "use strict";

  /* ---------- helpers ---------- */
  var MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
  var DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
  function $(id) { return document.getElementById(id); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function add(parent) { for (var i = 1; i < arguments.length; i++) if (arguments[i]) parent.appendChild(arguments[i]); return parent; }
  function clear(node) { node.textContent = ""; return node; }
  function toDate(s) { var p = String(s).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function ordinal(n) { var t = n % 100; if (t >= 11 && t <= 13) return n + "th"; return n + (["th","st","nd","rd"][n % 10] || "th"); }
  function shortDate(d) { return d.getDate() + " " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getFullYear(); }
  function longDate(d) { return d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear(); }
  function uid() { return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function lines(text) { return String(text || "").split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean); }
  function byDate(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }
  function today() { var t = new Date(); t.setHours(0, 0, 0, 0); return t; }
  function button(label, cls, fn) { var b = el("button", label, cls || "btn small"); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; }
  function field(label, control, id) { var f = el("div", null, "field"); var l = el("label", label); if (id) { l.htmlFor = id; control.id = id; } add(f, l, control); return f; }
  function input(value, type, max) { var i = document.createElement("input"); i.type = type || "text"; i.value = value == null ? "" : value; if (max) i.maxLength = max; return i; }
  function addOpt(sel, label, value) { var o = el("option", label); o.value = value; sel.appendChild(o); return o; }
  function area(value, rows) { var t = document.createElement("textarea"); t.value = value || ""; if (rows) t.rows = rows; return t; }
  /* "Label: rest" shows the label in bold */
  function richLine(text) {
    var li = el("li"), i = text.indexOf(": ");
    if (i > 0 && i < 60) { add(li, el("b", text.slice(0, i + 1))); li.appendChild(document.createTextNode(text.slice(i + 1))); }
    else li.textContent = text;
    return li;
  }

  /* ---------- starting content ---------- */
  var DEF_SETTINGS = {
    timeLines: ["8:00 am", "to 8:30 am"],
    placeLines: ["Meeting room 708-0972", "next to H7", "Farwaniya Hospital (2)"],
    length: "Aim for about 20 minutes, plus 10 minutes for discussion.",
    notice: "",
    contacts: []
  };
  var DEF_CONTENT = {
    templates: [
      { title: "Interesting Case", blurb: "A case from your unit with a clear teaching point.", steps: ["Title: unit, presenter, date","Learning objectives (2 to 3)","Presentation: history and examination","Investigations and key results","Differential diagnosis and reasoning","Hospital course and final diagnosis","Discussion: what the literature says","Take-home points","References"] },
      { title: "Common Call", blurb: "How to handle a call that every doctor on duty receives.", steps: ["Title and the call as it is received","Questions to ask on the phone","Bedside assessment: vitals, focused history and examination","Red flags","Immediate management and orders","When to escalate: senior, subspecialty, or ICU","Common pitfalls","One-slide summary algorithm","References"] },
      { title: "Approach to a Symptom", blurb: "A structured way to work up one presenting symptom.", steps: ["Title and definition of the symptom","Causes grouped by mechanism or system","Common causes and dangerous causes not to miss","Focused history","Focused examination","Stepwise investigations","Approach algorithm","Initial management, and when to admit or call","Take-home points and references"] },
      { title: "MOH and Administrative Regulations", blurb: "A regulation or process that affects daily ward work.", steps: ["Title and why this topic matters on the ward","The regulation: source, number, and date","What it requires in daily practice","Step-by-step process and forms","Common mistakes and their consequences","Who to contact","Two or three practical scenarios","Summary and references"] }
    ],
    resources: [
      "Clinical topics: UpToDate, BMJ Best Practice, and the current guideline of the relevant international society.",
      "Background reading: Harrison's Principles of Internal Medicine.",
      "MOH and administrative topics: the original MOH circular, decision, or hospital policy, cited with its number and date.",
      "List your references on the last slide, and use sources from the last 5 years where possible."
    ],
    patient: [
      "No patient identifiers on any slide: no names, civil ID or file numbers, or identifiable images.",
      "No patient data in unapproved AI tools: this includes lab results, radiology reports, discharge summaries, images, audio, and screenshots.",
      "Real patient data may be used only with a tool officially approved by the ministry."
    ],
    ai: [
      "AI output is supplementary: it does not replace professional judgment or medical responsibility.",
      "For your presentation: AI may help with drafting, translating, and summarising, provided you check every fact and reference yourself.",
      "Medical records: AI-written text may enter a record only after the responsible specialist has read, corrected, and approved it.",
      "Report incidents: for example, patient information entered into an unapproved tool."
    ],
    levels: [
      ["Level 1: low", "Drafting, translation, summarising, non-confidential educational or administrative material", "Allowed with human review"],
      ["Level 2: medium", "Summarising guidelines, organising differential diagnoses, general medication information", "Allowed if sources are verified"],
      ["Level 3: high", "Final diagnosis, treatment choice, prescribing or dosing, triage, decisions on individual patients", "AI must not be relied on"]
    ],
    sourceText: "The AI rules summarise the MOH guide on AI language tools in healthcare practice, approved in August 2026. Refer to the original MOH document for the full text.",
    sourceUrl: "https://kuwaittimes.com/article/47977/kuwait/other-news/moh-issues-guide-regulating-ai-use-in-healthcare/"
  };
  var SEED = (function () {
    var raw = "2026-12-21 A1,2026-12-28 A2,2027-01-04 D2,2027-01-11 B2,2027-01-18 B1,2027-01-25 D1,2027-02-01 C1,2027-02-08 E2,2027-02-15 E1,2027-02-22 C2,2027-03-01 D2,2027-03-08 A1,2027-03-15 D1,2027-03-22 A2,2027-03-29 B1,2027-04-05 E2,2027-04-12 B2,2027-04-19 C2,2027-04-26 E1,2027-05-03 C1,2027-05-10 D2,2027-05-17 -,2027-05-24 D1,2027-05-31 B1,2027-06-07 B2,2027-06-14 E2,2027-06-21 C2,2027-06-28 E1";
    return raw.split(",").map(function (x) {
      var p = x.split(" ");
      return p[1] === "-" ? { id: p[0] + "_break", date: p[0], kind: "break", unit: "", note: "Tentative Eid break", topic: "", option: "", presenter: "" }
                          : { id: p[0] + "_" + p[1], date: p[0], kind: "session", unit: p[1], note: "", topic: "", option: "", presenter: "" };
    });
  })();

  /* ---------- storage: this device (preview) or Firebase ---------- */
  function vals(obj) { return Object.keys(obj || {}).map(function (k) { var o = Object.assign({}, obj[k]); o.id = k; return o; }); }

  function LocalStore() {
    var KEY = "fhim-preview-v1", data = null, subs = [], user = null, userSubs = [];
    function seed() { var s = {}; SEED.forEach(function (x) { s[x.id] = x; }); return { config: { settings: DEF_SETTINGS, content: DEF_CONTENT }, sessions: s, registrations: {}, admins: { "demo.admin@example.com": { owner: true } }, history: {} }; }
    try { data = JSON.parse(localStorage.getItem(KEY)); } catch (e) { data = null; }
    if (!data || !data.sessions || !data.config) data = seed();
    function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} subs.forEach(function (f) { f(); }); }
    return {
      demo: true,
      watchPublic: function (cb) { function push() { cb({ settings: data.config.settings, content: data.config.content, sessions: vals(data.sessions) }); } subs.push(push); push(); },
      watchAdmin: function (cb) { function push() { if (user) cb({ regs: vals(data.registrations), admins: vals(data.admins), history: vals(data.history) }); } subs.push(push); userSubs.push(push); push(); },
      batch: function (ops) {
        ops.forEach(function (op) {
          var c = op.coll === "config" ? data.config : data[op.coll], id = op.id || uid();
          if (op.t === "del") delete c[id]; else c[id] = op.merge ? Object.assign({}, c[id] || {}, op.data) : op.data;
        });
        save(); return Promise.resolve();
      },
      signIn: function () { user = { email: "demo.admin@example.com", isAdmin: true, isOwner: true }; userSubs.forEach(function (f) { f(user); }); return Promise.resolve(); },
      signOut: function () { user = null; userSubs.forEach(function (f) { f(user); }); return Promise.resolve(); },
      onUser: function (cb) { userSubs.push(function () { cb(user); }); cb(user); },
      reset: function () { data = seed(); save(); }
    };
  }

  function FirebaseStore(cfg) {
    firebase.initializeApp(cfg);
    var db = firebase.firestore(), auth = firebase.auth(), user = null, userSubs = [], stops = [];
    function warn(e) { if (window.console) console.warn(e); }
    function list(query, cb) { return query.onSnapshot(function (s) { cb(s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; })); }, warn); }
    auth.onAuthStateChanged(function (u) {
      function tell() { userSubs.forEach(function (f) { f(user); }); }
      if (!u) { user = null; tell(); return; }
      var email = (u.email || "").toLowerCase();
      var ref = db.collection("admins").doc(email), main = email === String(cfg.ownerEmail || "").toLowerCase();
      ref.get().then(function (d) {
        if (!d.exists && main) return ref.set({ owner: true, addedBy: "setup" }).then(function () { user = { email: email, isAdmin: true, isOwner: true }; tell(); });
        user = { email: email, isAdmin: d.exists || main, isOwner: main || (d.exists && d.data().owner === true) }; tell();
      }).catch(function () { user = { email: email, isAdmin: false, isOwner: false }; tell(); });
    });
    return {
      demo: false,
      watchPublic: function (cb) {
        var st = { settings: null, content: null, sessions: null };
        function push() { if (st.sessions) cb({ settings: st.settings || DEF_SETTINGS, content: st.content || DEF_CONTENT, sessions: st.sessions }); }
        db.doc("config/settings").onSnapshot(function (d) { st.settings = d.exists ? d.data() : null; push(); }, warn);
        db.doc("config/content").onSnapshot(function (d) { st.content = d.exists ? d.data() : null; push(); }, warn);
        list(db.collection("sessions"), function (l) { st.sessions = l; push(); });
      },
      watchAdmin: function (cb) {
        userSubs.push(function () {
          stops.forEach(function (s) { s(); }); stops = [];
          if (!user || !user.isAdmin) return;
          var st = { regs: [], admins: [], history: [] };
          stops.push(list(db.collection("registrations"), function (l) { st.regs = l; cb(st); }));
          stops.push(list(db.collection("admins"), function (l) { st.admins = l; cb(st); }));
          stops.push(list(db.collection("history").orderBy("at", "desc").limit(200), function (l) { st.history = l; cb(st); }));
        });
      },
      batch: function (ops) {
        var b = db.batch();
        ops.forEach(function (op) {
          var ref = op.id ? db.collection(op.coll).doc(op.id) : db.collection(op.coll).doc();
          if (op.t === "del") b.delete(ref); else b.set(ref, op.data, { merge: !!op.merge });
        });
        return b.commit();
      },
      signIn: function () { return auth.signInWithPopup(new firebase.auth.GoogleAuthProvider()); },
      signOut: function () { return auth.signOut(); },
      onUser: function (cb) { userSubs.push(function () { cb(user); }); cb(user); }
    };
  }

  /* ---------- state ---------- */
  var store, S = { settings: DEF_SETTINGS, content: DEF_CONTENT, sessions: [], regs: [], admins: [], history: [], user: null };
  var view = { filter: "", regUnit: "", regSession: "", adminTab: "approvals", editing: null, posterPick: "" };
  try { view.filter = localStorage.getItem("fhim-unit") || ""; } catch (e) {}

  function sessions() { return S.sessions.slice().sort(byDate); }
  function realSessions() { return sessions().filter(function (s) { return s.kind !== "break"; }); }
  function nextSession() { var t = iso(today()), r = realSessions(); for (var i = 0; i < r.length; i++) if (r[i].date >= t) return r[i]; return null; }
  function units() { var u = {}; realSessions().forEach(function (s) { if (s.unit) u[s.unit] = 1; }); return Object.keys(u).sort(); }
  function optionTitles() { return (S.content.templates || []).map(function (t) { return t.title; }).filter(Boolean); }
  function settings() { return Object.assign({}, DEF_SETTINGS, S.settings || {}); }

  /* ---------- tabs ---------- */
  var TABS = ["timetable", "templates", "regulations", "register", "poster", "admin"];
  function showTab() {
    var name = (location.hash || "").slice(1);
    if (TABS.indexOf(name) < 0) name = "timetable";
    TABS.forEach(function (t) {
      var p = document.querySelector('[data-panel="' + t + '"]'); if (p) p.hidden = t !== name;
      var a = document.querySelector('[data-tab="' + t + '"]'); if (!a) return;
      if (t === name) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    if (name === "admin") renderAdmin(true);
  }

  /* ---------- poster ---------- */
  var FONT_BODY = '"Inter", system-ui, sans-serif', FONT_DISPLAY = '"Space Grotesk", "Inter", system-ui, sans-serif', FONT_AR = '"Noto Kufi Arabic", sans-serif';
  function fillPoster(root, s) {
    function part(n) { return root.querySelector('[data-p="' + n + '"]'); }
    function multi(node, arr) { clear(node); arr.forEach(function (l, i) { if (i) node.appendChild(document.createElement("br")); node.appendChild(document.createTextNode(l)); }); }
    var st = settings(), d = toDate(s.date);
    part("option").textContent = s.option || ""; part("option").hidden = !s.option;
    part("unit").textContent = "Unit " + s.unit;
    part("topic").textContent = s.topic || "Topic to be announced";
    part("presenter").textContent = "Presenter: " + (s.presenter || "to be announced");
    multi(part("date"), [DAYS[d.getDay()], longDate(d)]);
    multi(part("time"), st.timeLines.slice(0, 2));
    multi(part("place"), st.placeLines.slice(0, 3));
  }
  function drawPoster(s, marks) {
    var c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
    var x = c.getContext("2d"), INK = "#12305A", BLUE = "#1B62BC", SOFT = "#3F5675", st = settings(), d = toDate(s.date);
    function text(str, px, py, font, color, spacing, align) { x.font = font; x.fillStyle = color; x.textAlign = align || "left"; x.textBaseline = "middle"; if ("letterSpacing" in x) x.letterSpacing = (spacing || 0) + "px"; x.fillText(str, px, py); }
    function width(str, font, spacing) { x.font = font; if ("letterSpacing" in x) x.letterSpacing = (spacing || 0) + "px"; return x.measureText(str).width; }
    function rounded(px, py, w, h, r) { x.beginPath(); x.moveTo(px + r, py); x.arcTo(px + w, py, px + w, py + h, r); x.arcTo(px + w, py + h, px, py + h, r); x.arcTo(px, py + h, px, py, r); x.arcTo(px, py, px + w, py, r); x.closePath(); }
    function contain(img, px, py, w, h) { if (!img || !img.naturalWidth) return; var k = Math.min(w / img.naturalWidth, h / img.naturalHeight), dw = img.naturalWidth * k, dh = img.naturalHeight * k; x.drawImage(img, px + (w - dw) / 2, py + (h - dh) / 2, dw, dh); }
    function fit(str, font, max) { if (width(str, font, 0) <= max) return str; while (str.length > 1 && width(str + "…", font, 0) > max) str = str.slice(0, -1); return str + "…"; }
    x.fillStyle = "#EAF3FC"; x.fillRect(0, 0, 1080, 1350);
    x.fillStyle = "#FFFFFF"; x.fillRect(0, 0, 1080, 176);
    contain(marks[0], 64, 36, 104, 104);
    var enFont = "700 24px " + FONT_BODY, enW = width("FARWANIYA HOSPITAL", enFont, 1.5);
    text("FARWANIYA HOSPITAL", 190, 106, enFont, "#17357A", 1.5);
    x.direction = "rtl"; text("مستشفى الفروانية", 190 + enW, 72, "600 28px " + FONT_AR, "#17357A", 0, "right"); x.direction = "ltr";
    contain(marks[1], 716, 37, 300, 71);
    text("Farwaniya Hospital Internal Medicine", 1016, 127.5, "500 19px " + FONT_BODY, "#3A4658", 0.5, "right");
    text("SCIENTIFIC COMMITTEE  ·  WEEKLY SCIENTIFIC PROGRAM", 72, 266, "600 22px " + FONT_BODY, BLUE, 4);
    text("Scientific", 72, 372, "700 136px " + FONT_DISPLAY, INK, -3);
    text("Meeting", 72, 505, "700 136px " + FONT_DISPLAY, INK, -3);
    var pts = [0,50, 300,50, 328,50, 346,28, 362,50, 392,50, 410,72, 432,4, 456,86, 474,50, 520,50, 546,30, 574,50, 936,50];
    x.beginPath(); for (var i = 0; i < pts.length; i += 2) x[i ? "lineTo" : "moveTo"](72 + pts[i], 613 + pts[i + 1]);
    x.strokeStyle = BLUE; x.lineWidth = 5; x.lineJoin = "round"; x.lineCap = "round"; x.stroke();
    var tf = "600 38px " + FONT_BODY, words = (s.topic || "Topic to be announced").split(/\s+/), out = [], line = "";
    words.forEach(function (w) { var t = line ? line + " " + w : w; if (width(t, tf, 0) <= 936 || !line) line = t; else { out.push(line); line = w; } });
    if (line) out.push(line);
    if (out.length > 2) { out = out.slice(0, 2); out[1] = fit(out[1] + " \u2026", tf, 936); }
    var up = out.length > 1 ? 32 : 0, lh = out.length > 1 ? 44 : 47.5, byX = 72;
    if (s.option) {
      var pf = "700 26px " + FONT_BODY, label = fit(s.option, pf, 620), pw = width(label, pf, 0.5) + 52;
      x.fillStyle = BLUE; rounded(72, 747 - up, pw, 55, 27.5); x.fill();
      text(label, 98, 775.5 - up, pf, "#FFFFFF", 0.5); byX = 72 + pw + 20;
    }
    text("presented by", byX, 775 - up, "500 26px " + FONT_BODY, SOFT, 0);
    text(fit("Unit " + s.unit, "700 104px " + FONT_DISPLAY, 936), 72, 874 - up, "700 104px " + FONT_DISPLAY, BLUE, -2);
    out.forEach(function (l, i) { text(fit(l, tf, 936), 72, 963.5 - up + i * lh, tf, INK, 0); });
    text(fit("Presenter: " + (s.presenter || "to be announced"), "400 27px " + FONT_BODY, 936), 72, 939.6 - up + out.length * lh + 27.5, "400 27px " + FONT_BODY, SOFT, 0);
    x.save(); x.shadowColor = "rgba(18,48,90,.12)"; x.shadowBlur = 36; x.shadowOffsetY = 10; x.fillStyle = "#FFFFFF"; rounded(40, 1059, 1000, 251, 28); x.fill(); x.restore();
    var cols = [80, 396, 712], top = 1093;
    function icon(px, draw) { x.save(); x.translate(px, top); x.scale(44 / 24, 44 / 24); x.strokeStyle = "#17357A"; x.lineWidth = 1.8; x.lineCap = "round"; x.lineJoin = "round"; draw(); x.restore(); }
    icon(cols[0], function () { rounded(3, 5, 18, 16, 2.5); x.stroke(); x.stroke(new Path2D("M3 10h18M8 3v4M16 3v4")); });
    icon(cols[1], function () { x.beginPath(); x.arc(12, 12, 9, 0, Math.PI * 2); x.stroke(); x.stroke(new Path2D("M12 7v5l3.5 2")); });
    icon(cols[2], function () { x.stroke(new Path2D("M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5c0 5.3 7 11.5 7 11.5z")); x.beginPath(); x.arc(12, 9.5, 2.5, 0, Math.PI * 2); x.stroke(); });
    var lf = "600 18px " + FONT_BODY, vf = "700 29px " + FONT_BODY, pf2 = "700 24px " + FONT_BODY;
    text("DATE", cols[0], 1160, lf, "#4A5D78", 2.5); text("TIME", cols[1], 1160, lf, "#4A5D78", 2.5); text("PLACE", cols[2], 1160, lf, "#4A5D78", 2.5);
    text(DAYS[d.getDay()], cols[0], 1200.5, vf, INK, 0); text(longDate(d), cols[0], 1236.8, vf, INK, 0);
    st.timeLines.slice(0, 2).forEach(function (l, i) { text(fit(l, vf, 290), cols[1], 1200.5 + i * 36.3, vf, INK, 0); });
    st.placeLines.slice(0, 3).forEach(function (l, i) { text(fit(l, pf2, 300), cols[2], 1198 + i * 31.2, pf2, INK, 0); });
    return c;
  }
  var fontsReady = (function () {
    var wait = new Promise(function (ok) { setTimeout(ok, 2500); });
    if (!document.fonts || !document.fonts.load) return wait;
    var loads = ['700 136px "Space Grotesk"', '400 27px "Inter"', '500 26px "Inter"', '600 38px "Inter"', '700 29px "Inter"'].map(function (f) { return document.fonts.load(f); });
    loads.push(document.fonts.load('600 28px "Noto Kufi Arabic"', "مستشفى"));
    return Promise.race([Promise.all(loads).catch(function () {}), wait]);
  })();
  var heroPoster = $("hero-poster"), posterCopy = $("poster-copy");
  var marksReady = Promise.all([].map.call(heroPoster.querySelectorAll(".p-head img"), function (img) {
    return img.complete ? img : new Promise(function (ok) { img.addEventListener("load", function () { ok(img); }); img.addEventListener("error", function () { ok(img); }); });
  }));
  function pictureFor(wrap, s) {
    var stamp = wrap.__stamp = (wrap.__stamp || 0) + 1;
    Promise.all([marksReady, fontsReady]).then(function (r) {
      if (wrap.__stamp !== stamp) return;
      try {
        var canvas = drawPoster(s, r[0]), url = canvas.toDataURL("image/png"), img = wrap.querySelector(".poster-img");
        if (!img) { img = document.createElement("img"); img.className = "poster-img"; img.width = 1080; img.height = 1350; wrap.appendChild(img); }
        img.src = url;
        img.alt = "Scientific Meeting announcement: Unit " + s.unit + ", " + longDate(toDate(s.date));
        wrap.__canvas = canvas; wrap.classList.add("as-image");
      } catch (e) { wrap.classList.remove("as-image"); }
    });
  }
  function renderPosters() {
    var real = realSessions(), shown = nextSession() || real[real.length - 1];
    heroPoster.hidden = !shown;
    if (!shown) return;
    fillPoster(heroPoster, shown); pictureFor(heroPoster, shown);
    if (!posterCopy.querySelector(".poster")) posterCopy.appendChild(heroPoster.querySelector(".poster").cloneNode(true));
    var pick = $("poster-pick"), keep = view.posterPick; clear(pick);
    real.forEach(function (s) { var o = el("option", shortDate(toDate(s.date)) + " - Unit " + s.unit); o.value = s.id; pick.appendChild(o); });
    pick.value = real.some(function (s) { return s.id === keep; }) ? keep : shown.id;
    renderPosterCopy();
  }
  function renderPosterCopy() {
    var id = $("poster-pick").value, s = S.sessions.filter(function (x) { return x.id === id; })[0];
    if (s && posterCopy.querySelector(".poster")) { fillPoster(posterCopy, s); pictureFor(posterCopy, s); }
  }

  /* ---------- public pages ---------- */
  function renderTimetable() {
    var wrap = clear($("tt-years")), pick = view.filter, years = {}, months = {}, t = today(), next = nextSession();
    var filter = $("unit-filter"); clear(filter); addOpt(filter, "All units", "");
    units().forEach(function (u) { var o = el("option", "Unit " + u); o.value = u; filter.appendChild(o); });
    if (units().indexOf(pick) < 0) pick = view.filter = "";
    filter.value = pick;
    if (!S.sessions.length) { add(wrap, el("p", "The timetable will appear here soon.", "note")); return; }
    function bodyFor(d) {
      var y = d.getFullYear(), key = y + "-" + d.getMonth();
      if (months[key]) return months[key];
      if (!years[y]) { years[y] = add(el("div", null, "year"), el("h3", String(y))); wrap.appendChild(years[y]); }
      var box = document.createElement("details"); box.className = "panel month";
      var count = el("span", "", "month-count");
      add(box, add(document.createElement("summary"), el("span", MONTHS[d.getMonth()], "month-name"), count));
      var table = document.createElement("table"), hr = document.createElement("tr");
      ["Day", "Unit", "Topic", "Presenter"].forEach(function (h) { hr.appendChild(el("th", h)); });
      var body = document.createElement("tbody");
      add(table, add(document.createElement("thead"), hr), body);
      add(box, add(el("div", null, "scroll"), table)); years[y].appendChild(box);
      return (months[key] = { body: body, box: box, count: count, n: 0 });
    }
    sessions().forEach(function (s) {
      var d = toDate(s.date), tr = document.createElement("tr"), m;
      if (s.kind === "break") {
        if (pick) return;
        m = bodyFor(d); tr.className = "break";
        var c = el("td", "No session" + (s.note ? ": " + s.note : "")); c.colSpan = 3;
        add(tr, el("td", ordinal(d.getDate()), "date"), c); m.body.appendChild(tr); return;
      }
      if (pick && s.unit !== pick) return;
      m = bodyFor(d); m.n++;
      if (d < t) tr.className = "past";
      if (next && s.id === next.id) { tr.className = "is-next"; m.box.open = true; }
      if (pick) m.box.open = true;
      var u = el("td", s.unit, "unit"); if (next && s.id === next.id) u.appendChild(el("span", "Next", "tag"));
      var topic = s.topic ? s.topic + (s.option ? " (" + s.option + ")" : "") : "";
      add(tr, el("td", ordinal(d.getDate()), "date"), u, el("td", topic || "To be announced", topic ? "" : "tba"), el("td", s.presenter || "To be announced", s.presenter ? "" : "tba"));
      m.body.appendChild(tr);
    });
    Object.keys(months).forEach(function (k) { var m = months[k]; m.count.textContent = m.n + (m.n === 1 ? " session" : " sessions"); });
  }
  function renderContent() {
    var c = S.content || DEF_CONTENT, st = settings();
    $("tpl-sub").textContent = "Choose one of the options for your session and follow its slide outline. " + (st.length || "");
    var grid = clear($("tpl-grid"));
    (c.templates || []).forEach(function (t, i) {
      var ol = el("ol"); (t.steps || []).forEach(function (s) { ol.appendChild(el("li", s)); });
      add(grid, add(el("div", null, "panel pad template"), el("small", "Option " + (i + 1)), el("h3", t.title), t.blurb ? el("p", t.blurb) : null, ol));
    });
    [["tpl-resources", c.resources], ["rule-patient", c.patient], ["rule-ai", c.ai]].forEach(function (p) { var ul = clear($(p[0])); (p[1] || []).forEach(function (l) { ul.appendChild(richLine(l)); }); });
    var lv = clear($("rule-levels"));
    (c.levels || []).forEach(function (r) { add(lv, add(document.createElement("tr"), el("td", r[0] || ""), el("td", r[1] || ""), el("td", r[2] || ""))); });
    var src = clear($("rule-source")); src.appendChild(document.createTextNode((c.sourceText || "") + " "));
    if (/^https:\/\//.test(c.sourceUrl || "")) { var a = el("a", "Source"); a.href = c.sourceUrl; src.appendChild(a); }
    var notice = $("notice"); notice.textContent = st.notice || ""; notice.hidden = !st.notice;
    var cl = $("contacts-line"), cs = (st.contacts || []).filter(Boolean); cl.hidden = !cs.length; cl.textContent = cs.length ? "Contacts: " + cs.join("  ·  ") : "";
  }
  function renderRegister() {
    var box = clear($("reg-units")), us = units();
    if (us.indexOf(view.regUnit) < 0) { view.regUnit = ""; view.regSession = ""; }
    us.forEach(function (u) { var b = button(u, "unit-btn", function () { view.regUnit = u; view.regSession = ""; renderRegister(); }); b.setAttribute("aria-pressed", u === view.regUnit ? "true" : "false"); box.appendChild(b); });
    var dates = clear($("reg-dates")), t = iso(today());
    if (!view.regUnit) add(dates, el("p", "Choose your unit first.", "note"));
    else {
      var list = realSessions().filter(function (s) { return s.unit === view.regUnit && s.date >= t; });
      if (!list.some(function (s) { return s.id === view.regSession; })) view.regSession = "";
      if (!list.length) add(dates, el("p", "No upcoming sessions for Unit " + view.regUnit + ".", "note"));
      list.forEach(function (s) { var b = button(shortDate(toDate(s.date)), "btn", function () { view.regSession = s.id; renderRegister(); }); b.setAttribute("aria-pressed", s.id === view.regSession ? "true" : "false"); dates.appendChild(b); });
    }
    var opt = $("reg-option"), keep = opt.value; clear(opt); addOpt(opt, "Choose an option", "");
    optionTitles().forEach(function (o) { opt.appendChild(el("option", o)); });
    if (optionTitles().indexOf(keep) >= 0) opt.value = keep;
  }
  function say(node, text, kind) { node.textContent = text; node.className = "msg" + (kind ? " " + kind : ""); node.hidden = !text; }
  $("reg-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var msg = $("reg-msg"), s = S.sessions.filter(function (x) { return x.id === view.regSession; })[0];
    var presenter = $("reg-presenter").value.trim(), option = $("reg-option").value, topic = $("reg-topic").value.trim();
    if (!view.regUnit) return say(msg, "Choose your unit.", "err");
    if (!s) return say(msg, "Choose your date.", "err");
    if (!presenter) return say(msg, "Enter the presenter name.", "err");
    if (!option) return say(msg, "Choose a presentation option.", "err");
    if (!topic) return say(msg, "Enter the topic title.", "err");
    var btn = $("reg-submit"); btn.disabled = true; say(msg, "Sending.");
    store.batch([{ t: "set", coll: "registrations", data: { sessionId: s.id, date: s.date, unit: s.unit, presenter: presenter.slice(0, 80), option: option, topic: topic.slice(0, 140), status: "pending", createdAt: new Date().toISOString() } }])
      .then(function () { $("reg-presenter").value = ""; $("reg-topic").value = ""; $("reg-option").value = ""; view.regSession = ""; renderRegister(); say(msg, "Sent. Your topic for " + shortDate(toDate(s.date)) + " (Unit " + s.unit + ") will appear once the committee approves it.", "ok"); })
      .catch(function () { say(msg, "The registration could not be sent. Check your connection and try again.", "err"); })
      .then(function () { btn.disabled = false; });
  });

  /* ---------- admin ---------- */
  function log(action, detail) { return { t: "set", coll: "history", data: { at: new Date().toISOString(), by: S.user ? S.user.email : "", action: action, detail: detail || "" } }; }
  function run(ops, done) { return store.batch(ops).then(function () { if (done) done(); }).catch(function () { adminMsg("That change could not be saved. Check your connection and that you are still signed in.", "err"); }); }
  var adminNote = null;
  function adminMsg(text, kind) { if (adminNote) say(adminNote, text, kind || "ok"); }
  function sessionLabel(s) { return shortDate(toDate(s.date)) + (s.kind === "break" ? " (no session)" : " - Unit " + s.unit); }

  function renderAdmin(force) {
    var root = $("admin-root");
    if ($("admin").hidden) return;
    if (!force && root.__built && ["details", "text"].indexOf(view.adminTab) >= 0) return;
    if (!force && root.__built && view.adminTab === "timetable" && (view.editing || root.__importing)) return;
    root.__built = true; root.__importing = false; clear(root); adminNote = null;
    if (!S.user) {
      add(root, add(el("div", null, "panel pad"), el("p", store.demo ? "This is the preview. Open the admin page to try approving a registration and editing the timetable." : "Sign in with the Google account the committee has registered as an admin."),
        button(store.demo ? "Open the admin page" : "Sign in with Google", "btn", function () { store.signIn().catch(function () { adminMsg("Sign-in did not complete.", "err"); }); })));
      return;
    }
    var who = add(el("div", null, "who"), el("span", "Signed in as " + S.user.email), button("Sign out", "btn small ghost", function () { store.signOut(); }));
    if (!S.user.isAdmin) { add(root, add(el("div", null, "panel pad"), who, el("p", "This account is not on the admin list. Ask a committee owner to add it."))); return; }
    var pending = S.regs.filter(function (r) { return r.status === "pending"; }).length;
    var tabs = el("div", null, "admin-tabs");
    [["approvals", "Approvals"], ["timetable", "Timetable"], ["details", "Details"], ["text", "Templates and rules"], ["admins", "Admins"], ["history", "History"], ["export", "Export"]].forEach(function (t) {
      var b = button(t[1], "", function () { view.adminTab = t[0]; view.editing = null; renderAdmin(true); });
      b.setAttribute("aria-pressed", view.adminTab === t[0] ? "true" : "false");
      if (t[0] === "approvals" && pending) b.appendChild(el("span", String(pending), "badge"));
      tabs.appendChild(b);
    });
    adminNote = el("div", "", "msg"); adminNote.hidden = true; adminNote.setAttribute("role", "status");
    var body = el("div", null, "cards");
    add(root, add(el("div", null, "cards"), who, tabs, adminNote, body));
    ({ approvals: adminApprovals, timetable: adminTimetable, details: adminDetails, text: adminText, admins: adminAdmins, history: adminHistory, export: adminExport })[view.adminTab](body, root);
  }

  function regCard(r) {
    var card = el("div", null, "panel pad");
    var head = add(el("div", null, "card-head"), el("b", shortDate(toDate(r.date)) + " - Unit " + r.unit), el("span", r.status, "status " + r.status));
    var kv = el("dl", null, "kv");
    [["Topic", r.topic], ["Option", r.option], ["Presenter", r.presenter], ["Sent", r.createdAt ? new Date(r.createdAt).toLocaleString() : ""], ["Decided by", r.decidedBy || ""]].forEach(function (p) { if (p[1]) add(kv, el("dt", p[0]), el("dd", p[1])); });
    return add(card, head, kv);
  }
  function decide(r, status) {
    var ops = [{ t: "set", coll: "registrations", id: r.id, merge: true, data: { status: status, decidedBy: S.user.email, decidedAt: new Date().toISOString() } },
               log(status === "approved" ? "Approved a registration" : "Rejected a registration", shortDate(toDate(r.date)) + ", Unit " + r.unit + ": " + r.topic)];
    var s = S.sessions.filter(function (x) { return x.id === r.sessionId; })[0];
    if (status === "approved") {
      if (!s) return adminMsg("That session is no longer in the timetable, so this entry cannot be approved. Reject it and ask the unit to register again.", "err");
      ops.push({ t: "set", coll: "sessions", id: s.id, merge: true, data: { topic: r.topic, option: r.option, presenter: r.presenter } });
    }
    run(ops, function () { adminMsg(status === "approved" ? "Approved. It now shows on the timetable and the poster." : "Rejected."); });
  }
  function adminApprovals(body) {
    var waiting = S.regs.filter(function (r) { return r.status === "pending"; }).sort(byDate);
    add(body, el("h3", "Waiting for approval"));
    if (!waiting.length) add(body, el("p", "Nothing is waiting. New registrations appear here.", "note"));
    waiting.forEach(function (r) {
      var card = regCard(r);
      add(card, add(el("div", null, "row"), button("Approve", "btn small", function () { decide(r, "approved"); }), button("Reject", "btn small ghost", function () { decide(r, "rejected"); })));
      body.appendChild(card);
    });
    var done = S.regs.filter(function (r) { return r.status !== "pending"; }).sort(function (a, b) { return (b.decidedAt || "") < (a.decidedAt || "") ? -1 : 1; });
    if (done.length) {
      var box = document.createElement("details"); box.className = "panel month";
      add(box, add(document.createElement("summary"), el("span", "Already decided", "month-name"), el("span", String(done.length), "month-count")));
      var inner = el("div", null, "cards"); inner.style.padding = "14px";
      done.slice(0, 60).forEach(function (r) { inner.appendChild(regCard(r)); });
      add(body, add(box, inner));
    }
  }

  function sessionForm(s, isNew) {
    var f = el("div", null, "form"), kind = document.createElement("select");
    addOpt(kind, "Session", "session"); addOpt(kind, "No session (break)", "break"); kind.value = s.kind || "session";
    var date = input(s.date, "date"), unit = input(s.unit, "text", 12), note = input(s.note, "text", 80), topic = input(s.topic, "text", 140), presenter = input(s.presenter, "text", 80);
    var option = document.createElement("select"); addOpt(option, "None", ""); optionTitles().forEach(function (o) { option.appendChild(el("option", o)); }); option.value = s.option || "";
    add(f, add(el("div", null, "row"), field("Date", date), field("Type", kind), field("Unit", unit)),
           add(el("div", null, "row"), field("Topic", topic), field("Option", option), field("Presenter", presenter)),
           field("Reason shown for a break", note));
    var confirmDel = false;
    var actions = add(el("div", null, "row"), button(isNew ? "Add to timetable" : "Save", "btn small", function () {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date.value)) return adminMsg("Choose a date.", "err");
      var k = kind.value, u = unit.value.trim().toUpperCase();
      if (k === "session" && !u) return adminMsg("Enter the unit.", "err");
      var data = { date: date.value, kind: k, unit: k === "break" ? "" : u, note: note.value.trim(), topic: k === "break" ? "" : topic.value.trim(), option: k === "break" ? "" : option.value, presenter: k === "break" ? "" : presenter.value.trim() };
      view.editing = null;
      run([{ t: "set", coll: "sessions", id: isNew ? uid() : s.id, data: data }, log(isNew ? "Added a session" : "Edited a session", sessionLabel(data))], function () { adminMsg("Saved."); renderAdmin(true); });
    }), button("Cancel", "btn small ghost", function () { view.editing = null; renderAdmin(true); }));
    if (!isNew) actions.appendChild(button("Delete", "btn small ghost", function (e) {
      if (!confirmDel) { confirmDel = true; e.target.textContent = "Tap again to delete"; e.target.className = "btn small danger"; return; }
      view.editing = null; run([{ t: "del", coll: "sessions", id: s.id }, log("Deleted a session", sessionLabel(s))], function () { adminMsg("Deleted."); renderAdmin(true); });
    }));
    return add(f, actions);
  }
  function parseDate(str) {
    var m, s = String(str).trim(), mon = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
    function ok(y, mo, d) { var dt = new Date(y, mo - 1, d); return dt.getFullYear() === y && dt.getMonth() === mo - 1 && dt.getDate() === d ? iso(dt) : null; }
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return ok(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/))) return ok(+m[3], +m[2], +m[1]);
    if ((m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?[\s\-]+([A-Za-z]{3,})[\s\-,]+(\d{4})$/)) && mon.indexOf(m[2].slice(0, 3).toLowerCase()) >= 0) return ok(+m[3], mon.indexOf(m[2].slice(0, 3).toLowerCase()) + 1, +m[1]);
    if ((m = s.match(/^([A-Za-z]{3,})\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/)) && mon.indexOf(m[1].slice(0, 3).toLowerCase()) >= 0) return ok(+m[3], mon.indexOf(m[1].slice(0, 3).toLowerCase()) + 1, +m[2]);
    return null;
  }
  function parseTable(text) {
    var good = [], bad = [];
    lines(text).forEach(function (raw) {
      var cells = raw.split(/\t|;|,(?!\s*\d{4})|\s{2,}|\s+-\s+/).map(function (c) { return c.trim(); }).filter(Boolean), date = null, rest = [];
      if (cells.length === 1) { var m = raw.match(/^(.*\d{4})\s+(.+)$/); if (m) cells = [m[1].trim(), m[2].trim()]; }
      cells.forEach(function (c) { var d = !date && parseDate(c.replace(/^(mon|tue|wed|thu|fri|sat|sun)[a-z]*,?\s+/i, "")); if (d) date = d; else rest.push(c); });
      if (!date) { if (!/date|unit/i.test(raw)) bad.push(raw); return; }
      var unit = (rest[0] || "").replace(/^unit\s*/i, "").trim().toUpperCase();
      if (!unit || /^(NO SESSION|BREAK|HOLIDAY|-)/.test(unit)) good.push({ date: date, kind: "break", unit: "", note: rest.slice(unit === "-" || !unit ? 1 : 0).join(" ").replace(/^no session:?\s*/i, "") || "", topic: "", option: "", presenter: "" });
      else good.push({ date: date, kind: "session", unit: unit.slice(0, 12), note: "", topic: "", option: "", presenter: "" });
    });
    return { good: good.sort(byDate), bad: bad };
  }
  function sheetToLines(rows) {
    var di = -1, ui = -1, start = 0, out = [];
    for (var r = 0; r < Math.min(rows.length, 20); r++) {
      var low = rows[r].map(function (c) { return String(c == null ? "" : c).toLowerCase().trim(); });
      var d = -1, u = -1; low.forEach(function (c, i) { if (d < 0 && /date/.test(c)) d = i; if (u < 0 && /^unit/.test(c)) u = i; });
      if (d >= 0 && u >= 0) { di = d; ui = u; start = r + 1; break; }
    }
    rows.slice(start).forEach(function (row) {
      var cells = row.map(function (c) { return String(c == null ? "" : c).trim(); }), date = null, at = -1;
      if (di >= 0) { date = parseDate(cells[di] || ""); at = di; }
      else for (var i = 0; i < cells.length && !date; i++) { date = parseDate(cells[i]); at = i; }
      if (!date) return;
      var unit = ui >= 0 ? (cells[ui] || "") : (cells.slice(at + 1).filter(Boolean)[0] || "");
      if (!unit || /^(no session|break|holiday|-)/i.test(unit)) {
        var note = cells.filter(function (c, i) { return i !== at && c && !/^no session$/i.test(c) && !/^\d+$/.test(c) && !parseDate(c); }).join(" ");
        out.push(date + "\tNo session\t" + note);
      } else out.push(date + "\t" + unit);
    });
    return out.join("\n");
  }
  function adminTimetable(body, root) {
    var all = sessions();
    if (!all.length) add(body, add(el("div", null, "panel pad"), el("p", "The timetable is empty."), button("Load the starting timetable (December 2026 to June 2027)", "btn small", function () {
      var ops = SEED.map(function (s) { var d = Object.assign({}, s); delete d.id; return { t: "set", coll: "sessions", id: s.id, data: d }; });
      ops.push({ t: "set", coll: "config", id: "settings", data: DEF_SETTINGS }, { t: "set", coll: "config", id: "content", data: Object.assign({}, DEF_CONTENT, { levels: DEF_CONTENT.levels.map(function (r) { return { a: r[0], b: r[1], c: r[2] }; }) }) }, log("Loaded the starting timetable", ""));
      run(ops, function () { adminMsg("Loaded."); });
    })));
    if (view.editing === "new") add(body, add(el("div", null, "panel pad"), el("h3", "Add a session"), sessionForm({ date: "", kind: "session", unit: "" }, true)));
    else add(body, add(el("div", null, "row"), button("Add a session", "btn small", function () { view.editing = "new"; renderAdmin(true); })));

    var table = document.createElement("table"); table.className = "admin-table";
    var hr = document.createElement("tr"); ["Date", "Unit", "Topic", "Presenter", ""].forEach(function (h) { hr.appendChild(el("th", h)); });
    var tb = document.createElement("tbody"); add(table, add(document.createElement("thead"), hr), tb);
    all.forEach(function (s) {
      if (view.editing === s.id) { var td = el("td"); td.colSpan = 5; add(td, sessionForm(s, false)); add(tb, add(document.createElement("tr"), td)); return; }
      var tr = document.createElement("tr"); if (s.kind === "break") tr.className = "break";
      var last = el("td"); add(last, button("Edit", "btn small ghost", function () { view.editing = s.id; renderAdmin(true); }));
      if (s.kind === "break") { var c = el("td", "No session" + (s.note ? ": " + s.note : "")); c.colSpan = 3; add(tr, el("td", shortDate(toDate(s.date)), "date"), c, last); }
      else add(tr, el("td", shortDate(toDate(s.date)), "date"), el("td", s.unit, "unit"), el("td", s.topic ? s.topic + (s.option ? " (" + s.option + ")" : "") : "", ""), el("td", s.presenter || ""), last);
      tb.appendChild(tr);
    });
    add(body, add(el("div", null, "panel scroll"), table));

    /* swap two sessions */
    var real = realSessions(), a = document.createElement("select"), b = document.createElement("select");
    real.forEach(function (s) { [a, b].forEach(function (sel) { var o = el("option", sessionLabel(s)); o.value = s.id; sel.appendChild(o); }); });
    if (real.length > 1) { b.selectedIndex = 1;
      add(body, add(el("div", null, "panel pad"), el("h3", "Swap two units"), el("p", "The two units trade dates. Any topic and presenter move with their unit.", "note"),
        add(el("div", null, "row"), field("First session", a), field("Second session", b)),
        add(el("div", null, "row"), button("Swap", "btn small", function () {
          var x = real.filter(function (s) { return s.id === a.value; })[0], y = real.filter(function (s) { return s.id === b.value; })[0];
          if (!x || !y || x.id === y.id) return adminMsg("Choose two different sessions.", "err");
          function carry(from) { return { unit: from.unit, topic: from.topic || "", option: from.option || "", presenter: from.presenter || "" }; }
          run([{ t: "set", coll: "sessions", id: x.id, merge: true, data: carry(y) }, { t: "set", coll: "sessions", id: y.id, merge: true, data: carry(x) },
               log("Swapped two units", shortDate(toDate(x.date)) + " now Unit " + y.unit + "; " + shortDate(toDate(y.date)) + " now Unit " + x.unit)], function () { adminMsg("Swapped."); });
        }))));
    }

    /* clear a period, for example a summer stop */
    var from = input("", "date"), to = input("", "date"), why = input("", "text", 80), sure = false;
    add(body, add(el("div", null, "panel pad"), el("h3", "Stop the program for a period"), el("p", "Removes every session between two dates, for example over the summer. You can leave one line on the timetable that says why.", "note"),
      add(el("div", null, "row"), field("From", from, "gap-from"), field("To", to, "gap-to")), field("Reason to show on the timetable (optional)", why, "gap-why"),
      add(el("div", null, "row"), button("Remove sessions in this period", "btn small ghost", function (e) {
        if (!from.value || !to.value || from.value > to.value) return adminMsg("Choose a start date and a later end date.", "err");
        var hit = S.sessions.filter(function (s) { return s.date >= from.value && s.date <= to.value; });
        if (!sure) { sure = true; e.target.textContent = "Tap again to remove " + hit.length + " lines"; e.target.className = "btn small danger"; return; }
        var ops = hit.map(function (s) { return { t: "del", coll: "sessions", id: s.id }; });
        if (why.value.trim()) ops.push({ t: "set", coll: "sessions", id: uid(), data: { date: from.value, kind: "break", unit: "", note: why.value.trim() + " (until " + shortDate(toDate(to.value)) + ")", topic: "", option: "", presenter: "" } });
        ops.push(log("Stopped the program for a period", shortDate(toDate(from.value)) + " to " + shortDate(toDate(to.value)) + ", " + hit.length + " lines removed"));
        run(ops, function () { adminMsg("Removed."); renderAdmin(true); });
      }))));

    /* new cycle from Excel or by pasting */
    var box = area("", 6), preview = el("div", null, "cards"), mode = document.createElement("select");
    box.placeholder = "Paste one line per Monday: the date, then the unit.\n4 Jan 2027\tD2\n11/01/2027, B2\n2027-05-17  No session  Eid break";
    addOpt(mode, "Replace all upcoming sessions with this list", "replace"); addOpt(mode, "Add this list to the timetable", "add");
    box.addEventListener("input", function () { root.__importing = !!box.value.trim(); });
    var file = document.createElement("input"); file.type = "file"; file.accept = ".xlsx,.xls,.csv,.txt";
    file.addEventListener("change", function () {
      var f = file.files && file.files[0]; if (!f) return;
      function done(text) {
        box.value = text; root.__importing = !!text.trim();
        if (!text.trim()) return adminMsg("No dates were found in that file. It needs a column of dates and a column of units.", "err");
        var check = [].filter.call(root.querySelectorAll("button"), function (b) { return b.textContent === "Check the list"; })[0]; if (check) check.click();
      }
      var reader = new FileReader();
      if (/\.(csv|txt)$/i.test(f.name)) { reader.onload = function () { done(String(reader.result)); }; reader.readAsText(f); return; }
      adminMsg("Reading the file.");
      reader.onload = function () {
        loadScript(window.FHIM_XLSX_URL || "https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js").then(function () {
          var wb = XLSX.read(new Uint8Array(reader.result), { type: "array", cellDates: true });
          var rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, dateNF: "yyyy-mm-dd", defval: "" });
          adminMsg("File read: " + f.name + ". Check the list below before loading it."); done(sheetToLines(rows));
        }).catch(function () { adminMsg("The Excel file could not be read. Save it as .xlsx and try again, or paste the dates and units below.", "err"); });
      };
      reader.readAsArrayBuffer(f);
    });
    add(body, add(el("div", null, "panel pad"), el("h3", "Load a new timetable from Excel"), el("p", "Upload an Excel file that has a column of dates and a column of units, or copy those two columns and paste them below. A row with no unit, or with the words No session, becomes a break. Dates can be written as 4 Jan 2027, 04/01/2027 (day first), or 2027-01-04.", "note"),
      field("Excel file (.xlsx or .csv)", file, "import-file"), field("Or paste the table", box, "import-box"), field("What to do", mode, "import-mode"),
      add(el("div", null, "row"), button("Check the list", "btn small ghost", function () {
        var p = parseTable(box.value); clear(preview);
        if (!p.good.length) { add(preview, el("p", "No dates could be read from that text.", "msg err")); return; }
        var t = document.createElement("table"), tb2 = document.createElement("tbody"); t.className = "admin-table";
        p.good.forEach(function (s) { var d = toDate(s.date); add(tb2, add(document.createElement("tr"), el("td", DAYS[d.getDay()] + " " + shortDate(d), "date"), el("td", s.kind === "break" ? "No session" + (s.note ? ": " + s.note : "") : "Unit " + s.unit))); });
        add(t, tb2); add(preview, el("p", p.good.length + " lines read." + (p.bad.length ? " " + p.bad.length + " could not be read and will be skipped: " + p.bad.slice(0, 3).join(" | ") : ""), "msg" + (p.bad.length ? " err" : " ok")), add(el("div", null, "panel scroll"), t));
        var notMonday = p.good.filter(function (s) { return toDate(s.date).getDay() !== 1; }).length;
        if (notMonday) add(preview, el("p", notMonday + " of these dates are not Mondays. Check them before loading.", "msg err"));
        add(preview, button("Load this timetable", "btn small", function () {
          var ops = [], t0 = iso(today());
          if (mode.value === "replace") S.sessions.forEach(function (s) { if (s.date >= t0) ops.push({ t: "del", coll: "sessions", id: s.id }); });
          p.good.forEach(function (s) { ops.push({ t: "set", coll: "sessions", id: uid(), data: s }); });
          ops.push(log("Loaded a timetable by pasting", p.good.length + " lines, " + (mode.value === "replace" ? "replacing upcoming sessions" : "added")));
          root.__importing = false;
          run(ops, function () { adminMsg("Timetable loaded."); renderAdmin(true); });
        }));
      })), preview));
  }

  function adminDetails(body) {
    var st = settings();
    var t1 = input(st.timeLines[0] || "", "text", 24), t2 = input(st.timeLines[1] || "", "text", 24), place = area(st.placeLines.join("\n"), 3), length = input(st.length, "text", 120), notice = input(st.notice, "text", 140), contacts = area((st.contacts || []).join("\n"), 3);
    add(body, add(el("div", null, "panel pad"), el("h3", "Details shown on the website and the poster"),
      add(el("div", null, "row"), field("Time, first line", t1, "set-t1"), field("Time, second line", t2, "set-t2")),
      field("Place (up to three short lines)", place, "set-place"), field("Session length, shown on the Templates tab", length, "set-length"),
      field("Notice at the top of the website (leave empty for none)", notice, "set-notice"), field("Contacts, one per line (for example: Timetable: name)", contacts, "set-contacts"),
      add(el("div", null, "row"), button("Save details", "btn small", function () {
        var data = { timeLines: [t1.value.trim(), t2.value.trim()].filter(Boolean), placeLines: lines(place.value).slice(0, 3), length: length.value.trim(), notice: notice.value.trim(), contacts: lines(contacts.value) };
        run([{ t: "set", coll: "config", id: "settings", data: data }, log("Edited the details", "Time, place, notice or contacts")], function () { adminMsg("Saved. The website and the poster now show the new details."); });
      }))));
  }
  function adminText(body) {
    var c = S.content || DEF_CONTENT, tpl = [];
    (c.templates || []).forEach(function (t, i) {
      var title = input(t.title, "text", 60), blurb = input(t.blurb, "text", 140), steps = area((t.steps || []).join("\n"), 9);
      tpl.push({ title: title, blurb: blurb, steps: steps });
      add(body, add(el("div", null, "panel pad"), el("h3", "Option " + (i + 1)), field("Name", title, "tpl-title-" + i), field("Short description", blurb, "tpl-blurb-" + i), field("Slide outline, one slide per line", steps, "tpl-steps-" + i)));
    });
    var res = area((c.resources || []).join("\n"), 5), pat = area((c.patient || []).join("\n"), 5), ai = area((c.ai || []).join("\n"), 6);
    var lev = area((c.levels || []).map(function (r) { return r.join(" | "); }).join("\n"), 4), st = area(c.sourceText || "", 3), su = input(c.sourceUrl || "", "url", 300);
    add(body, add(el("div", null, "panel pad"), el("h3", "Resources and regulations"), el("p", "One item per line. Text before a colon is shown in bold.", "note"),
      field("Recommended resources", res, "txt-res"), field("Patient information rules", pat, "txt-pat"), field("AI tool rules", ai, "txt-ai"),
      field("Risk levels, one per line as: level | examples | rule", lev, "txt-lev"), field("Source note", st, "txt-src"), field("Source link (https)", su, "txt-url"),
      add(el("div", null, "row"), button("Save templates and rules", "btn small", function () {
        var data = { templates: tpl.map(function (t) { return { title: t.title.value.trim(), blurb: t.blurb.value.trim(), steps: lines(t.steps.value) }; }).filter(function (t) { return t.title; }),
          resources: lines(res.value), patient: lines(pat.value), ai: lines(ai.value),
          levels: lines(lev.value).map(function (l) { var p = l.split("|").map(function (x) { return x.trim(); }); return [p[0] || "", p[1] || "", p[2] || ""]; }),
          sourceText: st.value.trim(), sourceUrl: su.value.trim() };
        /* Firestore cannot store a list of lists, so risk levels are saved as objects */
        var saved = Object.assign({}, data, { levels: data.levels.map(function (r) { return { a: r[0], b: r[1], c: r[2] }; }) });
        run([{ t: "set", coll: "config", id: "content", data: saved }, log("Edited the templates and rules", "")], function () { adminMsg("Saved."); });
      }))));
  }
  function adminAdmins(body) {
    var owners = S.admins.filter(function (a) { return a.owner; }).length;
    var table = document.createElement("table"), tb = document.createElement("tbody"); table.className = "admin-table";
    S.admins.slice().sort(function (a, b) { return a.id < b.id ? -1 : 1; }).forEach(function (a) {
      var last = el("td"), name = el("td", a.id); if (a.owner) name.appendChild(el("span", "Owner", "tag"));
      if (S.user.isOwner && !(a.owner && owners < 2) && a.id !== S.user.email) {
        var sure = false;
        last.appendChild(button("Remove", "btn small ghost", function (e) { if (!sure) { sure = true; e.target.textContent = "Tap again to remove"; e.target.className = "btn small danger"; return; } run([{ t: "del", coll: "admins", id: a.id }, log("Removed an admin", a.id)], function () { adminMsg("Removed."); }); }));
      }
      add(tb, add(document.createElement("tr"), name, last));
    });
    add(body, add(el("div", null, "panel scroll"), add(table, tb)));
    if (!S.user.isOwner) { add(body, el("p", "Only an owner can add or remove admins.", "note")); return; }
    var email = input("", "email", 120), owner = document.createElement("select"); addOpt(owner, "Admin", ""); addOpt(owner, "Owner (can manage admins)", "1");
    add(body, add(el("div", null, "panel pad"), el("h3", "Add an admin"), el("p", "Use the Google account the person will sign in with.", "note"),
      add(el("div", null, "row"), field("Email", email, "adm-email"), field("Role", owner, "adm-role")),
      add(el("div", null, "row"), button("Add", "btn small", function () {
        var e = email.value.trim().toLowerCase();
        if (!/^[^\s@\/]+@[^\s@\/]+\.[^\s@\/]+$/.test(e)) return adminMsg("Enter a full email address.", "err");
        run([{ t: "set", coll: "admins", id: e, data: { owner: !!owner.value, addedBy: S.user.email } }, log("Added an admin", e)], function () { adminMsg("Added."); });
      }))));
  }
  function adminHistory(body) {
    var list = S.history.slice().sort(function (a, b) { return (b.at || "") < (a.at || "") ? -1 : 1; }).slice(0, 150);
    if (!list.length) { add(body, el("p", "No changes have been recorded yet.", "note")); return; }
    var ul = el("ul", null, "history");
    list.forEach(function (h) { var li = el("li", h.action + (h.detail ? ": " + h.detail : "")); li.appendChild(el("small", (h.at ? new Date(h.at).toLocaleString() : "") + "  ·  " + (h.by || ""))); ul.appendChild(li); });
    add(body, add(el("div", null, "panel pad"), ul));
  }
  function csv() {
    function q(v) { v = String(v == null ? "" : v); return '"' + v.replace(/"/g, '""') + '"'; }
    var rows = [["Date", "Unit", "Presenter", "Option", "Topic", "Status", "Sent", "Decided by", "Decided at"]];
    S.regs.slice().sort(byDate).forEach(function (r) { rows.push([r.date, r.unit, r.presenter, r.option, r.topic, r.status, r.createdAt, r.decidedBy, r.decidedAt]); });
    return rows.map(function (r) { return r.map(q).join(","); }).join("\r\n");
  }
  function adminExport(body) {
    var out = area("", 8); out.readOnly = true; out.hidden = true;
    add(body, add(el("div", null, "panel pad"), el("h3", "Download registrations"), el("p", S.regs.length + " registrations. The file opens in Excel.", "note"),
      add(el("div", null, "row"), button("Download the file", "btn small", function () {
        var text = csv();
        try { var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); a.download = "scientific-meeting-registrations.csv"; document.body.appendChild(a); a.click(); a.remove(); } catch (e) {}
        out.value = text; out.hidden = false;
        adminMsg("If no file was saved, copy the text below into Excel.");
      })), out));
  }

  /* ---------- start ---------- */
  function renderPublic() { renderContent(); renderTimetable(); renderRegister(); renderPosters(); }
  function normalise(content) {
    if (!content) return DEF_CONTENT;
    var c = Object.assign({}, content);
    c.levels = (c.levels || []).map(function (r) { return Array.isArray(r) ? r : [r.a || "", r.b || "", r.c || ""]; });
    return c;
  }
  function start(s) {
    store = s;
    $("demo-bar").hidden = !store.demo;
    store.watchPublic(function (d) { S.settings = d.settings || DEF_SETTINGS; S.content = normalise(d.content); S.sessions = d.sessions || []; renderPublic(); renderAdmin(false); });
    store.onUser(function (u) { S.user = u; if (!u) { S.regs = []; S.admins = []; S.history = []; } renderAdmin(true); });
    store.watchAdmin(function (d) { S.regs = d.regs || []; S.admins = d.admins || []; S.history = d.history || []; renderAdmin(false); });
    $("unit-filter").addEventListener("change", function (e) { view.filter = e.target.value; try { localStorage.setItem("fhim-unit", view.filter); } catch (x) {} renderTimetable(); });
    $("poster-pick").addEventListener("change", function (e) { view.posterPick = e.target.value; renderPosterCopy(); });
    var share = $("poster-share");
    if (!store.demo && navigator.canShare && window.File) {
      share.hidden = false;
      share.addEventListener("click", function () {
        var c = posterCopy.__canvas; if (!c) return;
        c.toBlob(function (blob) { var f = new File([blob], "scientific-meeting.png", { type: "image/png" }); if (navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "Scientific Meeting" }).catch(function () {}); });
      });
    }
    window.addEventListener("hashchange", showTab); showTab();
  }
  function loadScript(src) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var cfg = window.FHIM_FIREBASE_CONFIG;
  if (cfg && cfg.apiKey) {
    var base = "https://www.gstatic.com/firebasejs/10.12.2/firebase-";
    loadScript(base + "app-compat.js").then(function () { return Promise.all([loadScript(base + "auth-compat.js"), loadScript(base + "firestore-compat.js")]); })
      .then(function () { start(FirebaseStore(cfg)); })
      .catch(function () { start(LocalStore()); });
  } else start(LocalStore());
})();
