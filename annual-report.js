/* WE – State-wise annual report page: state grid, state panel, countdown and the free Rule 14 report generator.
   Nothing typed into the generator is sent anywhere – the report is built in the browser. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var STATES = window.WE_STATES || [];
  var YEAR = 2026;

  /* ---------- countdown to 31 Dec 2026, 23:59:59 IST ---------- */
  var cd = $("#arCountdown");
  if (cd) {
    var end = Date.UTC(YEAR, 11, 31, 18, 29, 59);
    var tick = function () {
      var ms = Math.max(0, end - Date.now()), s = Math.floor(ms / 1000);
      var parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
      cd.querySelectorAll("b").forEach(function (b, i) { b.textContent = String(parts[i]).padStart(2, "0"); });
      if (ms <= 0) cd.setAttribute("data-done", "1");
    };
    tick(); setInterval(tick, 1000);
  }

  /* ---------- State picker → State card → generator ---------- */
  var sel = $("#g_state");
  if (sel) sel.innerHTML = '<option value="">Select…</option>' + STATES.map(function (s) { return "<option>" + esc(s.n) + "</option>"; }).join("");
  var pick = $("#stSelect"), panel = $("#stPanel");
  if (pick) {
    pick.insertAdjacentHTML("beforeend", STATES.map(function (s, i) { return '<option value="' + i + '">' + esc(s.n) + (s.status === "notice" ? " – official notice found" : "") + "</option>"; }).join(""));
    pick.addEventListener("change", function () { if (pick.value === "") { panel.hidden = true; return; } showState(+pick.value); });
  }
  /* ---------- tabs ---------- */
  var TABS = ["state", "generator", "guide", "downloads", "faq"];
  function showTab(name, scroll) {
    if (TABS.indexOf(name) < 0) name = "state";
    TABS.forEach(function (t) {
      var b = $("#t-" + t), pn = $("#tab-" + t); if (!b || !pn) return;
      var on = t === name; b.setAttribute("aria-selected", on ? "true" : "false"); b.tabIndex = on ? 0 : -1; pn.hidden = !on;
    });
    if (scroll) { var hub = $("#hub"); if (hub) hub.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if (history.replaceState) history.replaceState(null, "", "#tab-" + name);
  }
  document.querySelectorAll("[data-tab]").forEach(function (b) {
    b.addEventListener("click", function () { showTab(b.getAttribute("data-tab"), false); });
    b.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var i = TABS.indexOf(b.getAttribute("data-tab")) + (e.key === "ArrowRight" ? 1 : -1); i = (i + TABS.length) % TABS.length;
      showTab(TABS[i], false); $("#t-" + TABS[i]).focus();
    });
  });
  document.querySelectorAll("[data-tab-go]").forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); showTab(a.getAttribute("data-tab-go"), true); }); });
  var hm = (location.hash || "").match(/^#(?:tab-)?(state|generator|guide|downloads|faq|states|buy)$/);
  if (hm) showTab({ states: "state", buy: "downloads" }[hm[1]] || hm[1], true);

  /* States with an official notice – quick chips */
  var chips = $("#stChips");
  if (chips) chips.innerHTML = '<span class="small">Official notices found:</span>' + STATES.map(function (s, i) { return s.status === "notice" ? '<button type="button" class="st-chip" data-pick="' + i + '">' + esc(s.n) + "</button>" : ""; }).join("");
  if (chips) chips.addEventListener("click", function (e) { var b = e.target.closest("[data-pick]"); if (!b) return; pick.value = b.getAttribute("data-pick"); showState(+pick.value); });

  function openGenerator(name) {
    showTab("generator", true);
    if (sel && name) sel.value = name;
    var gs = $("#genState"); if (gs) gs.textContent = name ? " – " + name : "";
    setTimeout(function () { var f = $("#g_org"); if (f) f.focus({ preventScroll: true }); }, 500);
    if (window.WE_TRACK) window.WE_TRACK("annual-generator-open");
  }
  function showState(i) {
    var s = STATES[i]; if (!s || !panel) return;
    var notes = (s.notes || []).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    var src = (s.src || []).map(function (x) { return '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + ' <i class=wi-ext aria-hidden=true></i></a></li>'; }).join("");
    panel.innerHTML = '<div class="st-card-head"><span class="st-ico"><i class=wi-pin aria-hidden=true></i></span><div><span class="eyebrow">' + (s.ut ? "Union Territory" : "State") + ' · annual report ' + YEAR + '</span><h3>' + esc(s.n) + '</h3></div>' +
      '<span class="pill' + (s.status === "notice" ? " gold" : "") + '">' + (s.status === "notice" ? "Official notice found" : "Rule 14 format applies") + '</span></div>' +
      '<div class="st-cols"><div><h4>Who receives the report</h4><p>The District Officer notified by the ' + (s.ut ? "UT Administration" : "State Government") + ' under Section 5 – a District Magistrate, Additional District Magistrate, Collector or Deputy Collector – for each district where you have a workplace.</p>' +
      (notes ? '<h4>What we found (checked 16 Dec 2026)</h4><ul class="st-list">' + notes + "</ul>" : '<h4>Format</h4><p>We did not find a separate State or District format for ' + esc(s.n) + '. Use the Rule 14 format – it covers everything the Rules ask for.</p>') +
      (src ? '<h4>Sources</h4><ul class="st-src">' + src + "</ul>" : "") + '</div>' +
      '<div><h4>How to submit</h4><ol class="st-steps"><li>Prepare the report for 1 Jan – 31 Dec ' + YEAR + '.</li><li>Get it approved and signed by the Internal Committee.</li><li>Submit it to the employer and to your District Officer – ask the office whether it takes post, email or an online portal.</li><li>Keep the acknowledgement; update SHe-Box where asked.</li></ol></div></div>' +
      '<div class="st-actions"><button type="button" class="btn" id="stGen">Generate ' + esc(s.n) + ' annual report →</button><button type="button" class="btn ghost" id="stBuy">Word format for ' + esc(s.n) + ' – ₹199</button><a class="btn ghost" href="downloads/WE-PoSH-Annual-Report-Checklist-2026.docx" download data-free-dl="annual-checklist">Free checklist</a></div>';
    panel.hidden = false;
    panel.classList.remove("pop-in"); void panel.offsetWidth; panel.classList.add("pop-in");
    $("#stGen", panel).onclick = function () { openGenerator(s.n); };
    $("#stBuy", panel).onclick = function () {
      var C = window.WE_CART; if (!C) { location.href = "store.html?q=annual%20report"; return; }
      if (C.has("annual-format")) { var c = C.read(), l = c.find(function (x) { return x.id === "annual-format"; }); if (l) { l.plan = s.n; C.write(c); } }
      else C.add("annual-format", s.n, "", "");
      if (window.WE_TRACK) window.WE_TRACK("add-annual-format-" + s.n);
      location.href = "checkout.html";
    };
    if (window.WE_TRACK) window.WE_TRACK("annual-state-" + s.n);
  }

  /* ---------- generator: repeatable rows ---------- */
  var ROWS = {
    ic: { cols: [["role", "select:Presiding Officer|Member|External Member"], ["name", "Name"], ["desig", "Designation / organisation"], ["gender", "select:Gender|Woman|Man|Other"]], start: 4, init: ["Presiding Officer", "Member", "Member", "External Member"] },
    ws: { cols: [["date", "date"], ["topic", "Programme / topic"], ["aud", "Audience"], ["n", "Participants"], ["by", "Conducted by"]], start: 1 },
    act: { cols: [["ref", "Case ref. (e.g. IC/2026/01)"], ["rec", "IC recommendation"], ["act", "Action by employer / District Officer"], ["date", "date"]], start: 0 },
  };
  function rowHTML(kind, val) {
    return '<div class="g-row g-' + kind + '">' + ROWS[kind].cols.map(function (c) {
      var lab = c[1];
      if (lab.indexOf("select:") === 0) { var o = lab.slice(7).split("|"); return '<select data-k="' + c[0] + '" aria-label="' + esc(c[0]) + '">' + o.map(function (x, i) { return "<option" + (i === 0 && c[0] === "gender" ? ' value=""' : "") + (val === x ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select>"; }
      if (lab === "date") return '<input type="date" data-k="' + c[0] + '" aria-label="Date">';
      return '<input data-k="' + c[0] + '" placeholder="' + esc(lab) + '" aria-label="' + esc(lab) + '" maxlength="120">';
    }).join("") + '<button type="button" class="g-x" aria-label="Remove row">×</button></div>';
  }
  document.querySelectorAll("[data-rows]").forEach(function (box) {
    var kind = box.getAttribute("data-rows"), R = ROWS[kind], list = $(".g-list", box);
    for (var i = 0; i < R.start; i++) list.insertAdjacentHTML("beforeend", rowHTML(kind, R.init && R.init[i]));
    $(".g-add", box).onclick = function () { list.insertAdjacentHTML("beforeend", rowHTML(kind)); };
    list.addEventListener("click", function (e) { var x = e.target.closest(".g-x"); if (x) x.parentNode.remove(); });
  });

  /* ---------- build the report ---------- */
  var form = $("#genForm");
  if (!form) return;
  var v = function (id) { var el = document.getElementById(id); return el ? String(el.value || "").trim() : ""; };
  var num = function (id) { var n = parseInt(v(id), 10); return isNaN(n) || n < 0 ? 0 : n; };
  var rows = function (kind) {
    return Array.prototype.map.call(document.querySelectorAll(".g-" + kind), function (r) {
      var o = {}; r.querySelectorAll("[data-k]").forEach(function (el) { o[el.getAttribute("data-k")] = String(el.value || "").trim(); }); return o;
    }).filter(function (o) { return Object.keys(o).some(function (k) { return o[k] && !/^(Presiding Officer|Member|External Member)$/.test(o[k]); }); });
  };
  var fmtD = function (d) { if (!d) return ""; var p = d.split("-"); return p.length === 3 ? p[2] + "-" + p[1] + "-" + p[0] : d; };

  function live() {
    var start = num("g_pend0"), rec = num("g_rec"), disp = num("g_conc") + num("g_proved") + num("g_notproved") + num("g_withdrawn");
    var endv = start + rec - disp, out = $("#g_sum");
    if (out) out.innerHTML = "Disposed of: <b>" + disp + "</b> · Pending at end of year: <b>" + (endv < 0 ? "check figures" : endv) + "</b>";
  }
  form.addEventListener("input", live); live();

  function build() {
    var ic = rows("ic"), ws = rows("ws"), act = rows("act");
    var start = num("g_pend0"), rec = num("g_rec"), she = num("g_shebox"), conc = num("g_conc"), pr = num("g_proved"), np = num("g_notproved"), wd = num("g_withdrawn");
    var disp = conc + pr + np + wd, endv = start + rec - disp, p90 = num("g_p90");
    var nil = rec === 0 && start === 0;
    var T = function (rowsArr) { return '<table>' + rowsArr.map(function (r, i) { return "<tr>" + r.map(function (c) { return (i === 0 ? "<th>" : "<td>") + esc(c) + (i === 0 ? "</th>" : "</td>"); }).join("") + "</tr>"; }).join("") + "</table>"; };
    var org = v("g_org") || "________________", dist = v("g_dist") || "________________", st = v("g_state") || "________________";
    var h = '<div class="rep">' +
      '<p class="muted">[On the letterhead of the organisation]</p>' +
      "<p>To,<br>The District Officer<br>under the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013<br><b>District: " + esc(dist) + ", " + esc(st) + "</b></p>" +
      "<p><b>Subject:</b> Annual Report of the Internal Committee for the calendar year " + esc(v("g_year") || YEAR) + " under Section 21 read with Rule 14</p>" +
      "<p>Respected Sir / Madam,</p><p>The Internal Committee of <b>" + esc(org) + "</b>" + (v("g_addr") ? ", " + esc(v("g_addr")) : "") + ", submits its annual report for the period 1 January – 31 December " + esc(v("g_year") || YEAR) + ". A copy has also been given to the employer.</p>" +
      '<h2>Annual Report of the Internal Committee – ' + esc(v("g_year") || YEAR) + "</h2>" +
      "<h3>A. Establishment details</h3>" + T([["Particulars", "Details"], ["Organisation", org], ["Workplace address(es)", v("g_addr")], ["District / State", dist + " / " + st], ["Nature of business", v("g_biz")], ["Reporting period", "1 January – 31 December " + (v("g_year") || YEAR)], ["Employees (men / women / others)", num("g_men") + " / " + num("g_women") + " / " + num("g_other")], ["IC constituted on", fmtD(v("g_icdate"))], ["IC registered on SHe-Box", v("g_shebox_reg")], ["SHe-Box / nodal contact", v("g_nodal")]]) +
      "<h3>B. Internal Committee</h3>" + T([["Role", "Name", "Designation / organisation", "Gender"]].concat(ic.map(function (r) { return [r.role, r.name, r.desig, r.gender]; }))) +
      "<h3>C. Complaints (Rule 14 (a), (b), (c))</h3>" + T([["Particulars", "Number"], ["Pending at the start of the year", start], ["(a) Received during the year", rec], ["    of which through SHe-Box", she], ["(b) Disposed of during the year", disp], ["    settled through conciliation", conc], ["    inquiry – allegation proved", pr], ["    inquiry – allegation not proved", np], ["    withdrawn / closed", wd], ["Pending at the end of the year", endv < 0 ? "check figures" : endv], ["(c) Pending for more than 90 days", p90]]) +
      (p90 && v("g_p90why") ? "<p><b>Reasons for cases pending more than 90 days:</b> " + esc(v("g_p90why")) + "</p>" : "") +
      "<h3>D. Workshops and awareness programmes (Rule 14 (d))</h3>" + (ws.length ? T([["Date", "Programme / topic", "Audience", "Participants", "Conducted by"]].concat(ws.map(function (r) { return [fmtD(r.date), r.topic, r.aud, r.n, r.by]; }))) : "<p>Number of programmes: 0</p>") +
      "<h3>E. Nature of action taken (Rule 14 (e))</h3>" + (act.length ? T([["Case ref.", "IC recommendation", "Action taken", "Date"]].concat(act.map(function (r) { return [r.ref, r.rec, r.act, fmtD(r.date)]; }))) : "<p>No action was required during the year.</p>") +
      "<h3>F. Other information</h3>" + T([["Particulars", "Details"], ["Policy reviewed / circulated on", fmtD(v("g_policy"))], ["IC details and penal consequences displayed", v("g_display")], ["Interim reliefs granted (Section 12)", num("g_interim")], ["Appeals filed (Section 18)", num("g_appeals")]]) +
      (nil ? "<p><b>Nil report:</b> No complaint of sexual harassment was received during the year and none was pending at the start or end of the year.</p>" : "") +
      "<p><b>Declaration:</b> This report has been approved by the Internal Committee. It contains no details that identify the complainant, respondent or witnesses.</p>" +
      '<table class="sig"><tr><td>Signature<br><br>' + esc(v("g_po") || "Presiding Officer") + "<br>Presiding Officer</td><td>Signature<br><br>Member</td><td>Signature<br><br>External Member</td></tr></table>" +
      '<p>Date: ____________ &nbsp; Place: ____________</p><p class="muted">Prepared with the free generator of WE – Women Empowerment at Workplace (store.poshwithwe.com). General information, not legal advice; check your District Officer\'s latest format.</p></div>';
    return h;
  }
  var CSS = "body{font:11pt Arial,sans-serif;color:#222;margin:24px}h2{color:#6b1d63;font-size:16pt;margin:22px 0 6px}h3{color:#6b1d63;font-size:12pt;margin:16px 0 6px}table{border-collapse:collapse;width:100%;margin:4px 0 10px}th,td{border:1px solid #bbb;padding:5px 7px;text-align:left;vertical-align:top;font-size:10pt}th{background:#fbe6f1}.sig td{height:70px;width:33%}.muted{color:#777;font-size:9pt}";

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var miss = ["g_org", "g_state", "g_dist"].filter(function (id) { var el = document.getElementById(id); var bad = !v(id); el.closest(".f").classList.toggle("invalid", bad); return bad; });
    var msg = $("#g_msg");
    if (miss.length) { msg.className = "lms-msg bad"; msg.textContent = "Please fill the organisation name, State / UT and District."; document.getElementById(miss[0]).focus(); return; }
    var start = num("g_pend0") + num("g_rec"), disp = num("g_conc") + num("g_proved") + num("g_notproved") + num("g_withdrawn");
    if (disp > start) { msg.className = "lms-msg bad"; msg.textContent = "Complaints disposed of are more than complaints pending + received. Please check the figures."; return; }
    msg.className = "lms-msg"; msg.textContent = "";
    var html = build();
    var out = $("#genOut");
    out.hidden = false;
    $("#genPreview").innerHTML = html;
    out.scrollIntoView({ behavior: "smooth", block: "start" });
    if (window.WE_TRACK) window.WE_TRACK("annual-report-generated");
  });
  var docHTML = function () { return "<!DOCTYPE html><html><head><meta charset='utf-8'><title>PoSH Annual Report " + YEAR + "</title><style>" + CSS + "</style></head><body>" + $("#genPreview").innerHTML + "</body></html>"; };
  $("#genPrint").onclick = function () {
    var w = window.open("", "_blank"); if (!w) { alert("Please allow pop-ups to print."); return; }
    w.document.write(docHTML()); w.document.close(); w.focus(); setTimeout(function () { w.print(); }, 300);
  };
  $("#genWord").onclick = function () {
    var blob = new Blob(["\ufeff" + docHTML()], { type: "application/msword" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "PoSH-Annual-Report-" + YEAR + "-" + (v("g_org") || "organisation").replace(/[^A-Za-z0-9]+/g, "-").slice(0, 40) + ".doc";
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  };
})();
