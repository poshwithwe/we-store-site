/* WE Academy (Step 8.4: paid courses with price; Step 8.5: learning paths + languages): adds courses published in the course builder (portal → Academy courses) to the e-learning page.
   The two built-in course cards stay in the HTML (for search engines and if the server cannot be reached). */
(function () {
  "use strict";
  var C = window.WE_CONFIG || {}, grid = document.getElementById("academyGrid");
  if (!grid || !C.learningUrl) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var have = {}; [].forEach.call(grid.querySelectorAll("a.course[href*='course=']"), function (a) { var m = a.getAttribute("href").match(/course=([a-z0-9-]+)/); if (m) have[m[1]] = 1; });
  fetch(C.learningUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" }, body: JSON.stringify({ action: "catalog" }) })
    .then(function (r) { return r.ok ? r.json() : { courses: [] }; })
    .then(function (j) {
      var all = j.courses || [];
      var LANG_NAME = { en: "English", hi: "हिन्दी", pa: "ਪੰਜਾਬੀ", mr: "मराठी", gu: "ગુજરાતી", bn: "বাংলা", ta: "தமிழ்", te: "తెలుగు" };
      var isTr = function (c) { return c.group && c.group !== c.id; };   // Step 8.5: translations open from their course page (language links)
      all.filter(function (c) { return !have[c.id] && !isTr(c) && /^[a-z0-9][a-z0-9-]{1,38}$/.test(c.id); }).forEach(function (c) {
        var meta = [c.audience, c.duration, c.lessons ? c.lessons + " lessons" : "", c.questions ? c.questions + "-question assessment" : ""].filter(Boolean).map(esc).join(" · ");
        var a = document.createElement("a");
        a.className = "course"; a.href = "learn.html?course=" + encodeURIComponent(c.id); a.style.cssText = "text-decoration:none;color:inherit";
        a.innerHTML = '<div class="cover academy-cover"><span class="academy-ico" aria-hidden="true">📘</span>' + (c.free === false ? '<span class="tag paid-tag">WE CERTIFIED' + (c.price ? ' · ₹' + Number(c.price).toLocaleString("en-IN") : '') + '</span>' : '<span class="tag free-tag">FREE · CERTIFICATE</span>') + '</div><div class="in"><div class="meta">' + meta + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(String(c.intro || "").slice(0, 220)) + '</p><b class="link">' + (c.free === false ? 'View course →' : 'Enrol free →') + '</b></div>';
        grid.appendChild(a);
      });
      // languages on each course card (no nested links: the course page has the language switcher)
      [].forEach.call(grid.querySelectorAll("a.course[href*='course=']"), function (a) {
        var m = a.getAttribute("href").match(/course=([a-z0-9-]+)/); if (!m) return;
        var tr = all.filter(function (c) { return isTr(c) && c.group === m[1]; }); if (!tr.length) return;
        var p = document.createElement("div"); p.className = "ac-langs";
        p.innerHTML = "Also in: " + tr.map(function (c) { return '<span lang="' + esc(c.lang) + '">' + esc(LANG_NAME[c.lang] || c.lang) + "</span>"; }).join(" · ");
        var inn = a.querySelector(".in"); if (inn) inn.insertBefore(p, inn.querySelector(".link"));
      });
      // Step 8.5: role-wise learning paths
      if ((j.paths || []).length && !document.getElementById("academyPaths")) {
        var box = document.createElement("div"); box.id = "academyPaths";
        box.innerHTML = '<div class="head left" style="margin-top:36px"><span class="eyebrow">Learning paths</span><h2>Choose your path</h2><div class="gold-rule"></div></div><div class="ac-paths">' + j.paths.map(function (p) {
          return '<div class="ac-path"><h3>' + esc(p.title) + '</h3><small>' + esc(p.audience) + '</small>' + (p.intro ? '<p>' + esc(p.intro) + '</p>' : '') + '<ol>' + (p.steps || []).map(function (s) {
            var href = s.course ? "learn.html?course=" + encodeURIComponent(s.course) : (s.link || "");
            return "<li>" + (href ? '<a href="' + esc(href) + '">' + esc(s.label) + "</a>" : esc(s.label)) + (s.note ? " <small>– " + esc(s.note) + "</small>" : "") + "</li>";
          }).join("") + "</ol></div>";
        }).join("") + "</div>";
        grid.insertAdjacentElement("afterend", box);
      }
    }).catch(function () {});
})();
