/* Public Support page – raise a ticket (any problem). Posts to the learning function (action ticket_public). 23 Dec 2026 */
(function () {
  var f = document.getElementById("tkPublic"); if (!f) return;
  var C = window.WE_CONFIG || {}, $ = function (s) { return f.querySelector(s); };
  var msg = $("#spMsg"), cat = $("#spCat"), nameBox = $("#spNameBox");
  var sync = function () { nameBox.hidden = cat.value !== "name_correction"; };
  cat.addEventListener("change", sync); sync();
  var q = new URLSearchParams(location.search); if (q.get("type") && cat.querySelector('option[value="' + q.get("type").replace(/[^a-z_]/g, "") + '"]')) { cat.value = q.get("type"); sync(); }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = function (id) { return ($("#" + id).value || "").trim(); };
    var body = { action: "ticket_public", name: v("spName"), email: v("spEmail"), phone: v("spPhone"), category: cat.value, subject: v("spSubject"), reference: v("spRef"), requested_name: v("spReq"), message: v("spText"), consent: $("#spConsent").checked, website_url: v("spHp") };
    var bad = body.name.length < 2 ? "Please enter your name." : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(body.email) ? "Please enter a valid email address." : !body.subject ? "Please write a short subject." : (body.message.length < 5 && !(body.category === "name_correction" && body.requested_name.length >= 2)) ? "Please describe your problem." : !body.consent ? "Please tick the box so we can contact you about this request." : "";
    if (bad) { msg.className = "lms-msg bad"; msg.textContent = bad; msg.hidden = false; return; }
    var btn = $("button[type=submit]"); btn.disabled = true; btn.textContent = "Sending…"; msg.hidden = true;
    if (!C.learningUrl) { btn.disabled = false; btn.textContent = "Send request"; msg.className = "lms-msg bad"; msg.textContent = "Could not reach WE. Please email info@poshwithwe.com."; msg.hidden = false; return; }
    fetch(C.learningUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Something went wrong. Please try again."); return j; }); })
      .then(function (j) {
        f.innerHTML = '<div class="lms-msg ok" role="status"><b>Thank you – your request has been received.</b><br>Ticket number: <b>' + esc(j.ticket && j.ticket.id) + '</b>. We have emailed you a copy and usually reply within 1–2 working days. To add something, just reply to that email.' +
          (j.has_account ? '<br>You can also follow it in your <a href="student.html#help">student area</a>.' : '') + '</div>';
        if (window.WE_TRACK) window.WE_TRACK("support-ticket");
      })
      .catch(function (er) { btn.disabled = false; btn.textContent = "Send request"; msg.className = "lms-msg bad"; msg.textContent = /Failed to fetch|NetworkError/.test(er.message) ? "Could not reach WE. Please try again, or email info@poshwithwe.com." : er.message; msg.hidden = false; });
  });
})();
