/* WE — online payment with Cashfree (Step 4.1).
   Shown after an order request is saved, only when online payment is switched on
   (config.js → onlinePayment) or while testing with a test link made in the WE portal
   (checkout.html?cftest=<test pass>; the server checks the pass and the test email list).
   The amount is worked out on the WE server; this page never sets the price. */
(function () {
  var C = window.WE_CONFIG || {};
  try {
    var tp = /[?&]cftest=([0-9a-z]{6,12}\.[A-Za-z0-9_-]{32})(?:&|$)/.exec(location.search);
    if (tp) { sessionStorage.setItem("we_cftest", tp[1]); history.replaceState(null, "", location.pathname + location.search.replace(/([?&])cftest=[^&]*&?/, "$1").replace(/[?&]$/, "") + location.hash); }
  } catch (e) {}
  function testPass() { try { return sessionStorage.getItem("we_cftest") || ""; } catch (e) { return ""; } }
  function testing() { return /^[0-9a-z]{6,12}\.[A-Za-z0-9_-]{32}$/.test(testPass()); }
  function enabled() { return (C.onlinePayment && C.onlinePayment !== "off") || testing(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 }); }

  // Same rules as the server: every item has a fixed price (no "From", no quote). With a coupon the server works out the final amount.
  function estimate(lines, coupon) {
    var cat = {}; (window.WE_CATALOG || []).forEach(function (p) { cat[p.id] = p; });
    var total = 0;
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i], p = cat[l.id]; if (!p || p.from || p.price == null) return null;
      var q = window.WE_PLAN_PRICE ? window.WE_PLAN_PRICE(p, l.plan, l.qty) : { price: p.price };
      if (q.price == null) return null;
      total += q.price * l.qty;
    }
    return total >= 1 ? total : null;
  }

  function loadSdk() {
    return new Promise(function (ok, bad) {
      if (window.Cashfree) return ok(window.Cashfree);
      var s = document.createElement("script"); s.src = "https://sdk.cashfree.com/js/v3/cashfree.js";
      s.onload = function () { window.Cashfree ? ok(window.Cashfree) : bad(new Error("sdk")); };
      s.onerror = function () { bad(new Error("sdk")); };
      document.head.appendChild(s);
    });
  }

  window.WE_AFTER_ORDER = function (box, reference, lines, coupon) {
    if (!enabled() || !C.enquiryUrl || !lines || !lines.length) return;
    var est = estimate(lines, coupon); if (est == null) return; // WE sends an invoice instead
    var label = coupon ? "Pay online (coupon applied) →" : "Pay " + money(est) + " online →";
    var wrap = document.createElement("div");
    wrap.className = "pay-online"; wrap.style.cssText = "margin-top:18px;padding-top:16px;border-top:1px solid #dfe9f2;text-align:center";
    wrap.innerHTML = (testing() ? '<p class="pill" style="display:inline-block;margin-bottom:8px">TEST MODE · no real money</p>' : "") +
      '<h3 style="margin:0 0 6px">Pay online now</h3><p class="small" style="margin:0 0 12px">Pay ' + (coupon ? "the amount after your coupon" : esc(money(est))) + ' securely by UPI, card or netbanking. Or wait for WE\'s invoice.</p>' +
      '<button type="button" class="btn" data-pay-now>' + esc(label) + '</button><p class="small" data-pay-msg style="margin-top:8px"></p>' +
      '<p class="small" style="margin-top:6px">By paying you agree to our <a href="terms.html">Terms</a> and <a href="refund-policy.html">Refund &amp; cancellation policy</a>.</p>';
    box.appendChild(wrap);
    var btn = wrap.querySelector("[data-pay-now]"), msg = wrap.querySelector("[data-pay-msg]");
    var buyNow = window.WE_BUY_NOW === true; window.WE_BUY_NOW = false;
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = "Opening secure payment…"; msg.textContent = "";
      fetch(C.enquiryUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" },
        body: JSON.stringify(testing() ? { pay: "create", reference: reference, test_pass: testPass() } : { pay: "create", reference: reference }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "Payment could not start."); return j; }); })
        .then(function (o) {
          return loadSdk().then(function (CF) {
            var cf = CF({ mode: o.env === "production" ? "production" : "sandbox" });
            return cf.checkout({ paymentSessionId: o.payment_session_id, redirectTarget: "_self" });
          });
        })
        .catch(function (e) {
          btn.disabled = false; btn.textContent = label;
          msg.textContent = (e && e.message && e.message !== "sdk" ? e.message : "Online payment could not open.") + " You can also pay by QR on the Pay online page.";
        });
    });
    if (buyNow) setTimeout(function () { btn.click(); }, 300); // "Buy now": go straight to the secure payment page
  };

  // ---------- "Buy now" next to "Send order request" (checkout page) ----------
  function cartLines() {
    try {
      var a = window.WE_ALIASES || {}, c = JSON.parse(localStorage.getItem("we_cart") || "[]");
      return Array.isArray(c) ? c.map(function (l) { return { id: a[l.id] || l.id, qty: l.qty || 1, plan: l.plan || "" }; }) : [];
    } catch (e) { return []; }
  }
  function setupBuyNow() {
    var form = document.querySelector("form[data-needs-cart]"); if (!form || !enabled() || !C.enquiryUrl) return;
    var send = form.querySelector('[type="submit"]'); if (!send) return;
    var sendText = send.textContent;
    var wrap = document.createElement("div"); wrap.className = "buy-now"; wrap.hidden = true; wrap.style.cssText = "margin-bottom:10px";
    wrap.innerHTML = '<button type="button" class="btn block" data-buy-now></button><p class="small center" style="margin:6px 0 0">Pay securely by card, UPI or netbanking on Cashfree\'s payment page. Your card details are never entered or stored on this website.</p>';
    send.parentNode.insertBefore(wrap, send);
    var bn = wrap.querySelector("[data-buy-now]");
    var notes = Array.prototype.filter.call(form.querySelectorAll("p.small"), function (p) { return /No payment is taken on this page|By sending an order request you agree/.test(p.textContent); });
    notes.forEach(function (p) { p._orig = p.innerHTML; });
    function noteMode(buy) {
      notes.forEach(function (p) {
        if (!buy) { p.innerHTML = p._orig; return; }
        if (/No payment is taken/.test(p._orig)) p.textContent = "Send order request: nothing is charged now – WE sends an invoice.";
        else p.innerHTML = p._orig.replace("By sending an order request you agree", "By buying or sending an order request you agree");
      });
    }
    function refresh() {
      var lines = cartLines(), coupon = (window.WE_COUPON && window.WE_COUPON.result && window.WE_COUPON.code) || "";
      var est = lines.length ? estimate(lines, coupon) : null;
      var show = est != null && form.style.display !== "none";
      wrap.hidden = !show;
      if (show) {
        bn.textContent = coupon ? "Buy now – pay online →" : "Buy now – pay " + money(est) + " →";
        send.classList.add("ghost"); send.textContent = "Send order request (pay later) →"; noteMode(true);
      } else { send.classList.remove("ghost"); send.textContent = sendText; noteMode(false); }
    }
    bn.addEventListener("click", function () {
      window.WE_BUY_NOW = true;
      if (form.requestSubmit) form.requestSubmit(); else send.click();
      setTimeout(function () { if (form.style.display !== "none") window.WE_BUY_NOW = false; }, 1500); // form not sent (missing fields)
    });
    refresh();
    ["click", "input", "change", "storage"].forEach(function (ev) { (ev === "storage" ? window : document).addEventListener(ev, function () { setTimeout(refresh, 60); }); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupBuyNow); else setupBuyNow();
})();
