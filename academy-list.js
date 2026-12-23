/* WE Academy (Step 8.4: paid courses too, with price): adds courses published in the course builder (portal → Academy courses) to the e-learning page.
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
      (j.courses || []).filter(function (c) { return !have[c.id] && /^[a-z0-9][a-z0-9-]{1,38}$/.test(c.id); }).forEach(function (c) {
        var meta = [c.audience, c.duration, c.lessons ? c.lessons + " lessons" : "", c.questions ? c.questions + "-question assessment" : ""].filter(Boolean).map(esc).join(" · ");
        var a = document.createElement("a");
        a.className = "course"; a.href = "learn.html?course=" + encodeURIComponent(c.id); a.style.cssText = "text-decoration:none;color:inherit";
        a.innerHTML = '<div class="cover academy-cover"><span class="academy-ico" aria-hidden="true">📘</span>' + (c.free === false ? '<span class="tag paid-tag">WE CERTIFIED' + (c.price ? ' · ₹' + Number(c.price).toLocaleString("en-IN") : '') + '</span>' : '<span class="tag free-tag">FREE · CERTIFICATE</span>') + '</div><div class="in"><div class="meta">' + meta + '</div><h3>' + esc(c.title) + '</h3><p>' + esc(String(c.intro || "").slice(0, 220)) + '</p><b class="link">' + (c.free === false ? 'View course →' : 'Enrol free →') + '</b></div>';
        grid.appendChild(a);
      });
    }).catch(function () {});
})();
