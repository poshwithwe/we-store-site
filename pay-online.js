/* WE — online payment with Cashfree (Step 4.1).
   Shown after an order request is saved, only when online payment is switched on
   (config.js → onlinePayment) or while testing (checkout.html?cftest=1).
   The amount is worked out on the WE server; this page never sets the price. */
(function () {
  var C = window.WE_CONFIG || {};
  try { if (/[?&]cftest=1\b/.test(location.search)) sessionStorage.setItem("we_cftest", "1"); } catch (e) {}
  function testing() { try { return sessionStorage.getItem("we_cftest") === "1"; } catch (e) { return false; } }
  function enabled() { return (C.onlinePayment && C.onlinePayment !== "off") || testing(); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 }); }

  // Same rules as the server: every item has a fixed price (no "From", no quote), and no coupon.
  function estimate(lines, coupon) {
    if (coupon) return null;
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
    var items = lines.map(function (l) { return { id: l.id, qty: l.qty, plan: l.plan || "" }; });
    var wrap = document.createElement("div");
    wrap.className = "pay-online"; wrap.style.cssText = "margin-top:18px;padding-top:16px;border-top:1px solid #dfe9f2;text-align:center";
    wrap.innerHTML = (testing() ? '<p class="pill" style="display:inline-block;margin-bottom:8px">TEST MODE · no real money</p>' : "") +
      '<h3 style="margin:0 0 6px">Pay online now</h3><p class="small" style="margin:0 0 12px">Pay ' + esc(money(est)) + ' securely by UPI, card or netbanking. Or wait for WE\'s invoice.</p>' +
      '<button type="button" class="btn" data-pay-now>Pay ' + esc(money(est)) + ' online →</button><p class="small" data-pay-msg style="margin-top:8px"></p>' +
      '<p class="small" style="margin-top:6px">By paying you agree to our <a href="terms.html">Terms</a> and <a href="refund-policy.html">Refund &amp; cancellation policy</a>.</p>';
    box.appendChild(wrap);
    var btn = wrap.querySelector("[data-pay-now]"), msg = wrap.querySelector("[data-pay-msg]");
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = "Opening secure payment…"; msg.textContent = "";
      fetch(C.enquiryUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" },
        body: JSON.stringify({ pay: "create", reference: reference, items: items, coupon: coupon || "" }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "Payment could not start."); return j; }); })
        .then(function (o) {
          return loadSdk().then(function (CF) {
            var cf = CF({ mode: o.env === "production" ? "production" : "sandbox" });
            return cf.checkout({ paymentSessionId: o.payment_session_id, redirectTarget: "_self" });
          });
        })
        .catch(function (e) {
          btn.disabled = false; btn.textContent = "Pay " + money(est) + " online →";
          msg.textContent = (e && e.message && e.message !== "sdk" ? e.message : "Online payment could not open.") + " You can also pay by QR on the Pay online page.";
        });
    });
  };
})();
