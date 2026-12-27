/* WE mini-LMS: enrolment, lessons with progress, final assessment (pass ≥ 95%), certificate.
   Progress, marking and certificates are kept on the WE server (portal admin → Learners / Certificates).
   Step 8.1: courses come from the WE course builder (portal admin → Academy courses) through the server;
   courses-data.js is only a read-only fallback. Assessments are marked on the server only. */
(function () {
  "use strict";
  var C = window.WE_CONFIG || {}, COURSES = window.WE_COURSES || {}, PASS = window.WE_PASS_MARK || 95;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var mem = {};
  var get = function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return mem[k] || d; } };
  var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; } };
  var qs = new URLSearchParams(location.search);
  var certUrl = function (id) { return "certificate.html?id=" + encodeURIComponent(id); };
  var BOOK = "<i class=wi-book aria-hidden=true></i>";

  // Lesson text from the course builder → safe HTML (same rules as the admin preview).
  function weLesson(src) {
    var e2 = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
    var inl = function (s) { return e2(s).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>"); };
    var out = [], cur = null, buf = [];
    var flush = function () { if (!cur) return; if (cur === "p") out.push("<p>" + inl(buf.join(" ")) + "</p>"); else if (cur === "note") out.push('<p class="note">' + inl(buf.join(" ")) + "</p>"); else out.push("<" + cur + ">" + buf.map(function (x) { return "<li>" + inl(x) + "</li>"; }).join("") + "</" + cur + ">"); cur = null; buf = []; };
    String(src || "").replace(/\r/g, "").split("\n").forEach(function (raw) {
      var l = raw.trim(), m; if (!l) { flush(); return; }
      if ((m = l.match(/^##\s+(.*)$/))) { flush(); out.push("<h3>" + inl(m[1]) + "</h3>"); return; }
      if ((m = l.match(/^!\[([^\]]*)\]\((https:\/\/[^\s)]+)\)$/))) { flush(); out.push('<figure class="lms-fig"><img src="' + e2(m[2]) + '" alt="' + e2(m[1]) + '" loading="lazy"/>' + (m[1] ? "<figcaption>" + e2(m[1]) + "</figcaption>" : "") + "</figure>"); return; }
      var kind = /^-\s/.test(l) ? "ul" : /^\d+\.\s/.test(l) ? "ol" : /^>\s?/.test(l) ? "note" : "p";
      var text = kind === "ul" ? l.replace(/^-\s+/, "") : kind === "ol" ? l.replace(/^\d+\.\s+/, "") : kind === "note" ? l.replace(/^>\s?/, "") : l;
      if (cur !== kind) { flush(); cur = kind; } buf.push(text);
    });
    flush(); return out.join("\n");
  }
// WE scenario format (Step 8.3). Lines:
  //   # id            start of a scene (the first scene is where the learner starts)
  //   # id *          a good ending      # id !   an ending that needs improvement
  //   @Name: words    a person speaking (speech bubble)
  //   ? words         the question for this scene
  //   - choice -> id | feedback shown after choosing
  //   anything else   narration
  function weScenario(src) {
    var scenes = {}, order = [], cur = null, errs = [];
    String(src || "").replace(/\r/g, "").split("\n").forEach(function (raw, n) {
      var l = raw.trim(), m; if (!l) return;
      if ((m = l.match(/^#\s*([a-z0-9][a-z0-9-]{0,30})\s*([*!])?\s*$/i))) {
        var id = m[1].toLowerCase(); if (scenes[id]) errs.push("Scene \"" + id + "\" is used twice.");
        cur = scenes[id] = { id: id, end: m[2] === "*" ? "good" : m[2] === "!" ? "poor" : "", lines: [], ask: "", choices: [] }; order.push(id); return;
      }
      if (!cur) { errs.push("Line " + (n + 1) + ": start with a scene line like \"# start\"."); return; }
      if ((m = l.match(/^-\s*(.+?)\s*->\s*([a-z0-9][a-z0-9-]{0,30})\s*(?:\|\s*(.*))?$/i))) { cur.choices.push({ label: m[1], next: m[2].toLowerCase(), feedback: m[3] || "" }); return; }
      if ((m = l.match(/^\?\s*(.+)$/))) { cur.ask = m[1]; return; }
      if ((m = l.match(/^@([^:]{1,30}):\s*(.+)$/))) { cur.lines.push({ who: m[1].trim(), text: m[2] }); return; }
      cur.lines.push({ who: "", text: l });
    });
    if (!order.length && String(src || "").trim()) errs.push("No scenes found.");
    if (order.length > 40) errs.push("At most 40 scenes.");
    var ends = 0;
    order.forEach(function (id) { var s = scenes[id];
      if (s.end) { ends++; if (s.choices.length) errs.push("Ending \"" + id + "\" cannot have choices."); return; }
      if (!s.choices.length) errs.push("Scene \"" + id + "\" needs at least one choice (\"- choice -> scene\") or must be an ending (\"# " + id + " *\").");
      if (s.choices.length > 6) errs.push("Scene \"" + id + "\": at most 6 choices.");
      s.choices.forEach(function (c) { if (!scenes[c.next]) errs.push("Scene \"" + id + "\": choice goes to \"" + c.next + "\", which does not exist."); });
    });
    if (order.length && !ends) errs.push("Add at least one ending (\"# name *\" or \"# name !\").");
    return { start: order[0] || "", scenes: scenes, order: order, errors: errs };
  }
  // Minimum reading time for a lesson (same rule on the WE server): 40% of reading at 250 words a minute, 15 s to 2 min.
  var lessonMin = function (l) { var w = String((l && l.body) || "").split(/\s+/).filter(Boolean).length; return Math.min(120, Math.max(15, Math.round(w / 250 * 60 * 0.4))); };
  // Interactive scenario / IC simulation. onEnd("good"|"poor") when the learner reaches an ending.
  function scenarioBox(host, src, onEnd) {
    var S = weScenario(src); if (S.errors.length || !S.start) { host.innerHTML = ""; return false; }
    var steps = 0;
    var show = function (id, fb) {
      var s = S.scenes[id]; steps++;
      var lines = s.lines.map(function (x) {
        return x.who ? '<div class="scn-say"><span class="scn-av" aria-hidden="true">' + esc(x.who.charAt(0).toUpperCase()) + '</span><div><b>' + esc(x.who) + '</b><p>' + esc(x.text) + '</p></div></div>' : '<p class="scn-nar">' + esc(x.text) + '</p>';
      }).join("");
      host.innerHTML = '<div class="scn-card scn-in" tabindex="-1">' + (fb ? '<div class="scn-fb">' + esc(fb) + '</div>' : "") + lines +
        (s.end ? '<div class="scn-end ' + s.end + '">' + (s.end === "good" ? "✓ Good outcome" : "Think again – this route does not follow the law or good practice") + '</div><button type="button" class="btn ghost sm" data-scn-restart>↺ Try the scenario again</button>'
          : (s.ask ? '<p class="scn-ask">' + esc(s.ask) + '</p>' : "") + '<div class="scn-choices">' + s.choices.map(function (c, k) { return '<button type="button" class="scn-choice" data-scn-k="' + k + '">' + esc(c.label) + '</button>'; }).join("") + '</div>') + '</div>';
      var card = $(".scn-card", host); if (steps > 1) card.focus({ preventScroll: false });
      $$("[data-scn-k]", host).forEach(function (b) { b.addEventListener("click", function () { var c = s.choices[+b.getAttribute("data-scn-k")]; show(c.next, c.feedback); }); });
      var r = $("[data-scn-restart]", host); if (r) r.addEventListener("click", function () { show(S.start, ""); });
      if (s.end && onEnd) onEnd(s.end);
    };
    show(S.start, ""); return true;
  }
  // WE Mentor: ready answers approved by WE (no AI service, no cost).
  var STOP = "a an and are as at be by can do does for from how i if in is it its me my of on or should the to was what when where which who why will with you your".split(" ");
  var words = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9\u0900-\u0a7f ]+/g, " ").split(/\s+/).filter(function (w) { return w.length > 1 && STOP.indexOf(w) < 0; }); };
  function mentorOpen(list) {
    var bd = document.createElement("div"); bd.className = "mentor-bg";
    bd.innerHTML = '<div class="mentor" role="dialog" aria-modal="true" aria-labelledby="mtTitle"><button type="button" class="mentor-x" aria-label="Close">✕</button><span class="eyebrow">WE MENTOR</span><h2 id="mtTitle">Ask a question about this course</h2>' +
      '<form class="mentor-f"><label for="mtQ" class="sr-only">Your question</label><input id="mtQ" autocomplete="off" placeholder="e.g. Can the IC hold the inquiry online?" maxlength="200"/><button class="btn sm" type="submit">Ask</button></form><div id="mtOut" aria-live="polite"></div>' +
      '<p class="small muted">Ready answers written by WE. For legal advice on your own case, please <a href="consultation.html">book a consultation</a>.</p></div>';
    document.body.appendChild(bd);
    var close = function () { bd.remove(); document.removeEventListener("keydown", esc2); }, esc2 = function (e) { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esc2);
    bd.addEventListener("click", function (e) { if (e.target === bd || e.target.closest(".mentor-x")) close(); });
    var out = $("#mtOut", bd);
    var card = function (x) { return '<details class="mentor-a"><summary>' + esc(x.q) + '</summary>' + String(x.a).split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</details>"; };
    var suggest = function () { out.innerHTML = '<p class="small"><b>Common questions</b></p>' + list.slice(0, 6).map(card).join(""); };
    suggest();
    $(".mentor-f", bd).addEventListener("submit", function (e) {
      e.preventDefault(); var q = words($("#mtQ", bd).value); if (!q.length) { suggest(); return; }
      var scored = list.map(function (x) { var wq = words(x.q), wa = words(x.a), s = 0; q.forEach(function (w) { if (wq.indexOf(w) > -1) s += 2; else if (wa.indexOf(w) > -1) s += 1; }); return { x: x, s: s }; })
        .filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 3);
      out.innerHTML = scored.length ? scored.map(function (r) { return card(r.x); }).join("").replace("<details ", "<details open ")
        : '<p>WE Mentor does not have a ready answer for that yet. <a href="support.html">Raise a request</a> and the WE team will reply.</p>';
    });
    setTimeout(function () { $("#mtQ", bd).focus(); }, 30);
  }
  var ytId = function (u) { var m = String(u || "").match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{6,})/); return m ? m[1] : ""; };
  // A course from the server → the shape the player uses.
  function normCourse(c) {
    var old = COURSES[c.id] || {};
    c.icon = c.icon || old.icon || BOOK;
    if (c.locked) { c.quiz = new Array(c.questions || 0).fill({ q: "", options: [] }); c.lessons.forEach(function (l) { l.html = ""; l.check = null; }); return c; }   // outline before sign-in (Step 8.2)
    c.lessons.forEach(function (l) {
      var v = ytId(l.video);
      l.html = (v ? '<div class="lms-vid"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(v) + '?rel=0&amp;cc_load_policy=1&amp;cc_lang_pref=en" title="' + esc(l.title) + ' (video)" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div>' : "") +
        (l.transcript ? '<details class="lms-tr"><summary>Read the video transcript</summary>' + String(l.transcript).replace(/\r/g, "").split(/\n\s*\n/).map(function (p) { return "<p>" + esc(p.trim()) + "</p>"; }).join("") + "</details>" : "") +
        weLesson(l.body);
    });
    return c;
  }
  // Courses made in the builder: added to the list used by the student area and certificates.
  var catalogP = null, PATHS = [];
  // Step 8.5: languages a course can be offered in (label in its own script)
  var LANG_NAME = { en: "English", hi: "हिन्दी", pa: "ਪੰਜਾਬੀ", mr: "मराठी", gu: "ગુજરાતી", bn: "বাংলা", ta: "தமிழ்", te: "తెలుగు" };
  var siblings = function (id) { var c = COURSES[id]; if (!c) return []; var g = c.group || id; return Object.keys(COURSES).filter(function (k) { return (COURSES[k].group || k) === g; }); };
  function loadCatalog() {
    if (!catalogP) catalogP = api("catalog", {}).then(function (j) {
      (j.courses || []).forEach(function (c) {
        var o = COURSES[c.id];
        if (o) { o.free = c.free; o.lang = c.lang || "en"; o.group = c.group || c.id; return; }
        COURSES[c.id] = { id: c.id, title: c.title, audience: c.audience, duration: c.duration, intro: c.intro, free: c.free, lang: c.lang || "en", group: c.group || c.id, icon: BOOK, lessons: new Array(c.lessons || 0).fill(0), quiz: [], fromCatalog: true };
      });
      PATHS = j.paths || [];
    }).catch(function () {});
    return catalogP;
  }

  // WE server (learning function)
  function api(action, body) {
    if (!C.learningUrl) return Promise.reject(Object.assign(new Error("offline"), { offline: true }));
    return fetch(C.learningUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" }, body: JSON.stringify(Object.assign({ action: action }, body || {})) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw Object.assign(new Error(j.error || "Something went wrong."), { status: r.status }); return j; }); },
        function () { throw Object.assign(new Error("offline"), { offline: true }); });
  }

  function sendToZoho(fields, text) {
    var Z = C.zohoWebform; if (!Z || !Z.xnQsjsdp) return Promise.resolve(false);
    var fd = new FormData();
    [["xnQsjsdp", Z.xnQsjsdp], ["zc_gad", ""], ["xmIwtLD", Z.xmIwtLD], ["actionType", Z.actionType || "TGVhZHM="], ["returnURL", "null"], ["aG9uZXlwb3Q", ""]].forEach(function (p) { fd.append(p[0], p[1]); });
    Object.keys(fields).forEach(function (k) { fd.append(k, fields[k]); });
    fd.append("Description", text.slice(0, 31000));
    return fetch(Z.url, { method: "POST", body: fd, cache: "no-cache" }).then(function (r) { return r.ok; }).catch(function () { return false; });
  }


  /* ================= STUDENT LOGIN (one login for every course) ================= */
  var SK = "we_student";
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Keep course tokens from the server so lessons continue in this browser.
  function keepCourses(d) {
    (d.courses || []).forEach(function (c) {
      if (!c.token || !COURSES[c.course_id]) return;
      var k = "we_lms_" + c.course_id, s0 = get(k, { done: [] }), done = [];
      if (s0.learner && s0.learner.email && d.learner && String(s0.learner.email).toLowerCase() !== String(d.learner.email).toLowerCase()) s0 = { done: [] };
      for (var i = 0; i < Math.min(c.lessons_done || 0, COURSES[c.course_id].lessons.length); i++) done.push(i);
      put(k, { learner: { name: d.learner.name, email: d.learner.email, org: d.learner.organisation || "", phone: "" }, token: c.token, done: c.passed ? COURSES[c.course_id].lessons.map(function (_, i) { return i; }) : (done.length >= (s0.done || []).length ? done : s0.done),
        passed: !!c.passed, best: c.best_score || 0, attempts: c.attempts || 0, cert: c.certificate_id || null, coupon: s0.coupon || null });
    });
  }
  // Create-login / sign-in form. host: element to draw in; mode: "create" | "signin"; done(d) gets the server's student data.
  function authForm(host, mode, done, intro) {
    var em = "", hp = '<div style="position:absolute;left:-5000px" aria-hidden="true"><input class="sa-hp" tabindex="-1" autocomplete="off"/></div>';
    var draw = function () {
      var create = mode === "create";
      host.innerHTML = (intro || "") +
        '<div class="sa-tabs" role="tablist"><button type="button" role="tab" class="' + (create ? "on" : "") + '" data-mode="create">Create student login</button><button type="button" role="tab" class="' + (create ? "" : "on") + '" data-mode="signin">I already have a login</button></div>' +
        '<form class="sa-f1 lms-enrol" novalidate>' +
        (create ? '<div class="f"><label for="sa_name">Full name (as on certificate) <span class="req">*</span></label><input id="sa_name" autocomplete="name" required/></div>' : '') +
        '<div class="f"><label for="sa_email">Email <span class="req">*</span></label><input id="sa_email" type="email" autocomplete="email" required/></div>' +
        (create ? '<div class="row"><div class="f"><label for="sa_org">Organisation</label><input id="sa_org" autocomplete="organization"/></div><div class="f"><label for="sa_phone">Phone (optional)</label><input id="sa_phone" type="tel" autocomplete="tel"/></div></div>' +
          '<label class="consent" style="margin:6px 0 10px"><input type="checkbox" id="sa_offers"/> <span>Email me about advanced PoSH courses and offers (optional).</span></label>' : '') +
        hp + '<button class="btn gold block" type="submit">' + (create ? "Create login – email me a code →" : "Email me a code →") + '</button>' +
        '<p class="small" style="margin-top:10px">' + (create ? "One login for all WE courses, your certificates and your discount coupons. No password – we email you a 6-digit code." : "Use the email of your student login. We email you a 6-digit code.") + '</p></form>' +
        '<form class="sa-f2 lms-enrol" hidden novalidate><p class="small sa-note"></p><div class="f"><label for="sa_code">6-digit code</label><input id="sa_code" inputmode="numeric" autocomplete="one-time-code" maxlength="6"/></div><button class="btn gold block" type="submit">' + (create ? "Confirm &amp; create login →" : "Sign in →") + '</button><p class="small"><button type="button" class="linkbtn sa-resend">Send a new code</button> · <button type="button" class="linkbtn sa-back">Use a different email</button></p></form>' +
        '<div class="lms-msg sa-msg" role="status"></div>';
      var f1 = $(".sa-f1", host), f2 = $(".sa-f2", host), msg = $(".sa-msg", host);
      var bad = function (t) { msg.className = "lms-msg bad sa-msg"; msg.textContent = t; };
      $$("[data-mode]", host).forEach(function (b) { b.onclick = function () { mode = b.getAttribute("data-mode"); draw(); }; });
      var send = function () {
        return api("send_code", { purpose: create ? "enrol" : "login", email: em, website_url: $(".sa-hp", host).value }).then(function () {
          f1.hidden = true; f2.hidden = false; msg.className = "lms-msg sa-msg"; msg.textContent = "";
          $(".sa-note", host).innerHTML = "We have emailed a 6-digit code to <b>" + esc(em) + "</b>. It works for 10 minutes. (Check spam if you don't see it.)";
          $("#sa_code").focus();
        });
      };
      f1.onsubmit = function (e) {
        e.preventDefault(); em = $("#sa_email").value.trim();
        var nm = create ? $("#sa_name").value.trim() : "";
        if (create) $("#sa_name").closest(".f").classList.toggle("invalid", nm.length < 2);
        $("#sa_email").closest(".f").classList.toggle("invalid", !EMAIL_RE.test(em));
        if ((create && nm.length < 2) || !EMAIL_RE.test(em)) { bad(create ? "Please enter your full name and a valid email." : "Please enter a valid email address."); return; }
        var b = $("button[type=submit]", f1), t = b.innerHTML; b.disabled = true; b.textContent = "Sending…";
        send().catch(function (err) { b.disabled = false; b.innerHTML = t; bad(err.offline ? "Could not reach WE. Please try again." : err.message); if (err.status === 404) { mode = "create"; var keep = em; draw(); $("#sa_email").value = keep; var m2 = $(".sa-msg", host); m2.className = "lms-msg bad sa-msg"; m2.textContent = "No student login for " + keep + " yet – please create one below."; $("#sa_name").focus(); } });
      };
      f2.onsubmit = function (e) {
        e.preventDefault(); var code = $("#sa_code").value.replace(/\D/g, ""), b = $("button[type=submit]", f2), t = b.innerHTML;
        if (code.length !== 6) { bad("Please enter the 6-digit code from the email."); return; }
        b.disabled = true; b.textContent = "Checking…";
        var go = create
          ? api("verify_code", { purpose: "enrol", email: em, code: code }).then(function (j) {
              var track = {}; try { track = window.WE_LEAD ? window.WE_LEAD.get() : {}; } catch (err) {}
              return api("student_signup", { name: $("#sa_name").value.trim(), email: em, organisation: $("#sa_org").value.trim(), phone: $("#sa_phone").value.trim(), marketing_consent: $("#sa_offers").checked, email_proof: j.email_proof, track: track });
            })
          : api("verify_code", { purpose: "login", email: em, code: code });
        go.then(function (d) {
          put(SK, { session: d.session, email: d.learner.email, name: d.learner.name }); keepCourses(d);
          if (window.WE_TRACK) window.WE_TRACK(create ? "student-signup" : "student-login");
          done(d);
        }).catch(function (err) { b.disabled = false; b.innerHTML = t; bad(err.offline ? "Could not reach WE. Please try again." : err.message); });
      };
      $(".sa-resend", host).onclick = function () { send().catch(function (err) { bad(err.message); }); };
      $(".sa-back", host).onclick = function () { f2.hidden = true; f1.hidden = false; var b = $("button[type=submit]", f1); b.disabled = false; b.innerHTML = create ? "Create login – email me a code →" : "Email me a code →"; };
    };
    draw();
  }
  // Pop-up version, shown before a course or an assessment starts.
  function studentPopup(title, text, done) {
    var old = $("#saPop"); if (old) old.remove();
    var bd = document.createElement("div"); bd.className = "wx-backdrop sa-pop"; bd.id = "saPop";
    bd.innerHTML = '<div class="wx-modal" role="dialog" aria-modal="true" aria-labelledby="saTitle"><button class="wx-close" type="button" aria-label="Close">×</button><div class="sa-body"></div></div>';
    document.body.appendChild(bd);
    var close = function () { bd.remove(); document.removeEventListener("keydown", esck); };
    var esck = function (e) { if (e.key === "Escape") close(); };
    document.addEventListener("keydown", esck);
    $(".wx-close", bd).onclick = close;
    bd.addEventListener("click", function (e) { if (e.target === bd) close(); });
    authForm($(".sa-body", bd), get(SK + "_seen", false) ? "signin" : "create", function (d) { put(SK + "_seen", true); close(); done(d); },
      '<span class="eyebrow">WE STUDENT LOGIN</span><h2 id="saTitle">' + esc(title) + '</h2><p>' + text + '</p>');
    setTimeout(function () { var f = $("input:not(.sa-hp)", bd); if (f) f.focus(); }, 50);
  }

  /* ================= COURSE PLAYER ================= */
  var root = $("#lms");
  if (root) {
    var cid = qs.get("course") || "awareness", course = null;
    var notFound = function () { root.innerHTML = '<div class="empty"><h3>Course not found</h3><p><a href="elearning.html">Back to e-learning</a></p></div>'; };
    if (!/^[a-z0-9][a-z0-9-]{1,38}$/.test(cid)) { notFound(); return; }
    root.innerHTML = '<div class="lms-card center" style="max-width:520px;margin:40px auto"><p>Loading course…</p></div>';
    var sx = get(SK, null), loadCourse = function (withLogin) {
      return api("course", { id: cid, session: withLogin && sx && sx.session ? sx.session : undefined });
    };
    loadCourse(true).catch(function (err) { if (err.status === 401) { put(SK, null); sx = null; return loadCourse(false); } throw err; })
      .then(function (j) { course = normCourse(j.course); runPlayer(); }, function (err) {
        if (err.status === 404) { notFound(); return; }
        root.innerHTML = '<div class="empty"><h3>Could not load the course</h3><p>Please check your connection and <a href="">try again</a>.</p></div>';
      });
  }
  function runPlayer() {
    PASS = course.pass_mark || PASS;
    if (course.lang) root.setAttribute("lang", course.lang);   // Step 8.5: correct reading for screen readers and fonts
    try { if (course.title) document.title = course.title + (course.free === false ? " | WE Certified Course" : " | Free PoSH Course | WE"); } catch (e) {}
    if (!$("#lmsFocusCss")) { var fcss = document.createElement("style"); fcss.id = "lmsFocusCss";
      fcss.textContent = "html.lms-focus .wx-topbar,html.lms-focus .wx-header,html.lms-focus .wx-footer,html.lms-focus .wx-float,html.lms-focus .wx-mnav,html.lms-focus .wx-cd,html.lms-focus .crumbs,html.lms-focus .lms-hide-focus{display:none!important}" +
        "html.lms-focus body{padding:0!important;background:#f4f8fc}html.lms-focus #lms{max-width:1280px;margin:0 auto;padding:0 14px 30px}html.lms-focus section.section{padding-top:0!important}" +
        ".lms-focusbar{position:sticky;top:0;z-index:30;display:flex;align-items:center;gap:10px;padding:10px 14px;margin:0 -14px 14px;background:#fff;border-bottom:1px solid #dbe7f1;box-shadow:0 4px 18px rgba(8,28,59,.06)}" +
        ".lfb-brand{display:flex;align-items:center;gap:10px;font-weight:700;color:#0b2a4a;text-decoration:none;min-width:0;flex:1}.lfb-brand span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lfb-brand img{border-radius:50%;flex:none}" +
        ".lfb-who{font-size:13px;color:#4f5d68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}@media(max-width:700px){.lfb-who{display:none}.lms-focusbar .btn{padding:8px 10px;font-size:13px}}";
      document.head.appendChild(fcss); }
    var KEY = "we_lms_" + cid;
    var st = get(KEY, { learner: null, done: [], passed: false, best: 0, attempts: 0, cert: null });
    var N = course.lessons.length, view = null;
    var pct = function () { return Math.round(st.done.length * (75 / N) + (st.passed ? 25 : 0)); };
    var save = function () { put(KEY, st); };

    // time spent: counted only while this page is visible
    var secs = 0, lastTick = Date.now();
    setInterval(function () { var now = Date.now(); if (document.visibilityState === "visible" && st.learner) secs += Math.min(30, Math.round((now - lastTick) / 1000)); lastTick = now; }, 10000);
    var flush = function () { var s = secs; secs = 0; return s; };
    var syncProgress = function () { if (st.token) api("progress", { token: st.token, lessons_done: st.done.length, seconds: flush() }).catch(function () {}); };
    setInterval(function () { if (st.token && secs >= 60) syncProgress(); }, 60000);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && st.token && secs > 0) syncProgress(); });

    var shell = function (inner) {
      var p = pct();
      var items = course.lessons.map(function (l, i) {
        var done = st.done.indexOf(i) > -1, locked = !st.learner || (i > 0 && st.done.indexOf(i - 1) < 0 && !done);
        return '<button class="lms-item' + (view === i ? " on" : "") + (done ? " done" : "") + '"' + (locked ? " disabled" : "") + ' data-go="' + i + '"><span class="dot">' + (done ? "✓" : i + 1) + '</span><span>' + esc(l.title) + '</span></button>';
      }).join("");
      var quizLocked = st.done.length < N;
      items += '<button class="lms-item quiz' + (view === "quiz" ? " on" : "") + (st.passed ? " done" : "") + '"' + (quizLocked ? " disabled" : "") + ' data-go="quiz"><span class="dot">' + (st.passed ? "✓" : "<i class=wi-star aria-hidden=true></i>") + '</span><span>Final assessment <small>(' + course.quiz.length + ' questions · pass ' + PASS + '%)</small></span></button>';
      var fx = session();   // focus mode (owner request 22 Dec 2026): signed in → course fills the screen, site menus hidden
      document.documentElement.classList.toggle("lms-focus", !!fx);
      var bar = fx ? '<div class="lms-focusbar"><a class="lfb-brand" href="elearning.html" title="WE e-learning"><img src="we-logo.png" alt="WE" width="34" height="34"/><span>' + esc(course.title) + '</span></a><span class="lfb-who">' + esc(fx.email || "") + '</span><a class="btn ghost sm" href="elearning.html" id="lmsExit">Exit course</a><button type="button" class="btn ghost sm" id="lmsOut">Log out</button></div>' : '';
      root.innerHTML = bar + '<div class="lms"><aside class="lms-side"><div class="lms-course"><span class="lms-ico">' + course.icon + '</span><div><b>' + esc(course.title) + '</b><small>' + esc(course.audience) + ' · ' + esc(course.duration) + '</small></div></div>' +
        '<div class="lms-prog"><div class="lms-prog-top"><span>Your progress</span><b>' + p + '%</b></div><div class="lms-bar"><i style="width:' + p + '%"></i></div>' + (st.learner ? '<small>Learner: ' + esc(st.learner.name) + '</small>' : '') + '</div>' +
        '<nav class="lms-list">' + items + '</nav>' + (course.mentor && course.mentor.length && st.learner ? '<button type="button" class="btn ghost block lms-mentor" id="mentorBtn">💬 Ask WE Mentor</button>' : '') + (st.cert ? '<a class="btn gold block" href="' + certUrl(st.cert) + '"><i class=wi-cap aria-hidden=true></i> View certificate</a>' : '') + '</aside>' +
        '<section class="lms-main">' + inner + '</section></div>';
    };

    // Every course starts with a student login. Signed in: the course opens at once with the same login.
    var session = function () { var x = get(SK, null); return x && x.session ? x : null; };
    var askLogin = function (forExam) {
      studentPopup(forExam ? "Sign in to start the assessment" : "Create your student login to start",
        (forExam ? "Your assessment, score and certificate are saved to your student login." : "Free courses need a WE student login.") + " Use the same login for every WE course, your certificates and your discount coupons.",
        function () { st = get(KEY, st); st.sessionEmail = null; openCourse(forExam ? "quiz" : null); });
    };
    var openCourse = function (then) {
      var x = session(); if (!x) { renderStart(); askLogin(then === "quiz"); return; }
      if (st.learner && st.learner.email && String(st.learner.email).toLowerCase() !== String(x.email || "").toLowerCase()) st = { learner: null, done: [], passed: false, best: 0, attempts: 0, cert: null };
      var go = function () {
        if (course.locked) {   // Step 8.2: lessons are sent only to a signed-in learner
          api("course", { id: cid, session: x.session }).then(function (j) { course = normCourse(j.course); if (course.locked) { renderStart(); return; } go(); }, function (err) {
            if (err.status === 401) { put(SK, null); renderStart(); askLogin(then === "quiz"); return; }
            renderStart(err.offline ? "Could not reach WE. Please check your connection and try again." : err.message);
          });
          return;
        }
        if (st.passed && st.cert) completed();
        else if (then === "quiz" || st.done.length >= N) { if (st.done.length >= N) renderQuiz(); else renderLesson(Math.min(st.done.length, N - 1)); }
        else renderLesson(Math.min(st.done.length, N - 1));
      };
      if (st.token && st.learner && st.sessionEmail === x.email && !course.locked) { go(); return; }
      root.innerHTML = '<div class="lms-card center" style="max-width:520px;margin:40px auto"><p>Opening your course…</p></div>';
      var track = {}; try { track = window.WE_LEAD ? window.WE_LEAD.get() : {}; } catch (err) {}
      api("enrol", { course: cid, session: x.session, track: track }).then(function (j) {
        st.token = j.token; st.sessionEmail = x.email;
        st.learner = { name: j.learner.name, email: j.learner.email || x.email, org: (st.learner && st.learner.org) || "", phone: "", started: (st.learner && st.learner.started) || new Date().toISOString() };
        if (j.enrollment) { st.attempts = Math.max(st.attempts || 0, j.enrollment.attempts || 0); st.best = Math.max(st.best || 0, j.enrollment.best_score || 0); for (var i = 0; i < Math.min(j.enrollment.lessons_done || 0, N); i++) if (st.done.indexOf(i) < 0) st.done.push(i); }
        if (j.enrollment && j.enrollment.passed && j.certificate_id) { st.passed = true; st.cert = j.certificate_id; for (var k = 0; k < N; k++) if (st.done.indexOf(k) < 0) st.done.push(k); }
        save(); if (window.WE_TRACK) window.WE_TRACK("course-start-" + cid); go();
      }).catch(function (err) {
        if (err.status === 401) { put(SK, null); renderStart(); askLogin(then === "quiz"); return; }
        renderStart(err.offline ? "Could not reach WE. Please check your connection and try again." : err.message);
      });
    };
    var renderStart = function (note) {
      view = null;
      var x = session();
      var paid = course.free === false, buy = paid && !course.purchased;
      var money = function (n) { return "₹" + Number(n || 0).toLocaleString("en-IN"); };
      var buyUrl = "store.html?cat=elearning&q=" + encodeURIComponent(course.store_item_name || course.title);
      shell('<div class="lms-card"><span class="free-tag' + (paid ? ' paid-tag' : '') + '">' + (paid ? "WE CERTIFIED COURSE" + (course.price ? " · " + money(course.price) : "") : "FREE COURSE") + '</span><h1 class="lms-title">' + esc(course.title) + '</h1><div class="lms-langs" id="lmsLangs" hidden></div><p class="lead">' + esc(course.intro) + '</p>' +
        '<ul class="checklist" style="margin:14px 0 22px"><li>' + N + ' short lessons with quick checks</li><li>Final assessment of ' + course.quiz.length + ' questions — pass mark ' + PASS + '%</li><li>Certificate of completion with a verification QR code, emailed to you as a PDF</li>' + (paid ? '' : '<li>Discount coupon for WE certified courses when you pass</li>') + '</ul>' +
        (note ? '<div class="lms-msg bad">' + esc(note) + '</div>' : '') +
        (buy ? '<div class="sa-start buy-box"><div><b>This is a paid course' + (course.price ? ' – ' + money(course.price) : '') + '</b><p class="small">' +
            (x ? 'You are signed in as ' + esc(x.email) + ', but this login has not bought the course yet. If you paid with another email address, sign in with that one. Bought it and still cannot open it? <a href="support.html">Tell us</a>.'
               : 'After payment the course opens for the email address you pay with – sign in with that email. Already bought it? Sign in below.') + '</p></div>' +
            '<a class="btn gold" href="' + buyUrl + '">Buy this course →</a></div>' +
            (x ? '' : '<p class="small" style="margin-top:10px">Already bought it? <button type="button" class="linkbtn" id="saHave">Sign in</button></p>') : '') +
        (buy ? '' : '<div class="sa-start"><div><b>' + (x ? "Signed in as " + esc(x.email) : "Student login needed") + '</b><p class="small">' + (x ? "Your progress, certificate and coupons are saved to this login." : "Create your free student login once – then use it for every WE course, your certificates and discount coupons.") + '</p></div>' +
        '<button class="btn gold" type="button" id="saStart">' + (x ? "Start course →" : "Create login &amp; start →") + '</button></div>' +
        (x ? '' : '<p class="small" style="margin-top:10px">Already have a student login? <button type="button" class="linkbtn" id="saHave">Sign in</button></p>')) + '</div>');
      document.documentElement.classList.remove("lms-focus"); var fb = $(".lms-focusbar", root); if (fb) fb.remove();
      var ss = $("#saStart"); if (ss) ss.onclick = function () { openCourse(); };
      loadCatalog().then(function () {   // Step 8.5: other languages of this course
        var box = $("#lmsLangs"), sib = siblings(cid); if (!box || sib.length < 2) return;
        box.innerHTML = '<span class="small">Language:</span> ' + sib.map(function (k) { var l = COURSES[k].lang || "en";
          return k === cid ? '<b aria-current="true" lang="' + esc(l) + '">' + esc(LANG_NAME[l] || l) + '</b>' : '<a href="learn.html?course=' + encodeURIComponent(k) + '" lang="' + esc(l) + '">' + esc(LANG_NAME[l] || l) + '</a>'; }).join(" · ");
        box.hidden = false;
      });
      var h = $("#saHave"); if (h) h.onclick = function () { put(SK + "_seen", true); askLogin(false); };
    };
    var renderEnrol = renderStart;

    var renderLesson = function (i) {
      view = i; var l = course.lessons[i], done = st.done.indexOf(i) > -1;
      var opts = (l.check ? l.check.options : []).map(function (o, j) { return '<label class="opt"><input type="radio" name="chk" value="' + j + '"/> <span>' + esc(o) + '</span></label>'; }).join("");
      var minS = lessonMin(l), t0 = Date.now(), seenEnd = false, scnDone = !l.scenario;
      shell('<div class="lms-card"><div class="lms-step">Lesson ' + (i + 1) + ' of ' + N + '</div><h1 class="lms-title">' + esc(l.title) + '</h1><div class="lms-content">' + l.html + '</div>' +
        (l.scenario ? '<section class="lms-scn" aria-label="Scenario"><div class="scn-head"><span class="eyebrow">PRACTICE SCENARIO</span><small>Choose what you would do. You can try again as often as you like.</small></div><div id="scnHost" aria-live="polite"></div></section>' : '') +
        '<span id="lessonEnd" aria-hidden="true"></span>' +
        (l.check ? '<div class="lms-check"><b>Quick check</b><p>' + esc(l.check.q) + '</p>' + opts + '<div class="lms-msg" id="chkMsg"></div></div>' : '') +
        '<div class="lms-nav">' + (i > 0 ? '<button class="btn ghost" data-go="' + (i - 1) + '">← Previous</button>' : '<span></span>') +
        '<button class="btn" id="complete">' + (done ? (i < N - 1 ? "Next lesson →" : "Go to final assessment →") : "Check & complete lesson →") + '</button></div></div>');
      if (l.scenario && !scenarioBox($("#scnHost"), l.scenario, function () { if (!scnDone) { scnDone = true; gate(); } })) scnDone = true;
      var btn = $("#complete"), gateEl = document.createElement("p"); gateEl.className = "lms-gate small";
      if (!done) btn.parentNode.parentNode.insertBefore(gateEl, btn.parentNode);
      var left = function () { return Math.max(0, minS - Math.floor((Date.now() - t0) / 1000)); };
      var gate = function () {
        if (done) return true;
        var need = [];
        if (left() > 0) need.push("spend " + left() + " more second" + (left() === 1 ? "" : "s") + " on this lesson");
        if (!seenEnd) need.push("read to the end of the lesson");
        if (!scnDone) need.push("finish the practice scenario");
        gateEl.textContent = need.length ? "To complete this lesson: " + need.join(", ") + "." : "";
        btn.setAttribute("aria-disabled", need.length ? "true" : "false"); btn.classList.toggle("is-wait", !!need.length);
        return !need.length;
      };
      if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { seenEnd = true; io.disconnect(); gate(); } }); }); io.observe($("#lessonEnd")); } else seenEnd = true;
      var gt = setInterval(function () { if (!document.body.contains(btn)) { clearInterval(gt); return; } gate(); }, 1000); gate();
      btn.addEventListener("click", function () {
        if (!done && !gate()) { gateEl.classList.add("bad"); gateEl.setAttribute("role", "alert"); return; }
        if (!done && l.check) {
          var c = $('input[name="chk"]:checked'), m = $("#chkMsg");
          if (!c) { m.className = "lms-msg bad"; m.textContent = "Choose an answer to complete this lesson."; return; }
          if (+c.value !== l.check.answer) { m.className = "lms-msg bad"; m.textContent = "Not quite — re-read the lesson above and try again."; return; }
        }
        var next = function () { clearInterval(gt); if (i < N - 1) renderLesson(i + 1); else renderQuiz(); window.scrollTo({ top: root.offsetTop - 90, behavior: "smooth" }); };
        if (done) { next(); return; }
        if (!st.token) { st.done.push(i); save(); next(); return; }
        btn.disabled = true;
        api("progress", { token: st.token, lessons_done: i + 1, seconds: flush() }).then(function () { st.done.push(i); save(); next(); }, function (err) {
          btn.disabled = false; var m = $("#chkMsg") || gateEl; m.className = "lms-msg bad";
          m.textContent = err.offline ? "Could not reach WE to save this lesson. Please check your connection and try again." : err.message;
        });
      });
    };

    var renderQuiz = function () {
      if (!session()) { askLogin(true); return; }
      view = "quiz";
      var order = course.quiz.map(function (_, i) { return i; }).sort(function () { return Math.random() - 0.5; });
      var html = order.map(function (qi, n) {
        var q = course.quiz[qi];
        return '<div class="qz" data-qi="' + qi + '"><b>' + (n + 1) + '. ' + esc(q.q) + '</b>' + q.options.map(function (o, j) { return '<label class="opt"><input type="radio" name="q' + qi + '" value="' + j + '"/> <span>' + esc(o) + '</span></label>'; }).join("") + '</div>';
      }).join("");
      shell('<div class="lms-card"><div class="lms-step">Final assessment · attempt ' + (st.attempts + 1) + '</div><h1 class="lms-title">Final assessment</h1><p>Answer all ' + course.quiz.length + ' questions. You need <b>' + PASS + '%</b> or more to pass and receive your certificate.' + (st.best ? ' Your best score so far: <b>' + st.best + '%</b>.' : '') + '</p>' +
        '<div class="lms-answered"><span id="ansCount">0</span> / ' + course.quiz.length + ' answered</div>' + html +
        '<div class="lms-msg" id="qzMsg"></div><div class="lms-nav"><button class="btn ghost" data-go="' + (N - 1) + '">← Back to lessons</button><button class="btn gold" id="submitQuiz">Submit assessment</button></div></div>');
      if (!quizListen) { quizListen = true; root.addEventListener("change", function () { var a = $("#ansCount"); if (a) a.textContent = $$('.qz input:checked').length; }); }
      $("#submitQuiz").addEventListener("click", function () {
        var total = course.quiz.length, answered = $$('.qz input:checked').length, m = $("#qzMsg");
        if (answered < total) { m.className = "lms-msg bad"; m.textContent = "Please answer all questions (" + (total - answered) + " left)."; var un = $$(".qz").filter(function (q) { return !$("input:checked", q); })[0]; un && un.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        var answers = {};
        $$(".qz").forEach(function (q) { var qi = +q.getAttribute("data-qi"), c = $("input:checked", q); answers[qi] = +c.value; });
        var btn = $("#submitQuiz"); btn.disabled = true; btn.textContent = "Marking…";
        var offline = function () { btn.disabled = false; btn.textContent = "Submit assessment"; m.className = "lms-msg bad"; m.textContent = "Could not reach WE to mark your answers. Please check your connection and press Submit again – your answers are still here."; };
        if (!st.token) { btn.disabled = false; btn.textContent = "Submit assessment"; askLogin(true); return; }
        api("grade", { token: st.token, answers: answers, seconds: flush() }).then(function (j) {
          st.attempts = j.attempts; st.best = j.best_score; save();
          if (j.coupon) { st.coupon = j.coupon; save(); }
          if (j.passed) { if (st.cert && st.cert === j.certificate_id) completed(); else passed(j.score, j.certificate_id); } else failed(j.score, j.wrong);
        }).catch(function (err) {
          if (err.offline) { offline(); return; }
          if (err.status === 401) { st.token = null; st.sessionEmail = null; save(); btn.disabled = false; btn.textContent = "Submit assessment"; askLogin(true); return; }
          btn.disabled = false; btn.textContent = "Submit assessment"; m.className = "lms-msg bad"; m.textContent = err.message;
        });
      });
    };

    var failed = function (score, wrong) {
      shell('<div class="lms-card center"><div class="result-ring bad"><b>' + score + '%</b><small>your score</small></div><h1 class="lms-title">Almost there</h1><p>You answered <b>' + wrong + '</b> question' + (wrong > 1 ? "s" : "") + ' incorrectly. The pass mark is <b>' + PASS + '%</b>. Review the lessons and try again — questions are shuffled each attempt.</p>' +
        '<div class="btns" style="justify-content:center"><button class="btn ghost" data-go="0">Review lessons</button><button class="btn gold" data-go="quiz">Retake assessment</button></div></div>');
    };

    // serverId: certificate issued by the WE server (verifiable). null = made in this browser only.
    var passed = function (score, serverId) {
      st.passed = true;
      var d = new Date(), p2 = function (n) { return (n < 10 ? "0" : "") + n; };
      var id = serverId || ("WE-" + course.code + "-" + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase());
      st.cert = id; save(); if (window.WE_TRACK) window.WE_TRACK("course-pass-" + cid);
      var certs = get("we_certs", {});
      certs[id] = { id: id, name: st.learner.name, org: st.learner.org, course: course.title, courseId: cid, score: score, date: d.toISOString().slice(0, 10), server: !!serverId };
      put("we_certs", certs);
      var text = "WE website — Course completion\nCertificate: " + id + "\nCourse: " + course.title + "\nScore: " + score + "% (pass mark " + PASS + "%)\nAttempts: " + st.attempts + "\nLearner: " + st.learner.name + "\nEmail: " + st.learner.email + "\nOrganisation: " + (st.learner.org || "-") + "\nPhone: " + (st.learner.phone || "-") + "\nStarted: " + st.learner.started + "\nCompleted: " + d.toISOString() + "\nVerify: https://store.poshwithwe.com/certificate?id=" + id;
      sendToZoho({ "Company": (st.learner.org || ("Individual - " + st.learner.name)).slice(0, 200), "Last Name": st.learner.name.slice(0, 80), "Email": st.learner.email, "Phone": (st.learner.phone || "").slice(0, 30), "Designation": "Learner", "LEADCF1": "Other", "LEADCF2": id, "LEADCF3": "Course completed: " + course.title + " — score " + score + "%", "LEADCF4": "" }, text);
      shell('<div class="lms-card center"><div class="result-ring"><b>' + score + '%</b><small>passed</small></div><h1 class="lms-title">Congratulations, ' + esc(st.learner.name) + '!</h1><p>You have completed <b>' + esc(course.title) + '</b>. Your certificate is ready' + (serverId ? ' and has been emailed to <b>' + esc(st.learner.email) + '</b>.' : '.') + '</p><p><span class="refid">' + esc(id) + '</span></p>' +
        couponBox() + '<div class="btns" style="justify-content:center"><a class="btn gold" href="' + certUrl(id) + '"><i class=wi-cap aria-hidden=true></i> View &amp; download certificate</a><a class="btn ghost" href="elearning.html#paid">Explore certified courses</a></div></div>');
    };

    var couponBox = function () {
      var c = st.coupon; if (!c || !c.code) return "";
      var till = c.expires_at ? new Date(c.expires_at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";
      return '<div class="gift-box"><div class="gift-ico"><i class=wi-gift aria-hidden=true></i></div><div><b>Your personal discount code</b><div class="gift-code">' + esc(c.code) + '</div><p>' + esc(c.percent) + '% off WE certified PoSH courses' + (till ? ', valid till ' + esc(till) : '') + '. Use it at checkout with the same email address.</p><a class="btn sm" href="elearning.html#paid">See certified courses →</a></div></div>' +
        '<div class="gift-box ttt-offer"><div class="gift-ico"><i class=wi-mic aria-hidden=true></i></div><div><b>Next step: become a PoSH trainer</b><p>PoSH Train-the-Trainer (live online) – ₹4,999. A new batch starts twice every month. Your code above takes ' + esc(c.percent) + '% off.</p><a class="btn sm" href="train-the-trainer.html">See PoSH Train-the-Trainer →</a></div></div>';
    };
    var completed = function () {
      view = null;
      shell('<div class="lms-card center"><div class="result-ring"><b>' + (st.best || 100) + '%</b><small>passed</small></div><h1 class="lms-title">Course completed</h1><p>Well done, ' + esc(st.learner.name) + '. You can revisit any lesson from the menu.</p><p><span class="refid">' + esc(st.cert) + '</span></p>' + couponBox() + '<div class="btns" style="justify-content:center"><a class="btn gold" href="' + certUrl(st.cert) + '"><i class=wi-cap aria-hidden=true></i> View certificate</a><a class="btn ghost" href="elearning.html#paid">Explore certified courses</a></div></div>');
    };
    var quizListen = false;
    root.addEventListener("click", function (e) { if (e.target.closest("#mentorBtn")) mentorOpen(course.mentor || []); });
    root.addEventListener("click", function (e) {   // Log out from inside the course
      if (!e.target.closest("#lmsOut")) return;
      var x = session(); api("logout", { session: x && x.session }).catch(function () {});
      put(SK, null); st.token = null; st.sessionEmail = null; save();
      document.documentElement.classList.remove("lms-focus"); renderStart("You are logged out. Sign in again to continue your course.");
      window.scrollTo({ top: 0 });
    });
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-go]"); if (!b || b.disabled) return;
      var g = b.getAttribute("data-go");
      if (course.locked) { openCourse(g === "quiz" ? "quiz" : null); return; }
      if (g === "quiz") { if (st.done.length >= N) { if (!session()) { askLogin(true); return; } renderQuiz(); } } else renderLesson(+g);
      window.scrollTo({ top: root.offsetTop - 90, behavior: "smooth" });
    });

    if (!session()) { renderStart(); if (!(course.free === false && !course.purchased)) askLogin(false); }
    else openCourse();
  }

  /* ================= CERTIFICATE + PUBLIC VERIFICATION ================= */
  var cw = $("#cert");
  if (cw) {
    if (!$("#liPopCss")) { var lcss = document.createElement("style"); lcss.id = "liPopCss";
      lcss.textContent = ".li-pop .li-lbl{display:block;font-weight:700;color:#0b2a4a;margin:14px 0 6px}.li-pop #liUrl{width:100%;box-sizing:border-box;font:inherit;padding:12px;border:1px solid #bcd0e0;border-radius:10px;min-height:46px}" +
        ".li-pop .li-help{margin:6px 0 12px;color:#4f5d68}.li-pop .li-later{display:block;margin:14px auto 0;font-size:14px}.li-pop .lms-msg{margin:0 0 10px}";
      document.head.appendChild(lcss); }
    var id = (qs.get("id") || location.hash.replace(/^#/, "") || "").trim().toUpperCase();
    var verifyUrl = function (cid) { return "https://store.poshwithwe.com/certificate?id=" + encodeURIComponent(cid); };
    var LINE = { awareness: "Prevention of Sexual Harassment of Women at Workplace Act, 2013 – rights, reporting and respectful conduct", hric: "PoSH Act, 2013 – Internal Committee duties, timelines and inquiry basics" };
    var fmtDate = function (d) { return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }); };
    var lookupForm = function (msg) {
      cw.innerHTML = '<div class="empty"><div class="big"><i class=wi-cap aria-hidden=true></i></div><h3>Verify a WE certificate</h3>' + (msg ? '<p class="lms-msg bad" style="display:inline-block">' + msg + '</p>' : '<p>Enter the credential ID printed on the certificate, or scan its QR code.</p>') +
        '<form id="vf" class="coupon-row" style="max-width:460px;margin:12px auto"><input id="vid" placeholder="e.g. WE-AWR-20261207-74FZ" value="' + esc(id) + '"/><button class="btn" type="submit">Verify</button></form><a class="btn ghost" href="elearning.html">Take the free PoSH course</a></div>';
      $("#vf").addEventListener("submit", function (e) { e.preventDefault(); var v = $("#vid").value.trim().toUpperCase(); if (v) location.href = "certificate.html?id=" + encodeURIComponent(v); });
    };
    if (!id) { lookupForm(); return; }
    // Company certificates & awards (WE/ET/POSH/XXXX …)
    if (/^WE\/(ET|CW|GE|GW)\/POSH\/[A-Z0-9]{4,6}$/.test(id)) {
      var CK = { training: "Training certificate", certified_workplace: "PoSH Certified Workplace", award_employees: "Great Workplace for Employees – award", award_women: "Great Workplace for Women – award" };
      api("company_certificate", { id: id }).then(function (j) {
        var c = j.certificate, ok = c.status === "valid";
        var facts = [["ISSUED TO", c.company_name], ["TYPE", CK[c.kind]], c.kind === "training" ? ["PROGRAMME", c.programme] : ["ISSUED ON", fmtDate(c.issued_on)], c.kind === "training" ? ["DATE", c.training_date ? fmtDate(c.training_date) : "—"] : ["VALID UNTIL", c.valid_until ? fmtDate(c.valid_until) : "—"], ["CERTIFICATE ID", c.id]];
        if (c.kind === "training") facts.push(["MODE / DURATION", [c.mode, c.duration].filter(Boolean).join(" · ") || "—"], ["PARTICIPANTS", c.participants != null ? c.participants : "—"]);
        cw.innerHTML = '<section class="cert-hero"><div class="ch-ico"><i class=wi-medal aria-hidden=true></i></div><div class="ch-eyebrow">WE WORKPLACE CERTIFICATE</div><h1>' + esc(c.company_name) + '</h1><p>' + esc(CK[c.kind]) + (c.address ? " · " + esc(c.address) : "") + '</p></section>' +
          '<div class="cert-body">' + (ok ? '<span class="verify-pill ok">✓ Verified – issued by WE – Women Empowerment at Workplace</span>' : '<span class="verify-pill bad">✗ Revoked by WE</span>') +
          '<div class="cert-facts">' + facts.map(function (f) { return '<div><small>' + f[0] + '</small><b>' + esc(f[1]) + '</b></div>'; }).join("") + '</div>' +
          (ok ? '<div class="cert-actions"><button class="ca primary" id="coPdf" type="button">Download PDF</button><button class="ca" id="copyLink" type="button">Copy link</button></div>' : '') +
          '<p class="small">WE issues training certificates, the PoSH Certified Workplace certificate and its Great Workplace awards after checking the organisation\'s records. They are not statutory accreditations.</p></div>';
        if ($("#coPdf")) $("#coPdf").addEventListener("click", function () { var b = $("#coPdf"); b.disabled = true; api("company_certificate_pdf", { id: c.id }).then(function (p) { var bin = atob(p.pdf_base64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([u], { type: "application/pdf" })); a.download = p.filename; document.body.appendChild(a); a.click(); a.remove(); b.disabled = false; }).catch(function () { b.disabled = false; }); });
        if ($("#copyLink")) $("#copyLink").addEventListener("click", function () { try { navigator.clipboard.writeText(j.verify_url); $("#copyLink").textContent = "Link copied ✓"; } catch (e) {} });
        try { document.title = c.company_name + " – " + CK[c.kind] + " | WE"; } catch (e) {}
      }).catch(function (err) { lookupForm(err.offline ? "Could not reach WE. Please try again later." : "No certificate with ID <b>" + esc(id) + "</b> was issued by WE."); });
      return;
    }
    var local = (get("we_certs", {}) || {})[id];

    // Certificate artwork – same as the PDF (Design C "Crystal Globe", Glacier Luxe): crystal globe + glass waves picture,
    // ice-blue frame, WE logo, pink FREE COURSE tag, QR to this page, WE stamp seal. Old certificates are drawn the new way too.
    var draw = function (c, verified, done) {
      var S = 2, W = 842, H = 595, cv = document.createElement("canvas"); cv.width = W * S; cv.height = H * S;
      var x = cv.getContext("2d"); x.scale(S, S);
      var ice = "#78c7e8", ocean = "#2e8cbf", lav = "#def5ff", dim = "#a8c9e3", ink = "#081c3b", pink = "#e8218c", sealC = "#145ca1";
      var Y = function (y) { return H - y; }; // PDF-style coordinates (from the bottom)
      var txt = function (t, cx, y, font, color, align) { x.font = font; x.fillStyle = color; x.textAlign = align || "center"; x.fillText(t, cx, Y(y)); };
      var fit = function (t, weight, max, family, maxW) { var z = max; x.font = weight + " " + z + "px " + family; while (z > 11 && x.measureText(t).width > maxW) { z--; x.font = weight + " " + z + "px " + family; } return weight + " " + z + "px " + family; };
      var paint = function (logo, bg) {
        if (bg) x.drawImage(bg, 0, 0, W, H);
        else { var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#081c3b"); g.addColorStop(0.5, "#14467a"); g.addColorStop(1, "#081c3b"); x.fillStyle = g; x.fillRect(0, 0, W, H); }
        x.strokeStyle = ice; x.lineWidth = 1.6; x.strokeRect(18, 18, W - 36, H - 36);
        x.strokeStyle = ocean; x.lineWidth = 0.5; x.strokeRect(25, 25, W - 50, H - 50);
        x.strokeStyle = ice; x.lineWidth = 3; [[18, 18, 1, 1], [W - 18, 18, -1, 1], [18, H - 18, 1, -1], [W - 18, H - 18, -1, -1]].forEach(function (p) { x.beginPath(); x.moveTo(p[0] + 46 * p[2], p[1]); x.lineTo(p[0], p[1]); x.lineTo(p[0], p[1] + 46 * p[3]); x.stroke(); });
        var top = H - 66;
        if (logo) { x.beginPath(); x.arc(W / 2, Y(top - 26), 29, 0, Math.PI * 2); x.fillStyle = "#fff"; x.fill(); x.drawImage(logo, W / 2 - 25, Y(top - 1), 50, 50); }
        top -= 72;
        txt("WE  -  WOMEN EMPOWERMENT AT WORKPLACE", W / 2, top, "700 10px Inter, Arial", "#fff");
        txt("Safe, respectful workplaces", W / 2, top - 13, "400 7.5px Inter, Arial", ice);
        x.save(); if ("letterSpacing" in x) x.letterSpacing = "4px"; txt("CERTIFICATE OF COMPLETION", W / 2, top - 42, "700 11px Inter, Arial", ice); x.restore();
        var isFree = !!COURSES[c.courseId] && COURSES[c.courseId].free !== false;
        if (isFree) { x.font = "700 9px Inter, Arial"; var tw = x.measureText("FREE COURSE").width + 26, tx = W - 62 - tw; x.fillStyle = pink; x.fillRect(tx, Y(H - 74 + 22), tw, 22); txt("FREE COURSE", tx + 13, H - 74 + 7, "700 9px Inter, Arial", "#fff", "left"); }
        if (isFree) { var vt = c.liVerified ? "VERIFIED" : "VERIFICATION PENDING"; x.font = "700 9px Inter, Arial"; var vw = x.measureText(vt).width + 26; x.fillStyle = c.liVerified ? "#1f9966" : "#546980"; x.fillRect(62, Y(H - 74 + 22), vw, 22); txt(vt, 62 + 13, H - 74 + 7, "700 9px Inter, Arial", "#fff", "left"); }
        txt("This certifies that", W / 2, top - 66, "italic 400 13px Georgia, serif", lav);
        txt(c.name, W / 2, top - 106, fit(c.name, "700", 40, "'Playfair Display', Georgia, serif", 620), "#fff");
        x.strokeStyle = ice; x.lineWidth = 0.8; x.beginPath(); x.moveTo(251, Y(top - 120)); x.lineTo(591, Y(top - 120)); x.stroke();
        txt((c.org ? "of " + c.org + ", " : "") + (isFree ? "has successfully completed the free course" : "has successfully completed"), W / 2, top - 140, "400 11px Inter, Arial", lav);
        txt(c.course, W / 2, top - 168, fit(c.course, "700", 23, "'Playfair Display', Georgia, serif", 600), "#fff");
        var line = LINE[c.courseId] || "A WE certified course on prevention of sexual harassment at the workplace (PoSH Act, 2013)";
        txt(line, W / 2, top - 186, fit(line, "400", 9, "Inter, Arial", 640), dim);
        txt("Awarded on " + fmtDate(c.date) + (c.score != null ? "   |   Score " + c.score + "%" : ""), W / 2, top - 206, "700 10px Inter, Arial", ice);
        var fy = 112;
        txt("ISSUED BY", 62, fy + 30, "700 7px Inter, Arial", ice, "left");
        txt("WE - Women Empowerment at Workplace", 62, fy + 16, "700 10px Inter, Arial", "#fff", "left");
        txt("PoSH compliance & training · Ludhiana, India", 62, fy + 4, "400 7.5px Inter, Arial", dim, "left");
        txt("Team WE", 62, fy - 24, "italic 700 15px 'Playfair Display', Georgia, serif", "#fff", "left");
        x.strokeStyle = ocean; x.lineWidth = 0.6; x.beginPath(); x.moveTo(62, Y(fy - 30)); x.lineTo(222, Y(fy - 30)); x.stroke();
        txt("Authorised Signatory", 62, fy - 41, "400 7.5px Inter, Arial", dim, "left");
        if (verified && window.qrcode) {
          var q = qrcode(0, "M"); q.addData(verifyUrl(c.id)); q.make(); var n = q.getModuleCount(), qs2 = 62, cell = qs2 / n, qx = W / 2 - qs2 / 2, qy = fy - 22;
          txt("SCAN TO VERIFY", W / 2, qy + qs2 + 12, "700 6.5px Inter, Arial", ice);
          x.fillStyle = "#fff"; x.fillRect(qx - 5, Y(qy + qs2 + 5), qs2 + 10, qs2 + 10); x.fillStyle = ink;
          for (var r = 0; r < n; r++) for (var k2 = 0; k2 < n; k2++) if (q.isDark(r, k2)) x.fillRect(qx + k2 * cell, Y(qy + qs2) + r * cell, cell + 0.2, cell + 0.2);
          txt(c.id, W / 2, qy - 16, "700 8px Inter, Arial", "#fff");
        } else txt(c.id, W / 2, fy, "700 9px Inter, Arial", "#fff");
        // WE stamp seal (owner's seal design in Glacier blue): circular wording, WE monogram, tagline
        var sx = W - 150, sy = fy + 6, R = 44, cy = Y(sy);
        x.beginPath(); x.arc(sx, cy, R + 3, 0, Math.PI * 2); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = ice; x.lineWidth = 1.2; x.stroke();
        x.beginPath(); x.arc(sx, cy, R, 0, Math.PI * 2); x.strokeStyle = sealC; x.lineWidth = 2; x.stroke();
        x.beginPath(); x.arc(sx, cy, R - 12, 0, Math.PI * 2); x.lineWidth = 1; x.stroke();
        var arc = function (t, rr, upper) {
          x.font = "700 5.7px Inter, Arial"; x.fillStyle = sealC; x.textAlign = "center"; x.textBaseline = "middle";
          var ws = t.split("").map(function (ch) { return x.measureText(ch).width; }), span = ws.reduce(function (a, b) { return a + b; }, 0) / rr;
          var a = upper ? -Math.PI / 2 - span / 2 : Math.PI / 2 + span / 2;
          t.split("").forEach(function (ch, i2) { var da = ws[i2] / rr, mid = upper ? a + da / 2 : a - da / 2;
            x.save(); x.translate(sx + rr * Math.cos(mid), cy + rr * Math.sin(mid)); x.rotate(upper ? mid + Math.PI / 2 : mid - Math.PI / 2); x.fillText(ch, 0, 0); x.restore();
            a = upper ? a + da : a - da; });
          x.textBaseline = "alphabetic";
        };
        arc("WE - WOMEN EMPOWERMENT", R - 6, true); arc("AT WORKPLACE - SINCE 2021", R - 6, false);
        [-1, 1].forEach(function (dx) { var px = sx + dx * (R - 6), r1 = 3.2, r2 = 1.3; x.beginPath(); for (var k = 0; k < 10; k++) { var an = -Math.PI / 2 + k * Math.PI / 5, rad = k % 2 ? r2 : r1; x.lineTo(px + rad * Math.cos(an), cy + rad * Math.sin(an)); } x.closePath(); x.fillStyle = sealC; x.fill(); });
        txt("WE", sx, sy + 1, "700 22px Georgia, serif", sealC);
        x.strokeStyle = sealC; x.lineWidth = 0.6; x.beginPath(); x.moveTo(sx - 17, Y(sy - 3)); x.lineTo(sx + 17, Y(sy - 3)); x.stroke();
        txt("Empowering Women,", sx, sy - 10, "700 4.3px Inter, Arial", sealC); txt("Transforming Workplaces", sx, sy - 15.5, "700 4.3px Inter, Arial", sealC);
        txt("WE Learning", sx, sy - 61, "700 8.5px Inter, Arial", "#fff"); txt("Verify with the QR code", sx, sy - 71, "400 6.5px Inter, Arial", dim);
        txt("Certificate of completion for WE's " + (COURSES[c.courseId] && COURSES[c.courseId].free !== false ? "free " : "") + (c.score != null ? "course and final assessment (pass mark " + PASS + "%)" : "course") + ". Check it at " + verifyUrl(c.id).replace("https://", ""), W / 2, 38, "400 6.5px Inter, Arial", dim);
        if (c.status === "revoked") txt("REVOKED", W / 2, H / 2, "800 80px Inter, Arial", "rgba(240,70,90,.85)");
        done(cv);
      };
      var load = function (src) { return new Promise(function (res) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = function () { res(null); }; im.src = src; }); };
      var go = function () { Promise.all([load("we-logo.png"), load("img/glacier/certificate-bg.jpg")]).then(function (a) { paint(a[0], a[1]); }); };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go);
    };
    var show = function (c, server) {
      var revoked = server && server.status === "revoked", course = COURSES[c.courseId], free = !!course && course.free !== false;
      var first = c.name.split(" ")[0], url = server ? verifyUrl(c.id) : location.href;
      var shareText = "I completed \"" + c.course + "\" from WE – Women Empowerment at Workplace" + (c.score != null ? " with a score of " + c.score + "%" : "") + ". Verify my certificate:";
      var d = new Date(c.date + "T00:00:00");
      var liAdd = "https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME&name=" + encodeURIComponent(c.course) + "&organizationName=" + encodeURIComponent("WE - Women Empowerment at Workplace") +
        "&issueYear=" + d.getFullYear() + "&issueMonth=" + (d.getMonth() + 1) + "&certUrl=" + encodeURIComponent(url) + "&certId=" + encodeURIComponent(c.id);
      var pill = function () { return server ? (revoked ? '<span class="verify-pill bad">✗ Revoked by WE</span>' : (!free || c.liVerified) ? '<span class="verify-pill ok">✓ Verified WE certificate</span>' : '<span class="verify-pill warn">Issued by WE · verification pending – the learner has not completed the LinkedIn step yet</span>') : '<span class="verify-pill warn">Saved in this browser only — not verified with WE</span>'; };
      var badge = '<span id="vPill">' + pill() + '</span>';
      cw.innerHTML =
        '<section class="cert-hero"><div class="ch-ico"><i class=wi-cap aria-hidden=true></i></div><div class="ch-eyebrow">' + (free ? "FREE POSH COURSE" : "WE CERTIFIED COURSE") + '</div>' +
        '<h1>' + esc(c.name) + '’s ' + esc(c.course) + ' certificate</h1>' +
        '<p>Issued by WE – Women Empowerment at Workplace for passing the final assessment of its ' + (free ? "free " : "") + 'course on the PoSH Act, 2013.' + (free ? ' Anyone can take the course at store.poshwithwe.com/elearning.' : '') + '</p>' +
        '<div class="ch-chips">' + (course && (course.questions || course.quiz.length) ? '<span>' + (course.questions || course.quiz.length) + ' questions</span>' : '') + '<span>Pass mark ' + PASS + '%</span>' + (free ? '<span>Free</span>' : '') + '</div></section>' +
        '<div class="cert-body">' + badge +
        '<div class="cert-frame"><img id="certImg" alt="Certificate of completion for ' + esc(c.name) + '"/></div>' +
        '<div class="cert-facts"><div><small>AWARDED TO</small><b>' + esc(c.name) + '</b></div><div><small>COURSE</small><b>' + esc(c.course) + '</b></div><div><small>SCORE</small><b>' + (c.score != null ? c.score + '%' : '—') + '</b></div><div><small>AWARDED ON</small><b>' + esc(fmtDate(c.date)) + '</b></div><div><small>CREDENTIAL ID</small><b>' + esc(c.id) + '</b></div></div>' +
        '<div class="cert-actions">' +
          (revoked ? '' : '<button class="ca primary" id="liPost" type="button">' + (free && server && !c.liVerified ? 'Verify &amp; post on LinkedIn' : 'Post your certificate on LinkedIn') + '</button><a class="ca" target="_blank" rel="noopener" href="' + esc(liAdd) + '">Add to LinkedIn profile</a>' +
          '<a class="ca" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=' + encodeURIComponent(shareText) + '&url=' + encodeURIComponent(url) + '">Share on X</a>' +
          '<a class="ca" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(shareText + " " + url) + '">Share on WhatsApp</a>') +
          '<button class="ca" id="copyLink" type="button">Copy link</button><button class="ca" id="dlPng" type="button">Download image</button>' +
          (server && !revoked ? '<button class="ca" id="dlPdf" type="button">Download PDF</button><button class="ca" id="mailMe" type="button">Email me</button>' : '<button class="ca" id="printPdf" type="button">Print / Save as PDF</button>') + '</div>' +
        '<div id="mailBox" class="hidden" style="max-width:460px;margin:4px 0 14px"><form id="mf" class="coupon-row"><input id="mEmail" type="email" placeholder="Email you used for the course"/><button class="btn sm" type="submit">Send</button></form><div class="small" id="mMsg"></div></div>' +
        (revoked ? '' : '<div class="cert-tip"><b>To show your certificate in a LinkedIn post</b>, use "Post your certificate on LinkedIn", or download the image and add it to your post. The post LinkedIn offers after "Add to LinkedIn profile" always uses LinkedIn’s own picture.</div>') +
        '<p class="small" style="margin-top:12px">A certificate of completion for WE’s ' + (free ? "free course and " : "course and ") + 'final assessment (pass mark ' + PASS + '%). It is not a statutory accreditation. "Add to LinkedIn profile" puts it under Licences &amp; certifications with WE as the issuer. ' + (server ? 'Check this certificate at <a href="' + esc(url) + '">its verification page</a>.' : '') + '</p>' +
        '<p class="small"><a href="elearning.html">Take the free PoSH course yourself →</a></p></div>';
      var cvRef = null;
      draw(c, !!server, function (cv) { cvRef = cv; $("#certImg").src = cv.toDataURL("image/png"); });
      // LinkedIn first (owner request 22 Dec 2026): the learner who earned this certificate (same student login) sees a popup
      // asking for their LinkedIn profile link and to post the certificate. Never required – "Maybe later" goes straight to the certificate.
      var sess = get(SK, null), liDone = function (u) { var t = $(".cert-tip"); if (t) t.innerHTML = '<b>✓ Shared on LinkedIn.</b> Thank you! WE can see your post on <a target="_blank" rel="noopener" href="' + esc(u) + '">your profile</a>.'; };
      var markVerified = function (then) { if (c.liVerified) { if (then) then(); return; } c.liVerified = true; var vp = $("#vPill"); if (vp) vp.innerHTML = pill(); draw(c, !!server, function (cv) { cvRef = cv; $("#certImg").src = cv.toDataURL("image/png"); if (then) then(); }); };
      var postLinkedIn = function () { if ($("#liPost")) $("#liPost").click(); };
      var liPopup = function () {
        var old = $("#liPop"); if (old) old.remove();
        var bd = document.createElement("div"); bd.className = "wx-backdrop sa-pop li-pop"; bd.id = "liPop";
        bd.innerHTML = '<div class="wx-modal" role="dialog" aria-modal="true" aria-labelledby="liTitle"><button class="wx-close" type="button" aria-label="Close">×</button><div class="sa-body">' +
          '<span class="eyebrow">CONGRATULATIONS, ' + esc(first.toUpperCase()) + '</span><h2 id="liTitle">Verify your certificate on LinkedIn</h2>' +
          '<p>To verify your certificate, post it on LinkedIn. Paste the link to your LinkedIn profile, then press <b>Verify &amp; post on LinkedIn</b>. Your certificate picture is ready to add to the post.</p>' +
          '<form id="liForm" novalidate><label for="liUrl" class="li-lbl">Your LinkedIn profile link</label><input id="liUrl" type="url" inputmode="url" autocomplete="url" placeholder="https://www.linkedin.com/in/your-name" maxlength="300"/>' +
          '<p class="small li-help">On LinkedIn: open your profile and copy the address from the browser (it has <b>/in/</b> in it).</p>' +
          '<div class="lms-msg bad" id="liMsg" hidden></div>' +
          '<button class="btn gold block" type="submit">Verify &amp; post on LinkedIn</button></form>' +
          '<p class="small li-help" style="margin-top:12px">Your certificate shows <b>VERIFIED</b> after this step. Anyone who scans its QR code sees the same.</p></div></div>';
        document.body.appendChild(bd);
        var close = function () { bd.remove(); document.removeEventListener("keydown", esck); };
        var esck = function (e) { if (e.key === "Escape") close(); };
        document.addEventListener("keydown", esck);
        $(".wx-close", bd).onclick = close;
        bd.addEventListener("click", function (e) { if (e.target === bd) close(); });
        $("#liForm").onsubmit = function (e) {
          e.preventDefault(); var m = $("#liMsg"), b = $("#liForm button"), v = $("#liUrl").value.trim();
          if (!/linkedin\.com\/in\/[A-Za-z0-9\-_%.]{3,}/i.test(v)) { m.hidden = false; m.textContent = "Please paste the link to your LinkedIn profile, like https://www.linkedin.com/in/your-name"; $("#liUrl").focus(); return; }
          b.disabled = true; b.textContent = "Saving…";
          api("linkedin_share", { id: c.id, session: sess.session, profile_url: v }).then(function (j) {
            put("we_li_" + c.id, j.linkedin_url); close(); liDone(j.linkedin_url); markVerified(postLinkedIn);   // the posted picture already shows VERIFIED if (window.WE_TRACK) window.WE_TRACK("cert-linkedin");
          }).catch(function (er) { b.disabled = false; b.innerHTML = "Verify &amp; post on LinkedIn"; m.hidden = false; m.textContent = er.offline ? "Could not reach WE. Please try again." : er.message; });
        };
        setTimeout(function () { var i = $("#liUrl"); if (i) i.focus(); }, 50);
      };
      if (server && !revoked && sess && sess.session) {
        api("linkedin_share", { id: c.id, session: sess.session, status_only: true }).then(function (j) {
          if (j.linkedin_url) { put("we_li_" + c.id, j.linkedin_url); markVerified(); liDone(j.linkedin_url); } else liPopup();
        }).catch(function () { /* not this learner's certificate, or signed out: no popup */ });
        var lp = $("#liPost"); if (lp) lp.addEventListener("click", function (e) { if (!get("we_li_" + c.id, null)) { e.stopImmediatePropagation(); liPopup(); } }, true);
      }
      var pngBlob = function () { return new Promise(function (res) { cvRef.toBlob(res, "image/png"); }); };
      var dlBlob = function (blob, name) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); };
      $("#dlPng").addEventListener("click", function () { if (cvRef) pngBlob().then(function (b) { dlBlob(b, c.id + ".png"); }); });
      $("#copyLink").addEventListener("click", function () { var b = $("#copyLink"); (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { b.textContent = "Link copied ✓"; }, function () { prompt("Copy this link:", url); }); });
      if ($("#liPost")) $("#liPost").addEventListener("click", function () {
        // Phones: share the certificate picture straight to the LinkedIn app. Computers: download the picture and open a LinkedIn post.
        var open = function () { window.open("https://www.linkedin.com/feed/?shareActive=true&text=" + encodeURIComponent(shareText + " " + url), "_blank", "noopener"); };
        if (!cvRef) { open(); return; }
        pngBlob().then(function (b) {
          var f = new File([b], c.id + ".png", { type: "image/png" });
          if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: c.course + " certificate", text: shareText + " " + url }).catch(function () {});
          else { dlBlob(b, c.id + ".png"); open(); var t = $(".cert-tip"); if (t) t.innerHTML = "<b>Your certificate picture has been downloaded.</b> In the LinkedIn post that opened, click the photo icon and add <b>" + esc(c.id) + ".png</b>, then post."; }
        });
      });
      if ($("#printPdf")) $("#printPdf").addEventListener("click", function () { try { window.print(); } catch (e) {} });
      if ($("#dlPdf")) $("#dlPdf").addEventListener("click", function () {
        var b = $("#dlPdf"); b.disabled = true; b.textContent = "Preparing PDF…";
        api("certificate_pdf", { id: c.id }).then(function (j) {
          var bin = atob(j.pdf_base64), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
          dlBlob(new Blob([u], { type: "application/pdf" }), j.filename); b.disabled = false; b.textContent = "Download PDF";
        }).catch(function (e) { b.disabled = false; b.textContent = "Download PDF"; alert(e.message === "offline" ? "Could not reach WE. Please try again." : e.message); });
      });
      if ($("#mailMe")) {
        $("#mailMe").addEventListener("click", function () { $("#mailBox").classList.toggle("hidden"); $("#mEmail").focus(); });
        $("#mf").addEventListener("submit", function (e) {
          e.preventDefault(); var m = $("#mMsg"); m.textContent = "Sending…";
          api("email_certificate", { id: c.id, email: $("#mEmail").value.trim() }).then(function () { m.textContent = "Sent. Please check your inbox (and spam folder)."; }).catch(function (er) { m.textContent = er.message === "offline" ? "Could not reach WE. Please try again." : er.message; });
        });
      }
      try { document.title = c.name + "’s " + c.course + " certificate | WE"; } catch (e) {}
    };
    api("certificate", { id: id }).then(function (j) {
      var s = j.certificate;
      if (s.demo) {
        cw.innerHTML = '<section class="cert-hero"><div class="ch-ico"><i class=wi-building aria-hidden=true></i></div><div class="ch-eyebrow">WE CORPORATE DEMO</div><h1>' + esc(s.learner_name) + '</h1><p>' + esc(s.organisation || '') + '</p></section><div class="cert-body"><span class="verify-pill warn">Demonstration certificate – for demonstration purposes only</span>' +
          '<div class="cert-facts"><div><small>NAME</small><b>' + esc(s.learner_name) + '</b></div><div><small>MODULE</small><b>' + esc(s.course_title) + '</b></div><div><small>SCORE</small><b>' + esc(s.score) + '%</b></div><div><small>DATE</small><b>' + esc(fmtDate(s.completed_on)) + '</b></div><div><small>REFERENCE</small><b>' + esc(s.id) + '</b></div></div>' +
          '<p class="small">This reference was issued by WE for its corporate e-learning demo. It is not evidence of full statutory PoSH training. <a href="/posh-training-demo/">Try the corporate demo →</a></p></div>';
        return;
      }
      var showIt = function () { show({ id: s.id, name: s.learner_name, org: s.organisation, course: s.course_title, courseId: s.course_id, score: s.score, date: s.completed_on, status: s.status, liVerified: !!s.linkedin_verified }, s); };
      if (COURSES[s.course_id]) showIt(); else loadCatalog().then(showIt);
    }).catch(function (err) {
      if (local) show({ id: local.id, name: local.name, org: local.org, course: local.course, courseId: local.courseId, score: local.score, date: local.date }, null);
      else lookupForm(err.offline ? "Could not reach WE to verify this certificate. Please try again later." : "No certificate with ID <b>" + esc(id) + "</b> was issued by WE. Please check the ID, or email " + esc(C.email || "info@poshwithwe.com") + ".");
    });
  }

  /* ================= STUDENT LOGIN + MY COURSES ================= */
  var sw = $("#student");
  if (sw) {
    var sess = get(SK, null);
    var fmt = function (d) { return d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : ""; };
    var loginView = function (note) {
      sw.innerHTML = '<div class="student-wrap"><div class="student-card"><div class="ch-ico"><i class=wi-cap aria-hidden=true></i></div><h1>Student login</h1><p>One login for all WE PoSH courses, your certificates and your discount coupons. No password needed – we email you a 6-digit code.</p>' +
        (note ? '<div class="lms-msg bad">' + esc(note) + '</div>' : '') + '<div id="saHost"></div></div></div>';
      authForm($("#saHost"), qs.get("new") === "1" || !get(SK + "_seen", false) ? "create" : "signin", function (d) { put(SK + "_seen", true); sess = get(SK, null); loadCatalog().then(function () { dash(d); }); });
    };
    // ---- Help & requests (support tickets) ----
    var helpDesk = function (d) {
      var certs = d.certificates || [], list = $("#tkList"), host = $("#tkForm");
      var CATS = { other: "Choose the closest…", course_access: "Course, login or student account", certificate: "Certificate", name_correction: "Name correction (student account / certificate)", payment: "Payment, order or invoice", refund: "Refund or cancellation", download: "Digital download or files", training: "Training or session booking", service: "PoSH service (policy, IC, audit, annual report)", website: "Website or technical problem", feedback: "Feedback or suggestion" };
      var load = function () {
        api("tickets", { session: sess.session }).then(function (j) {
          var ts = j.tickets || [];
          list.innerHTML = ts.length ? ts.map(function (t) {
            var cls = t.status === "resolved" || t.status === "closed" ? "ok" : "";
            return '<details class="tk-item"' + (t.status === "waiting" ? " open" : "") + '><summary><b>' + esc(t.subject) + '</b> <span class="sc-pill ' + cls + '">' + esc(t.status_label) + '</span><br><small>' + esc(t.id) + ' · ' + esc(t.category_label) + ' · ' + fmt(t.created_at) + '</small></summary>' +
              t.messages.map(function (m) { return '<div class="tk-msg' + (m.author === "staff" ? " we" : "") + '"><small><b>' + esc(m.name) + '</b> · ' + fmt(m.at) + '</small><div>' + esc(m.body).replace(/\n/g, "<br>") + '</div></div>'; }).join("") +
              (t.status !== "closed" ? '<form class="tk-reply" data-tid="' + esc(t.id) + '"><label class="sr-only" for="r_' + esc(t.id) + '">Your reply</label><textarea id="r_' + esc(t.id) + '" rows="2" maxlength="4000" placeholder="Write a reply…"></textarea><button class="btn sm" type="submit">Send reply</button> <span class="small tk-m" role="status"></span></form>' : "") + '</details>';
          }).join("") : '<p class="small">You have not raised any requests.</p>';
          $$(".tk-reply", list).forEach(function (f) {
            f.addEventListener("submit", function (e) {
              e.preventDefault(); var ta = $("textarea", f), m = $(".tk-m", f), b = $("button", f);
              if (ta.value.trim().length < 2) { m.textContent = "Please write your message."; return; }
              b.disabled = true; m.textContent = "Sending…";
              api("ticket_reply", { session: sess.session, id: f.getAttribute("data-tid"), message: ta.value.trim() }).then(load).catch(function (er) { b.disabled = false; m.textContent = er.offline ? "Could not reach WE. Please try again." : er.message; });
            });
          });
        }).catch(function (er) { list.innerHTML = '<p class="small">' + esc(er.offline ? "Could not load your requests. Please try again later." : er.message) + '</p>'; });
      };
      var form = function (cat, certId) {
        host.innerHTML = '<form class="tk-form" novalidate><div class="lms-msg hidden" id="tkMsg" role="alert"></div>' +
          '<label for="tkCat">What is it about?</label><select id="tkCat">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '"' + (k === cat ? " selected" : "") + '>' + esc(CATS[k]) + '</option>'; }).join("") + '</select>' +
          '<div id="tkName"><label for="tkReq">Your name exactly as it should appear *</label><input id="tkReq" maxlength="120" autocomplete="name">' +
          '<label for="tkCert">Where should it be corrected?</label><select id="tkCert"><option value="">My student account and all my certificates</option>' + certs.filter(function (c) { return c.status === "valid"; }).map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === certId ? " selected" : "") + '>Certificate ' + esc(c.id) + ' – ' + esc(c.course_title) + '</option>'; }).join("") + '</select>' +
          '<p class="small">Now shown as: <b>' + esc(d.learner.name) + '</b>. After we correct it, we email you the corrected certificate.</p></div>' +
          '<div id="tkSubj"><label for="tkS">Subject *</label><input id="tkS" maxlength="150"></div>' +
          '<label for="tkB">Details</label><textarea id="tkB" rows="4" maxlength="4000"></textarea>' +
          '<div class="tk-btns"><button class="btn" type="submit">Send request</button> <button class="btn ghost" type="button" id="tkX">Cancel</button></div></form>';
        var sync = function () { var nc = $("#tkCat").value === "name_correction"; $("#tkName").hidden = !nc; $("#tkSubj").hidden = nc; };
        sync(); $("#tkCat").addEventListener("change", sync);
        $("#tkX").addEventListener("click", function () { host.innerHTML = ""; });
        $(".tk-form", host).addEventListener("submit", function (e) {
          e.preventDefault(); var m = $("#tkMsg"), b = $(".tk-form button[type=submit]", host), c = $("#tkCat").value;
          var body = { session: sess.session, category: c, subject: $("#tkS").value.trim(), message: $("#tkB").value.trim(), requested_name: $("#tkReq").value.trim(), certificate_id: c === "name_correction" ? $("#tkCert").value : "" };
          var bad = c === "name_correction" ? (body.requested_name.length < 2 ? "Please type your name exactly as it should appear." : "") : (!body.subject ? "Please write a short subject." : body.message.length < 5 ? "Please describe your request." : "");
          if (bad) { m.className = "lms-msg bad"; m.textContent = bad; return; }
          b.disabled = true; b.textContent = "Sending…";
          api("ticket_create", body).then(function (j) { host.innerHTML = '<div class="lms-msg ok" role="status">Thank you. Your request ' + esc(j.ticket.id) + ' has been received. We have emailed you a copy and will reply here and by email.</div>'; load(); })
            .catch(function (er) { b.disabled = false; b.textContent = "Send request"; m.className = "lms-msg bad"; m.textContent = er.offline ? "Could not reach WE. Please try again." : er.message; });
        });
        host.scrollIntoView({ behavior: "smooth", block: "start" }); var first = $(cat === "name_correction" ? "#tkReq" : "#tkS"); if (first) first.focus();
      };
      $("#tkNew").addEventListener("click", function () { form("other", ""); });
      $$("[data-namefix]", sw).forEach(function (b) { b.addEventListener("click", function () { form("name_correction", b.getAttribute("data-namefix")); }); });
      load();
      if (location.hash === "#help") setTimeout(function () { var h = $("#help"); if (h) h.scrollIntoView(); }, 300);
    };
    // Step 8.5: role-wise learning paths with the learner's progress (a passed translation counts for its course)
    var pathsHtml = function (d) {
      if (!PATHS.length) return "";
      var passed = {}; (d.courses || []).forEach(function (c) { if (c.passed) { passed[c.course_id] = 1; var g = COURSES[c.course_id] && COURSES[c.course_id].group; if (g) passed[g] = 1; } });
      return '<h2 class="sd-h">Learning paths</h2><div class="sd-paths">' + PATHS.map(function (p) {
        var cs = p.steps.filter(function (s) { return s.course; }), n = cs.filter(function (s) { return passed[s.course]; }).length;
        return '<div class="sd-path"><b>' + esc(p.title) + '</b><small>' + esc(p.audience) + (cs.length ? ' · ' + n + ' of ' + cs.length + ' courses done' : '') + '</small><ol>' + p.steps.map(function (s) {
          var ok = s.course && passed[s.course], href = s.course ? "learn.html?course=" + encodeURIComponent(s.course) : (s.link || "");
          return '<li class="' + (ok ? "done" : "") + '">' + (ok ? '<span aria-hidden="true">✓ </span>' : "") + (href ? '<a href="' + esc(href) + '">' + esc(s.label) + '</a>' : esc(s.label)) + (s.note ? ' <small>– ' + esc(s.note) + '</small>' : "") + (ok ? '<span class="sr-only"> (done)</span>' : "") + "</li>";
        }).join("") + "</ol></div>";
      }).join("") + "</div>";
    };
    var dash = function (d) {
      var mine = {}; (d.courses || []).forEach(function (c) { mine[c.course_id] = 1; });
      var courseCards = (d.courses || []).map(function (c) {
        var meta = COURSES[c.course_id], p = c.passed ? 100 : (c.progress || 0);
        var status = c.passed ? '<span class="sc-pill ok">✓ Passed' + (c.best_score != null ? " · " + c.best_score + "%" : "") + '</span>' : (c.lessons_done ? '<span class="sc-pill">In progress</span>' : '<span class="sc-pill">Not started</span>');
        var act = c.certificate_id ? '<a class="btn sm gold" href="certificate.html?id=' + encodeURIComponent(c.certificate_id) + '"><i class=wi-cap aria-hidden=true></i> Certificate</a>' : "";
        if (meta) act += ' <button class="btn sm ' + (c.passed ? "ghost" : "") + '" data-resume="' + esc(c.course_id) + '">' + (c.passed ? "Review lessons" : (c.lessons_done ? "Continue →" : "Start →")) + '</button>';
        return '<div class="sc-course"><div class="sc-top"><span class="lms-ico">' + (meta ? meta.icon : "<i class=wi-book aria-hidden=true></i>") + '</span><div><b>' + esc(c.title) + '</b><small>' + (c.free ? "Free course" : "Certified course") + (c.started_at ? " · started " + fmt(c.started_at) : "") + '</small></div>' + status + '</div>' +
          '<div class="lms-bar"><i style="width:' + p + '%"></i></div><div class="sc-foot"><small>' + (c.lessons_done || 0) + ' of ' + (c.lessons_total || (meta ? meta.lessons.length : 0)) + ' lessons · ' + (c.attempts || 0) + ' assessment attempt' + (c.attempts === 1 ? "" : "s") + '</small><div>' + act + '</div></div></div>';
      }).join("");
      var more = Object.keys(COURSES).filter(function (k) { return !mine[k] && COURSES[k].free !== false; }).map(function (k) { return '<a class="sc-more" href="learn.html?course=' + k + '"><span>' + COURSES[k].icon + '</span><b>' + esc(COURSES[k].title) + '</b><small>Free · start now →</small></a>'; }).join("");
      var certs = (d.certificates || []).map(function (c) { return '<tr><td><b>' + esc(c.course_title) + '</b><br><small>' + esc(c.id) + '</small></td><td>' + fmt(c.completed_on) + '</td><td>' + (c.score != null ? c.score + "%" : "—") + '</td><td>' + (c.status === "valid" ? '<a href="certificate.html?id=' + encodeURIComponent(c.id) + '">View / download</a><br><button type="button" class="linkbtn" data-namefix="' + esc(c.id) + '">Name wrong on it?</button>' : "Revoked") + '</td></tr>'; }).join("");
      var cps = (d.coupons || []).map(function (c) { return '<div class="gift-box' + (c.usable ? "" : " off") + '"><div class="gift-ico"><i class=wi-gift aria-hidden=true></i></div><div><div class="gift-code">' + esc(c.code) + '</div><p>' + esc(c.percent) + '% off WE certified PoSH courses' + (c.expires_at ? " · valid till " + fmt(c.expires_at) : "") + ' · ' + (c.used ? "already used" : (c.usable ? "ready to use" : "expired")) + '</p>' + (c.usable ? '<button class="btn sm ghost" data-copy="' + esc(c.code) + '">Copy code</button> <a class="btn sm" href="elearning.html#paid">Use on a course →</a>' : "") + '</div></div>'; }).join("");
      sw.innerHTML = '<div class="student-dash"><div class="sd-head"><div><span class="eyebrow">WE STUDENT AREA</span><h1>Hello, ' + esc(d.learner.name.split(" ")[0]) + '</h1><p class="small">' + esc(d.learner.name) + ' · ' + esc(d.learner.email) + ' · <button type="button" class="linkbtn" data-namefix="">Name spelt wrong?</button></p></div><button class="btn ghost sm" id="slOut">Sign out</button></div>' +
        '<h2 class="sd-h">My courses</h2>' + (courseCards || '<p>No courses yet.</p>') + (more ? '<div class="sc-mores">' + more + '</div>' : '') + pathsHtml(d) +
        (cps ? '<h2 class="sd-h">My discount codes</h2>' + cps : '') +
        '<h2 class="sd-h">My certificates</h2>' + (certs ? '<div class="tablewrap"><table class="sd-table"><thead><tr><th>Course</th><th>Awarded</th><th>Score</th><th></th></tr></thead><tbody>' + certs + '</tbody></table></div>' : '<p class="small">Pass a course’s final assessment (95% or more) to get your certificate.</p>') +
        '<h2 class="sd-h" id="help">Help &amp; requests</h2><p class="small">Any problem or question – a course, login, certificate, payment, download, training or anything else? Raise a request here. You get a ticket number by email and can follow our reply on this page.</p>' +
        '<div><button class="btn sm" type="button" id="tkNew">+ Raise a request</button></div><div id="tkForm"></div><div id="tkList"><p class="small">Loading your requests…</p></div></div>';
      helpDesk(d);
      $("#slOut").addEventListener("click", function () { api("logout", { session: sess && sess.session }).catch(function () {}); put(SK, null); loginView(); });
      $$("[data-copy]", sw).forEach(function (b) { b.addEventListener("click", function () { var t = b.getAttribute("data-copy"); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { b.textContent = "Copied ✓"; }, function () { prompt("Copy this code:", t); }); }); });
      $$("[data-resume]", sw).forEach(function (b) { b.addEventListener("click", function () {
        var cid = b.getAttribute("data-resume"); b.disabled = true; b.textContent = "Opening…";
        api("my_courses", { session: sess.session, resume: true }).then(function (d2) { keepCourses(d2); location.href = "learn.html?course=" + encodeURIComponent(cid); })
          .catch(function (err) { if (err.status === 401) { put(SK, null); loginView("Please sign in again."); } else { b.disabled = false; b.textContent = "Continue →"; alert(err.offline ? "Could not reach WE. Please try again." : err.message); } });
      }); });
    };
    if (sess && sess.session) {
      Promise.all([api("my_courses", { session: sess.session }), loadCatalog()]).then(function (a) { dash(a[0]); }).catch(function (err) { if (err.status === 401) { put(SK, null); loginView("Your session has ended. Please sign in again."); } else loginView(err.offline ? "Could not reach WE. Please try again later." : err.message); });
    } else loginView();
  }
})();
