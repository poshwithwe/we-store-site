/* WE site script: menu, cart, shop, checkout, requirement board, forms, pop-up. */
(function () {
  "use strict";
  var C = window.WE_CONFIG || {};
  var CUR = C.currency || "₹";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var money = function (n) { return CUR + Number(n).toLocaleString("en-IN"); };

  /* ---------- lead tracking: where did this visitor come from? ----------
     Saved in this browser only (90 days). Sent with forms so WE sees
     Lead source, Landing page and Campaign in the portal admin. */
  var WE_LEAD = (function () {
    var KEY = "we_track_v1", DAY = 864e5;
    function host(u) { try { return u ? new URL(u).hostname.replace(/^www\./, "").toLowerCase() : ""; } catch (e) { return ""; } }
    function classify(q, ref, selfHost) {
      var rh = host(ref); if (rh === selfHost) rh = "";
      var us = (q.get("utm_source") || "").toLowerCase(), um = (q.get("utm_medium") || "").toLowerCase();
      var cmp = (q.get("utm_campaign") || "").slice(0, 150);
      var r = { source: "", detail: "", campaign: cmp };
      if (q.get("gclid") || q.get("gbraid") || q.get("wbraid") || (/google|adwords/.test(us) && /cpc|ppc|paid|ads/.test(um))) {
        r.source = "Google Ads"; r.detail = "google" + (um ? " / " + um : "");
        if (!cmp) r.campaign = "(Google Ads, campaign name not tagged)";
      } else if (q.get("fbclid") || /^(facebook|fb|instagram|ig|linkedin|whatsapp|youtube|twitter|x|threads|meta)$/.test(us) || /social/.test(um)) {
        r.source = "Social media"; r.detail = us || rh || "facebook";
      } else if (/email|newsletter|mailer/.test(um + " " + us)) {
        r.source = "Email"; r.detail = us;
      } else if (us) {
        r.source = "Other"; r.detail = us + (um ? " / " + um : "");
      } else if (rh) {
        r.detail = rh;
        if (/(^|\.)(google|bing|yahoo|duckduckgo|yandex|ecosia|baidu)\./.test(rh)) r.source = "Organic search";
        else if (/(facebook|instagram|linkedin|lnkd\.in|t\.co$|twitter|x\.com|whatsapp|wa\.me|youtube|youtu\.be|pinterest|threads)/.test(rh)) r.source = "Social media";
        else if (/(^|\.)poshwithwe\.com$/.test(rh)) r.source = "Main website";
        else r.source = "Referral";
      }
      return r;
    }
    function read() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
    function save(t) { try { localStorage.setItem(KEY, JSON.stringify(t)); } catch (e) {} }
    function capture(override) {
      var q = new URLSearchParams(location.search), ref = document.referrer || "", now = Date.now();
      var c = override || classify(q, ref, location.hostname.replace(/^www\./, ""));
      var t = read();
      if (!t || !t.ts || now - t.ts > 90 * DAY) {
        t = { source: c.source || "Direct", detail: c.detail || "", landing: (override && override.landing) || (location.hostname.replace(/^www\./, "") + location.pathname), campaign: c.campaign || "", referrer: (override && override.referrer) || ref.slice(0, 300), ts: now };
      } else if (c.source) { // a newer ad / search / social visit wins; the first landing page stays
        t.source = c.source; t.detail = c.detail || ""; if (c.campaign) t.campaign = c.campaign; t.ts = now;
      }
      // keep the ad parameters too (utm_*, Google Ads click id) for learner records
      var utm = {}; ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"].forEach(function (k) { var v = q.get(k); if (v) utm[k] = v.slice(0, 200); });
      if (Object.keys(utm).length) t.utm = utm;
      save(t); return t;
    }
    return { classify: classify, capture: capture, get: function () { return read() || capture(); } };
  })();
  try { WE_LEAD.capture(); } catch (e) {}
  window.WE_LEAD = WE_LEAD;
  // Pass the tracking to the portal register page (other website, so it cannot read this browser's store data)
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="portal.poshwithwe.com/register"]') : null;
    if (!a) return;
    try {
      var t = WE_LEAD.get(), u = new URL(a.href);
      u.searchParams.set("ls", t.source || "Direct"); if (t.detail) u.searchParams.set("sd", t.detail);
      if (t.campaign) u.searchParams.set("cmp", t.campaign); u.searchParams.set("lp", t.landing || "");
      a.href = u.toString();
    } catch (err) {}
  }, true);

  /* ---------- safe storage ---------- */
  var mem = {};
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } },
    sget: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return mem["s_" + k] || null; } },
    sset: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) { mem["s_" + k] = v; } }
  };

  /* ---------- analytics: visitor counter + event counts ---------- */
  var AN = C.analytics || {}, CNT = "https://countapi.mileshilliard.com/api/v1/";
  var slugify = function (t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60); };
  var hit = function (k) { if (!AN.enabled) return Promise.resolve(null); return fetch(CNT + "hit/" + encodeURIComponent((AN.prefix || "") + k)).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  var getCount = function (k) { return fetch(CNT + "get/" + encodeURIComponent((AN.prefix || "") + k)).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }); };
  window.WE_TRACK = function (k) { hit(slugify(k)); if (window.gtag) try { window.gtag("event", slugify(k)); } catch (e) {} };
  if (C.gaId) { var gs = document.createElement("script"); gs.async = true; gs.src = "https://www.googletagmanager.com/gtag/js?id=" + C.gaId; document.head.appendChild(gs); window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); }; window.gtag("js", new Date()); window.gtag("config", C.gaId); }
  (function () {
    if (!AN.enabled || document.body.hasAttribute("data-no-track")) return;
    var page = (location.pathname.split("/").pop() || "index.html").replace(/\.html$/, "") || "index";
    hit("page-" + slugify(page));
    var showV = function (d) { var el = $("#wxVisitors"); if (!el || !d || typeof d.value !== "number") return; if (d.value < (AN.showCounterFrom || 0)) return; el.textContent = d.value.toLocaleString("en-IN") + " visitors"; el.hidden = false; };
    if (!store.sget("we_visit")) {
      store.sset("we_visit", "1");
      var ref = document.referrer || "", u = new URLSearchParams(location.search).get("utm_source") || "", h = "";
      try { h = ref ? new URL(ref).hostname : ""; } catch (e) {}
      var src = (u || h).toLowerCase(), b = "direct";
      if (/google|bing|yahoo|duckduckgo|ecosia/.test(src)) b = "search";
      else if (/facebook|fb\./.test(src)) b = "facebook"; else if (/instagram/.test(src)) b = "instagram"; else if (/linkedin|lnkd/.test(src)) b = "linkedin";
      else if (/whatsapp|wa\.me/.test(src)) b = "whatsapp"; else if (/youtube|youtu\.be/.test(src)) b = "youtube"; else if (/twitter|t\.co|x\.com/.test(src)) b = "x";
      else if (/poshwithwe\.com$/.test(src) && !/store\./.test(src)) b = "main-website"; else if (/mail|zoho|outlook/.test(src)) b = "email"; else if (src && !/poshwithwe/.test(src)) b = "other";
      if (!(/store\.poshwithwe/.test(src))) hit("src-" + b);
      hit("dev-" + (matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop"));
      hit("visits").then(showV);
    } else getCount("visits").then(showV);
  })();

  /* ---------- mobile menu ---------- */
  var burger = $(".wx-burger"), nav = $(".wx-nav");
  if (burger && nav) burger.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", open ? "true" : "false");
  });

  /* ---------- toast ---------- */
  function toast(html) {
    var t = $(".wx-toast");
    if (!t) { t = document.createElement("div"); t.className = "wx-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add("show");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* ---------- cart ---------- */
  var catalog = window.WE_CATALOG || [];
  var byId = {}; catalog.forEach(function (p) { byId[p.id] = p; });
  var ALIAS = window.WE_ALIASES || {}; function canon(id) { return ALIAS[id] && byId[ALIAS[id]] ? ALIAS[id] : id; } // merged items (Step 3.1)
  var Cart = {
    read: function () { try { var c = JSON.parse(store.get("we_cart") || "[]"), seen = {}; return Array.isArray(c) ? c.map(function (l) { if (l && l.id) l.id = canon(l.id); return l; }).filter(function (l) { if (!l || !byId[l.id] || seen[l.id]) return false; seen[l.id] = 1; return true; }) : []; } catch (e) { return []; } },
    write: function (c) { store.set("we_cart", JSON.stringify(c)); Cart.badge(); document.dispatchEvent(new Event("cartchange")); },
    add: function (id, plan, date, district) { var c = Cart.read(), l = c.find(function (x) { return x.id === id; }); if (l) { l.qty++; if (plan) l.plan = plan; if (date) l.date = date; if (district) l.district = district; } else c.push({ id: id, qty: 1, plan: plan || "", district: district || "", date: date || "" }); Cart.write(c); },
    qty: function (id, d) { var c = Cart.read(); c.forEach(function (l) { if (l.id === id) l.qty = Math.max(1, Math.min(50, l.qty + d)); }); Cart.write(c); },
    remove: function (id) { Cart.write(Cart.read().filter(function (l) { return l.id !== id; })); },
    clear: function () { Cart.write([]); },
    count: function () { return Cart.read().reduce(function (a, l) { return a + l.qty; }, 0); },
    has: function (id) { return Cart.read().some(function (l) { return l.id === id; }); },
    badge: function () { var n = Cart.count(); $$(".wx-cart-count").forEach(function (b) { b.textContent = n; b.setAttribute("data-n", n); }); }
  };
  window.WE_CART = Cart;
  Cart.badge();

  // price for the chosen payment plan (External Member: annual fee paid yearly / half-yearly / quarterly / monthly)
  function planPrice(p, plan, qty) {
    if (p.planPrices && plan && p.planPrices[plan]) return { price: p.planPrices[plan][0], unit: p.planPrices[plan][1], quoteLabel: "Per meeting – on request" };
    var pr = p.price; if (p.slabs && pr != null && qty) p.slabs.forEach(function (s) { if (qty >= s[0]) pr = s[1]; }); // bulk seat prices (Step 3.2); the server applies the same slabs
    return { price: pr, unit: pr !== p.price ? "per seat · bulk price" : p.unit, quoteLabel: p.quoteLabel, from: p.from };
  }
  window.WE_PLAN_PRICE = planPrice;
  function onPage(u) { var here = location.pathname.replace(/\.html$/, "").replace(/\/$/, ""); return here.split("/").pop() === u.replace(/\.html$/, ""); }
  function minDate() { var d = new Date(Date.now() + 2 * 864e5); return d.toISOString().slice(0, 10); }
  function cartDistrict(id) { var l = Cart.read().find(function (x) { return x.id === id; }); return (l && l.district) || ""; }
  function cartDate(id) { var l = Cart.read().find(function (x) { return x.id === id; }); return (l && l.date) || ""; }
  function niceDate(d) { try { return new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); } catch (e) { return d; } }
  function priceHTML(p, plan) {
    if (plan) p = planPrice(p, plan);
    if (p.price == null) return '<div class="price quote">' + esc(p.quoteLabel || "Custom quote") + '<small>Tell us your needs</small></div>';
    return '<div class="price">' + (p.from ? '<small>From</small>' : "") + money(p.price) + (p.unit ? '<small>' + esc(p.unit) + '</small>' : "") + '</div>';
  }
  function btnLabel(p, plan) { var pr = plan ? planPrice(p, plan).price : p.price; return Cart.has(p.id) ? "✓ Added" : (pr == null ? "Add to quote" : "Add to cart"); }
  function productCard(p, noMore) {
    return '<article class="product" data-cat="' + esc(p.cat) + '">' +
      (p.img ? '<div class="pimg"><img src="' + esc(p.img) + '" alt="" loading="lazy"/>' + (p.badge ? '<span class="pill gold">' + esc(p.badge) + '</span>' : "") + '<div class="emoji" aria-hidden="true">' + p.icon + '</div></div>'
             : '<div class="top"><div class="emoji" aria-hidden="true">' + p.icon + '</div>' + (p.badge ? '<span class="pill gold">' + esc(p.badge) + '</span>' : "") + '</div>') +
      '<div class="body">' + (p.cat !== "free" ? '<span class="aud-tag ' + (p.aud === "individual" ? "ind" : "org") + '">' + (p.aud === "individual" ? "For individuals" : "For organisations") + '</span>' : "") + '<h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p><ul>' + p.includes.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + '</ul>' +
      (p.plans ? '<label class="plan-pick"><span>' + esc(p.planLabel || "Payment plan") + '</span><select data-plan-for="' + esc(p.id) + '">' + p.plans.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("") + '</select></label>' : "") +
      (p.askDistrict ? '<label class="plan-pick"><span>District</span><input type="text" maxlength="60" data-district-for="' + esc(p.id) + '" placeholder="e.g. Ludhiana" value="' + esc(cartDistrict(p.id)) + '"><small>We address the format to your District Officer</small></label>' : "") +
      (p.pickDate ? '<label class="plan-pick"><span>Preferred date</span><input type="date" data-date-for="' + esc(p.id) + '" min="' + minDate() + '" value="' + esc(cartDate(p.id)) + '"><small>Choose what suits you – WE confirms the batch</small></label>' : "") +
      (p.more && !p.link && noMore !== true && !onPage(p.more) ? '<a class="more-link" href="' + esc(p.more) + '">Know more before you buy <i class=wi-ext aria-hidden=true></i></a>' : "") + '</div>' +
      '<div class="foot">' + (p.soon
        ? '<span class="pp">' + priceHTML(p) + '</span><a class="btn sm ghost" target="_blank" rel="noopener" href="https://wa.me/' + esc(C.whatsapp || "918146405471") + '?text=' + encodeURIComponent("Hello WE, please tell me when \"" + p.name + "\" opens.") + '">Notify me</a>'
        : p.link
        ? '<span class="pp"><b>Free</b><small>' + esc(p.unit || "") + '</small></span><a class="btn sm" href="' + esc(p.link) + '" data-free-link="' + esc(p.id) + '">' + esc(p.linkLabel || "Open") + '</a>'
        : p.download
        ? '<span class="pp"><b>Free</b><small>' + esc(p.unit || "") + '</small></span><a class="btn sm" href="' + esc(p.download) + '" download data-free-dl="' + esc(p.id) + '">Download free</a>'
        : '<span class="pp" data-price-for="' + esc(p.id) + '">' + priceHTML(p, p.plans ? p.plans[0] : "") + '</span><button class="btn sm' + (Cart.has(p.id) ? " added" : "") + '" data-add="' + esc(p.id) + '">' + btnLabel(p, p.plans ? p.plans[0] : "") + '</button>') + '</div></article>';
  }
  document.addEventListener("input", function (e) {
    var di = e.target.closest("[data-district-for]"); if (!di) return;
    var id = di.getAttribute("data-district-for");
    if (Cart.has(id)) { var c = Cart.read(), l = c.find(function (x) { return x.id === id; }); if (l) { l.district = di.value.trim().slice(0, 60); Cart.write(c); } }
  });
  document.addEventListener("click", function (e) { var d = e.target.closest("[data-free-dl]"); if (d && window.WE_TRACK) window.WE_TRACK("download-" + d.getAttribute("data-free-dl")); });
  document.addEventListener("change", function (e) {
    var dt = e.target.closest("[data-date-for]"); if (!dt) return;
    var id = dt.getAttribute("data-date-for");
    if (dt.value && dt.value < dt.min) dt.value = dt.min;
    if (Cart.has(id)) { var c = Cart.read(), l = c.find(function (x) { return x.id === id; }); if (l) { l.date = dt.value; Cart.write(c); } }
  });
  document.addEventListener("change", function (e) {
    var sel = e.target.closest("[data-plan-for]"); if (!sel) return;
    var id = sel.getAttribute("data-plan-for"), p = byId[id]; if (!p) return;
    var box = document.querySelector('[data-price-for="' + id + '"]'); if (box) box.innerHTML = priceHTML(p, sel.value);
    var bt = document.querySelector('[data-add="' + id + '"]'); if (bt && !Cart.has(id)) bt.textContent = btnLabel(p, sel.value);
    if (Cart.has(id)) { var c = Cart.read(), l = c.find(function (x) { return x.id === id; }); if (l) { l.plan = sel.value; Cart.write(c); } }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-add]"); if (!b) return;
    var id = canon(b.getAttribute("data-add")), p = byId[id]; if (!p) return;
    if (Cart.has(id)) { location.href = "checkout.html"; return; }
    var ps = document.querySelector('[data-plan-for="' + id + '"]'), pd = document.querySelector('[data-date-for="' + id + '"]');
    var pdi = document.querySelector('[data-district-for="' + id + '"]');
    Cart.add(id, ps ? ps.value : "", pd ? pd.value : "", pdi ? pdi.value.trim().slice(0, 60) : "");
    window.WE_TRACK("add-" + id);
    b.textContent = "✓ Added"; b.classList.add("added");
    toast(esc(p.name) + " added <a href=\"checkout.html\">View cart →</a>");
  });

  /* ---------- shop page ---------- */
  var shop = $("#shop");
  if (shop) {
    var grid = $("#products"), chips = $("#catChips"), q = $("#shopSearch"), countEl = $("#shopCount");
    var cats = [{ id: "all", name: "All services", icon: "<i class=wi-spark aria-hidden=true></i>" }].concat(window.WE_CATEGORIES || []);
    var params = new URLSearchParams(location.search);
    var active = params.get("cat") || "all", aud = /^(org|individual)$/.test(params.get("for") || "") ? params.get("for") : "all";
    var audOf = function (p) { return p.cat === "free" ? "free" : (p.aud === "individual" ? "individual" : "org"); };
    var audBox = $("#audChips");
    if (audBox) audBox.addEventListener("click", function (e) { var b = e.target.closest("[data-aud]"); if (!b) return; aud = b.getAttribute("data-aud"); draw(); syncUrl(); });
    chips.innerHTML = cats.map(function (c) {
      var n = c.id === "all" ? catalog.length : catalog.filter(function (p) { return p.cat === c.id; }).length;
      return '<button type="button" class="chip" data-cat="' + c.id + '"><span>' + c.icon + " " + esc(c.name) + '</span><i>' + n + '</i></button>';
    }).join("");
    var draw = function () {
      var term = (q.value || "").toLowerCase().trim();
      var list = catalog.filter(function (p) {
        return (active === "all" || p.cat === active) && (aud === "all" || audOf(p) === aud) && (!term || (p.name + " " + p.desc + " " + p.includes.join(" ")).toLowerCase().indexOf(term) > -1);
      });
      $$(".chip", chips).forEach(function (c) { c.classList.toggle("on", c.getAttribute("data-cat") === active); });
      if (audBox) $$("[data-aud]", audBox).forEach(function (b) { var on = b.getAttribute("data-aud") === aud; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      grid.innerHTML = list.length ? list.map(productCard).join("") : '<div class="empty" style="grid-column:1/-1"><div class="big"><i class=wi-search aria-hidden=true></i></div><h3>No services match</h3><p>Try a different word, or <a href="post-requirement.html">post your requirement</a> and we\'ll suggest the right fit.</p></div>';
      countEl.textContent = list.length + (list.length === 1 ? " service" : " services");
    };
    if (params.get("q")) q.value = params.get("q").slice(0, 60);
    // Choosing a category starts a fresh view (clears the search); typing searches all services.
    var syncUrl = function () { try { var u = new URL(location.href); u.searchParams.delete("q"); if (active === "all") u.searchParams.delete("cat"); else u.searchParams.set("cat", active); if (aud === "all") u.searchParams.delete("for"); else u.searchParams.set("for", aud); if (q.value.trim()) u.searchParams.set("q", q.value.trim()); history.replaceState(null, "", u.pathname + u.search + u.hash); } catch (err) {} };
    chips.addEventListener("click", function (e) { var c = e.target.closest(".chip"); if (!c) return; active = c.getAttribute("data-cat"); q.value = ""; draw(); syncUrl(); });
    q.addEventListener("input", function () { if (q.value.trim() && active !== "all") active = "all"; draw(); syncUrl(); });
    document.addEventListener("cartchange", draw);
    draw();
  }

  /* ---------- featured (home) ---------- */
  var feat = $("#featured");
  if (feat) {
    var ids = (feat.getAttribute("data-ids") || "").split(",");
    var drawF = function () { feat.innerHTML = ids.map(function (i) { return byId[i]; }).filter(Boolean).map(productCard).join(""); };
    document.addEventListener("cartchange", drawF); drawF();
  }

  /* ---------- related packages on service pages: [data-related="id,id"] ---------- */
  $$("[data-related]").forEach(function (box) {
    var ids = box.getAttribute("data-related").split(","), noMore = box.hasAttribute("data-nomore");
    var drawR = function () { box.innerHTML = ids.map(function (i) { return byId[i.trim()]; }).filter(Boolean).map(function (p) { return productCard(p, noMore); }).join(""); };
    document.addEventListener("cartchange", drawR); drawR();
  });

  /* ---------- checkout ---------- */
  var co = $("#checkout");
  if (co) {
    var lines = $("#cartLines"), tot = $("#cartTotals"), hidden = $("#orderItems"), formWrap = $("#orderFormWrap");
    // Individual programmes (TTT, IC member courses…): no organisation, employees or delivery questions.
    var setPerson = function (on) {
      var f = co.querySelector("form[data-needs-cart]"); if (!f || f._person === on) return; f._person = on;
      f.classList.toggle("for-person", on);
      ["f_org_name", "f_employees", "f_gstin", "f_designation", "f_mode"].forEach(function (id) {
        var el = document.getElementById(id); if (!el) return;
        var box = el.closest(".f"); if (box) box.hidden = on;
        if (el._req == null) el._req = el.required;
        el.required = on ? false : el._req; el.disabled = on;
      });
      var lg = f.querySelectorAll("fieldset legend");
      if (lg[0]) lg[0].innerHTML = '<span class="n">1</span>' + (on ? "Where you are" : "Your organisation");
      if (lg[1]) lg[1].innerHTML = '<span class="n">2</span>' + (on ? "Your details" : "Contact person");
      if (lg[2]) lg[2].innerHTML = '<span class="n">3</span>' + (on ? "Anything else" : "Delivery preferences");
      var el = document.querySelector('label[for="f_email"]'); if (el) el.innerHTML = (on ? "Email" : "Work email") + ' <span class="req">*</span>';
      var nt = document.getElementById("f_notes"); if (nt) nt.placeholder = on ? "Preferred batch date, questions…" : "Locations, languages, number of participants, preferred dates…";
      var nb = document.getElementById("personNote"); if (nb) nb.hidden = !on;
    };
    var drawC = function () {
      var c = Cart.read();
      if (!c.length) {
        lines.innerHTML = '<div class="empty" style="border:0;padding:30px 10px"><div class="big"><i class=wi-cart aria-hidden=true></i></div><h3>Your cart is empty</h3><p>Browse services and add what your organisation needs.</p><a class="btn" href="store.html">Shop services →</a></div>';
        tot.innerHTML = ""; hidden.value = ""; if (formWrap) formWrap.classList.add("is-empty");
        return;
      }
      if (formWrap) formWrap.classList.remove("is-empty");
      setPerson(c.every(function (l) { var x = byId[l.id]; return x && x.aud === "individual"; }));
      var sub = 0, quotes = 0, txt = [];
      lines.innerHTML = c.map(function (l) {
        var p0 = byId[l.id], q = planPrice(p0, l.plan, l.qty), p = Object.assign({}, p0, { price: q.price, unit: q.unit, quoteLabel: q.quoteLabel || p0.quoteLabel }), amt = p.price == null ? null : p.price * l.qty;
        if (amt == null) quotes++; else sub += amt;
        txt.push(l.qty + " × " + p.name + (l.plan ? " [" + (p0.planLabel || "plan") + ": " + l.plan + "]" : "") + (p0.askDistrict ? " [district: " + (l.district || "to be confirmed") + "]" : "") + (p0.pickDate ? " [preferred date: " + (l.date ? niceDate(l.date) : "to be agreed") + "]" : "") + " — " + (amt == null ? (p.quoteLabel || "Custom quote") : (p.from ? "from " : "") + money(amt)));
        return '<div class="line"><div><b>' + p.icon + " " + esc(p.name) + '</b><div class="meta">' + (p.price == null ? esc(p.quoteLabel || "Custom quote") : (p.from ? "From " : "") + money(p.price) + (p.unit ? " · " + esc(p.unit) : "")) + (l.plan ? '<br/><span class="pill" style="margin-top:4px">' + esc(p0.planLabel || "Payment plan") + ': ' + esc(l.plan) + '</span>' : "") + (p0.askDistrict ? '<br/><span class="pill" style="margin-top:4px">District: ' + esc(l.district || "to be confirmed") + '</span>' : "") + (p0.pickDate ? '<br/><label class="pill" style="margin-top:4px">Preferred date: <input type="date" data-date-for="' + esc(l.id) + '" min="' + minDate() + '" value="' + esc(l.date || "") + '" style="border:0;background:transparent;font:inherit;color:inherit"></label>' : "") + '</div>' +
          '<div style="display:flex;gap:14px;align-items:center;margin-top:8px"><span class="qty"><button type="button" aria-label="Decrease" data-q="-1" data-id="' + p.id + '">−</button><span>' + l.qty + '</span><button type="button" aria-label="Increase" data-q="1" data-id="' + p.id + '">+</button></span>' +
          '<button type="button" class="rm" data-rm="' + p.id + '">Remove</button></div></div>' +
          '<div style="text-align:right;font-weight:800">' + (amt == null ? '<span class="pill">Quote</span>' : (p.from ? '<small class="small">from </small>' : "") + money(amt)) + '</div></div>';
      }).join("");
      var cp = window.WE_COUPON && window.WE_COUPON.result, disc = cp && cp.coupon && cp.coupon.valid && cp.discount > 0 ? cp.discount : 0;
      tot.innerHTML = '<div><span>Priced services</span><span>' + money(sub) + '</span></div>' +
        (quotes ? '<div><span>Quote-based items</span><span>' + quotes + ' item' + (quotes > 1 ? "s" : "") + '</span></div>' : "") +
        (disc ? '<div class="disc"><span>Coupon ' + esc(cp.coupon.code) + '</span><span>−' + money(disc) + '</span></div>' : "") +
        '<div class="grand"><span>Estimated total</span><span>' + money(sub - disc) + (quotes ? " + quote" : "") + '</span></div>' +
        '<p class="small" style="margin-top:10px">Final scope, taxes and session details are confirmed by WE before invoicing. No payment is taken on this page.</p>' +
        '<div class="coupon-box"><label for="couponCode">Have a coupon code?</label><div class="coupon-row"><input id="couponCode" autocomplete="off" placeholder="e.g. WEPRITAM20" value="' + esc((window.WE_COUPON && window.WE_COUPON.code) || "") + '"/><button type="button" class="btn ghost sm" id="couponApply">Apply</button></div><div class="small" id="couponMsg">' + esc((cp && cp.coupon && cp.coupon.message) || "") + '</div></div>';
      if (disc) { txt.push("Coupon " + cp.coupon.code + ": −" + money(disc)); sub = sub - disc; }
      hidden.value = txt.join("\n") + "\nEstimated total: " + money(sub) + (quotes ? " + quote items" : "");
    };
    // Coupon: checked on the WE server against your email and cart (prices come from the server, not this page)
    // returns a promise: true = a valid coupon is applied, false = not applied (message shown)
    var applyCoupon = function () {
      var code = ($("#couponCode").value || "").trim().toUpperCase(), em = ($("#f_email") || {}).value || "", msg = $("#couponMsg");
      if (!code) { window.WE_COUPON = null; drawC(); return Promise.resolve(false); }
      if (!C.learningUrl) { msg.textContent = "Coupons are not available right now."; return Promise.resolve(false); }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim())) { msg.textContent = "Please enter your email in the form first — coupons are checked against it."; $("#f_email") && $("#f_email").focus(); return Promise.resolve(false); }
      msg.textContent = "Checking…";
      return fetch(C.learningUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" }, body: JSON.stringify({ action: "coupon_check", code: code, email: em.trim(), items: Cart.read().map(function (l) { return { id: l.id, qty: l.qty, plan: l.plan || "" }; }) }) })
        .then(function (r) { return r.json(); })
        .then(function (j) { window.WE_COUPON = { code: code, email: em.trim(), result: j }; drawC(); if (!(j.coupon && j.coupon.valid)) { window.WE_COUPON.result = null; $("#couponMsg").textContent = (j.coupon && j.coupon.message) || j.error || "This coupon code is not valid."; return false; } return true; })
        .catch(function () { $("#couponMsg").textContent = "Could not check the coupon. Please try again."; return false; });
    };
    // a code typed but not applied yet (customer pressed Buy now / Send straight away)
    window.WE_PENDING_COUPON = function () {
      var ci = $("#couponCode"), cc = ci ? (ci.value || "").trim().toUpperCase() : "";
      if (!cc) return null;
      var w = window.WE_COUPON, em = (($("#f_email") || {}).value || "").trim();
      if (w && w.result && w.code === cc && w.email === em) return null;
      return applyCoupon;
    };
    co.addEventListener("click", function (e) { if (e.target.closest("#couponApply")) applyCoupon(); });
    co.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (b) { Cart.qty(b.getAttribute("data-id"), +b.getAttribute("data-q")); return; }
      var r = e.target.closest("[data-rm]"); if (r) Cart.remove(r.getAttribute("data-rm"));
    });
    document.addEventListener("cartchange", function () { if (window.WE_COUPON && window.WE_COUPON.result) { window.WE_COUPON.result = null; } });
    document.addEventListener("cartchange", drawC);
    drawC();
  }

  /* ---------- requirement board ---------- */
  var board = $("#board");
  if (board) {
    var startBoard = function (extra) {
    var reqs = (window.WE_REQUIREMENTS || []).concat(extra || []).sort(function (a, b) { return (b.posted || "").localeCompare(a.posted || ""); });
    var list = $("#jobs"), fq = $("#bq"), fs = $("#bservice"), fst = $("#bstate"), fm = $("#bmode"), cnt = $("#bcount");
    var uniq = function (arr) { return arr.filter(function (v, i) { return v && arr.indexOf(v) === i; }).sort(); };
    var svc = uniq([].concat.apply([], reqs.map(function (r) { return r.services || []; })));
    fs.innerHTML = '<option value="">All services</option>' + svc.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("");
    fst.innerHTML = '<option value="">All locations</option>' + uniq(reqs.map(function (r) { return r.state; })).map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("");
    var openN = reqs.filter(function (r) { return (r.status || "Open") === "Open"; }).length;
    $$("[data-open-count]").forEach(function (e) { e.textContent = openN; });
    var drawB = function () {
      var t = (fq.value || "").toLowerCase().trim();
      var out = reqs.filter(function (r) {
        var hay = [r.title, r.org, r.industry, r.city, r.state, r.summary, (r.services || []).join(" ")].join(" ").toLowerCase();
        return (!t || hay.indexOf(t) > -1) && (!fs.value || (r.services || []).indexOf(fs.value) > -1) && (!fst.value || r.state === fst.value) && (!fm.value || r.mode === fm.value);
      });
      cnt.textContent = out.length + " requirement" + (out.length === 1 ? "" : "s");
      if (!reqs.length) {
        list.innerHTML = '<div class="empty"><div class="big"><i class=wi-clip aria-hidden=true></i></div><h3>Be the first to post a requirement</h3><p>Approved requirements from organisations appear here. Contact details are never shown publicly.</p><div class="btns" style="justify-content:center"><a class="btn" href="post-requirement.html">Post a requirement →</a><a class="btn ghost" href="work-with-us.html">Join WE\'s expert network</a></div></div>';
        return;
      }
      list.innerHTML = out.length ? out.map(function (r) {
        var open = (r.status || "Open") === "Open";
        var days = r.posted ? Math.max(0, Math.round((Date.now() - new Date(r.posted + "T00:00:00").getTime()) / 864e5)) : null;
        return '<article class="job"><div><span class="pill ' + (open ? "green" : "") + '">' + (open ? "Open" : "Closed") + '</span>' +
          '<h3>' + esc(r.title) + '</h3><div class="org">' + esc(r.org || "Organisation") + (r.industry ? " · " + esc(r.industry) : "") + '</div>' +
          '<div class="facts"><span><i class=wi-pin aria-hidden=true></i> ' + esc([r.city, r.state].filter(Boolean).join(", ")) + '</span>' + (r.employees ? '<span><i class=wi-users aria-hidden=true></i> ' + esc(r.employees) + ' employees</span>' : "") + (r.mode ? '<span><i class=wi-laptop aria-hidden=true></i> ' + esc(r.mode) + '</span>' : "") + (r.timeline ? '<span><i class=wi-timer aria-hidden=true></i> ' + esc(r.timeline) + '</span>' : "") + '</div>' +
          (r.summary ? '<p style="margin:0 0 10px">' + esc(r.summary) + '</p>' : "") +
          '<div class="tags">' + (r.services || []).map(function (s) { return '<span class="pill">' + esc(s) + '</span>'; }).join("") + '</div></div>' +
          '<div class="side"><span class="id">' + esc(r.id || "") + (days != null ? "<br>" + (days === 0 ? "Posted today" : "Posted " + days + " day" + (days > 1 ? "s" : "") + " ago") : "") + '</span>' +
          (open ? '<a class="btn sm" href="work-with-us.html?ref=' + encodeURIComponent(r.id || "") + '">I can help →</a>' : "") + '</div></article>';
      }).join("") : '<div class="empty"><div class="big"><i class=wi-search aria-hidden=true></i></div><h3>No requirements match these filters</h3><p>Clear the filters or post your own requirement.</p></div>';
    };
    [fq, fs, fst, fm].forEach(function (el) { el.oninput = drawB; el.onchange = drawB; });
    drawB();
    };
    if (C.backendUrl) {
      $("#jobs").innerHTML = '<p class="small">Loading requirements…</p>';
      fetch(C.backendUrl + (C.backendUrl.indexOf("?") > -1 ? "&" : "?") + "action=board")
        .then(function (r) { return r.json(); })
        .then(function (d) { startBoard(d && d.requirements || []); })
        .catch(function () { startBoard([]); });
    } else startBoard([]);
  }

  /* ---------- tabs (connect page) ---------- */
  var tabs = $("[data-tabs]");
  if (tabs) {
    var keys = $$("[data-tab]", tabs).map(function (b) { return b.getAttribute("data-tab"); });
    var showTab = function (k, scroll) {
      if (keys.indexOf(k) < 0) k = keys[0];
      $$("[data-tab]", tabs).forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tab") === k); b.setAttribute("aria-pressed", b.getAttribute("data-tab") === k); });
      $$("[data-panel]", tabs).forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== k; });
      if (scroll) { var p = $('[data-panel="' + k + '"]', tabs); if (p) p.scrollIntoView({ behavior: "smooth", block: "start" }); }
    };
    tabs.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tab]"); if (!b) return;
      var k = b.getAttribute("data-tab");
      try { history.replaceState(null, "", location.pathname + location.search + "#" + k); } catch (err) {}
      showTab(k, true);
    });
    var initial = location.hash.replace("#", "") || (new URLSearchParams(location.search).get("ref") ? "work" : "register");
    showTab(initial, !!location.hash);
    window.addEventListener("hashchange", function () { showTab(location.hash.replace("#", ""), true); });
  }

  /* ---------- URL pre-fill ---------- */
  var qs = new URLSearchParams(location.search);
  $$("[data-prefill]").forEach(function (el) {
    var v = qs.get(el.getAttribute("data-prefill")); if (!v) return;
    if (el.type === "checkbox" || el.type === "radio") { if (el.value === v) el.checked = true; }
    else el.value = v;
  });

  /* ---------- website settings from WE admin (pop-up timer, countdown bar) ---------- */
  var SITE_DEF = { popup: { enabled: true, first_delay: C.popupDelaySeconds || 15, repeat_every: 180, max_per_visit: 3 }, countdown: { enabled: true, annual_report_link: "/posh-annual-report-format.html", audit_link: "/store.html?q=audit" } };
  var siteSettings = (function () {
    try { var c = JSON.parse(store.sget("we_site_cfg") || "null"); if (c && Date.now() - c.t < 6e5) return Promise.resolve(c.v); } catch (e) {}
    if (!C.learningUrl) return Promise.resolve(SITE_DEF);
    return fetch(C.learningUrl, { method: "POST", headers: { "content-type": "application/json", apikey: C.enquiryKey || "" }, body: JSON.stringify({ action: "site_settings" }) })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!j || !j.popup) return SITE_DEF; store.sset("we_site_cfg", JSON.stringify({ t: Date.now(), v: j })); return j; })
      .catch(function () { return SITE_DEF; });
  })();

  /* ---------- FREE menu (all free pages in one place) ---------- */
  $$(".wx-drop").forEach(function (d) {
    var b = $(".wx-dropbtn", d);
    b.addEventListener("click", function (e) { e.preventDefault(); var o = !d.classList.contains("open"); $$(".wx-drop.open").forEach(function (x) { x.classList.remove("open"); }); d.classList.toggle("open", o); b.setAttribute("aria-expanded", o); });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".wx-drop")) $$(".wx-drop.open").forEach(function (x) { x.classList.remove("open"); $(".wx-dropbtn", x).setAttribute("aria-expanded", "false"); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") $$(".wx-drop.open").forEach(function (x) { x.classList.remove("open"); }); });

  /* ---------- year-end countdown bar (PoSH annual report) ---------- */
  (function () {
    if (store.sget("we_cd_hide") || document.body.hasAttribute("data-no-countdown")) return;
    var now = new Date(), ist = new Date(now.getTime() + 5.5 * 36e5), Y = ist.getUTCFullYear(), jan = ist.getUTCMonth() === 0;
    // deadline in IST: 31 Dec 23:59:59 (Feb–Dec) or 31 Jan 23:59:59 (January: last year's report is due)
    var end = jan ? Date.UTC(Y, 0, 31, 18, 29, 59) : Date.UTC(Y, 11, 31, 18, 29, 59);
    var msg = jan ? "Your " + (Y - 1) + " PoSH annual report is due — most districts expect it by 31 January. Time left:" : "Your PoSH annual report covers 1 Jan – 31 Dec " + Y + ". The year closes in";
    var short = jan ? (Y - 1) + " annual report due in" : "PoSH year " + Y + " closes in";
    var bar = document.createElement("div"); bar.className = "wx-cd"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "PoSH annual report countdown");
    bar.innerHTML = '<div class="wx-in"><span class="cd-msg"><span class="cd-long">' + esc(msg) + '</span><span class="cd-short">' + esc(short) + '</span></span>' +
      '<span class="cd-clock" aria-live="off"><b data-u="d">0</b><small>days</small><b data-u="h">0</b><small>hrs</small><b data-u="m">0</b><small>min</small><b data-u="s">0</b><small>sec</small></span>' +
      '<span class="cd-btns"><a class="cd-b" data-k="annual_report_link" href="' + SITE_DEF.countdown.annual_report_link + '">Annual Report</a><a class="cd-b alt" data-k="audit_link" href="' + SITE_DEF.countdown.audit_link + '">PoSH Audit' + (jan ? '' : ' before year-end') + '</a></span>' +
      '<button class="cd-x" type="button" aria-label="Hide countdown">×</button></div>';
    document.body.insertBefore(bar, document.body.firstChild);
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    var tick = function () {
      var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      var v = { d: Math.floor(left / 86400), h: pad(Math.floor(left % 86400 / 3600)), m: pad(Math.floor(left % 3600 / 60)), s: pad(left % 60) };
      $$("[data-u]", bar).forEach(function (b) { b.textContent = v[b.getAttribute("data-u")]; });
    };
    tick(); var iv = setInterval(tick, 1000);
    $(".cd-x", bar).addEventListener("click", function () { bar.remove(); clearInterval(iv); store.sset("we_cd_hide", "1"); });
    siteSettings.then(function (cfg) {
      var cd = (cfg && cfg.countdown) || {};
      if (cd.enabled === false) { bar.remove(); clearInterval(iv); return; }
      $$(".cd-b", bar).forEach(function (a) { var u = cd[a.getAttribute("data-k")]; if (u && /^(https:\/\/|\/?[a-z0-9-]+\.html)/i.test(u)) a.href = /^https:/i.test(u) || u.charAt(0) === "/" ? u : "/" + u; });
    });
  })();

  /* ---------- January company offer bar (shows 29 Dec 2026 – 31 Jan 2027 IST; ?offer=preview to see it early) ---------- */
  (function () {
    var t = Date.now(), from = Date.UTC(2026, 11, 28, 18, 30), to = Date.UTC(2027, 0, 31, 18, 30); // IST 1 Jan 00:00 → 1 Feb 00:00
    var preview = /[?&]offer=preview\b/.test(location.search);
    if (!preview && (t < from || t >= to)) return;
    if (!preview && (store.sget("we_jan_hide") || document.body.hasAttribute("data-no-countdown"))) return;
    var bar = document.createElement("div"); bar.className = "wx-offer"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "January offer for companies");
    bar.innerHTML = '<div class="wx-in"><span class="of-tag">JANUARY OFFER</span>' +
      '<span class="of-msg"><span class="of-long">Companies: <b>save lakhs</b> on complete PoSH compliance — special January price · <b>till 31 Jan only</b></span>' +
      '<span class="of-short">Companies: <b>save lakhs</b> on PoSH this January</span></span>' +
      '<a class="of-b" href="/corporate-enquiry.html?offer=january"><span class="of-long">Contact us for your price →</span><span class="of-short">Get price →</span></a>' +
      '<button class="of-x" type="button" aria-label="Hide offer">×</button></div>';
    document.body.insertBefore(bar, document.body.firstChild);
    $(".of-b", bar).addEventListener("click", function () { if (window.WE_TRACK) window.WE_TRACK("jan-offer-click"); });
    $(".of-x", bar).addEventListener("click", function () { bar.remove(); store.sset("we_jan_hide", "1"); });
  })();

  /* ---------- consultation pop-up (form) ---------- */
  // 12 Dec: the pop-up opens on the corporate e-learning demo card; "book a free consultation" switches to the form.
  // 17 Dec: the pop-up opens on a running year-end countdown; "Book a free consultation" switches to the form.
  var popDemo = '<div class="wx-pop-demo wx-pop-clock"><div class="pc-in">' +
    '<span class="pc-pill" id="pcPill">PoSH year-end compliance</span>' +
    '<h2 id="wxPopDemoTitle">The PoSH year is closing. <span>Is your workplace ready?</span></h2>' +
    '<div class="pc-clock" aria-live="off"><div><b data-pc="d">0</b><small>Days</small></div><div><b data-pc="h">00</b><small>Hours</small></div><div><b data-pc="m">00</b><small>Mins</small></div><div><b data-pc="s">00</b><small>Secs</small></div></div>' +
    '<p class="pc-sub" id="pcSub">IC check, annual report, employee training and PoSH audit — WE helps you close the year compliant.</p>' +
    '<ul class="pc-ticks"><li><i class=wi-scale aria-hidden=true></i>Advocate-led PoSH experts</li><li><i class=wi-globe aria-hidden=true></i>PAN India support</li><li><i class=wi-checkc aria-hidden=true></i>Free first consultation</li></ul>' +
    '<button type="button" class="pd-switch pc-main">Book a free consultation <span aria-hidden="true">›</span></button>' +
    '<div class="pc-links"><a href="/posh-annual-report-format.html" data-pop-go="annual">Annual report format</a><a href="/posh-training-demo/#demo" data-pop-go="demo">Try e-learning demo</a></div>' +
    '</div></div>';
  var popHTML = '<div class="wx-pop demo-mode" role="dialog" aria-modal="true" aria-labelledby="wxPopDemoTitle"><button class="wx-close" type="button" aria-label="Close">×</button>' + popDemo +
    '<div class="wx-pop-side"><div class="pop-logo"><img src="/we-logo.png" alt="WE" width="64" height="64"/><div><b>WE</b><small>Women Empowerment at Workplace</small></div></div>' +
    '<span class="pop-eye">FREE CONSULTATION</span><p class="pop-lead">PoSH training, IC &amp; External Member, policy, SHe-Box, annual report and PoSH audit — talk to an expert.</p>' +
    '<ul class="pop-ticks"><li>Quick response from a PoSH expert</li><li>PAN India support</li><li>Free · no obligation</li></ul>' +
    '<a class="pop-phone" href="tel:+918146405471"><i class=wi-phone aria-hidden=true></i> +91 81464 05471</a></div>' +
    '<form class="wx-pop-form" id="wxPopForm" data-we-form="Consultation request" data-prefix="CON" data-thanks="Thank you! A WE PoSH expert will call or WhatsApp you within 1 working day." novalidate>' +
    '<h2 id="wxPopTitle">Book a Free PoSH Consultation</h2>' +
    '<div class="row"><div class="f"><label for="pp_name">Your name <span class="req">*</span></label><input id="pp_name" name="contact_name" autocomplete="name" required/><span class="err">Please enter your name.</span></div>' +
    '<div class="f"><label for="pp_phone">Mobile / WhatsApp <span class="req">*</span></label><input id="pp_phone" name="phone" type="tel" autocomplete="tel" required/><span class="err">Please enter a 10-digit mobile number.</span></div></div>' +
    '<div class="row"><div class="f"><label for="pp_email">Email</label><input id="pp_email" name="email" type="email" autocomplete="email"/></div>' +
    '<div class="f"><label for="pp_org">Organisation</label><input id="pp_org" name="org_name" autocomplete="organization"/></div></div>' +
    '<div class="row"><div class="f"><label for="pp_emp">No. of employees</label><select id="pp_emp" name="employees"><option value="">Select</option><option>1–9</option><option>10–49</option><option>50–199</option><option>200–999</option><option>1000+</option></select></div>' +
    '<div class="f"><label for="pp_int">Interested in</label><select id="pp_int" name="topic"><option value="">Select</option><option>PoSH training (employees)</option><option>IC member training</option><option>External Member for IC</option><option>PoSH policy</option><option>SHe-Box registration</option><option>Annual report</option><option>PoSH audit</option><option>E-learning / certification</option><option>Annual compliance package</option><option>Something else</option></select></div></div>' +
    '<div class="f"><label for="pp_msg">Message</label><textarea id="pp_msg" name="message" rows="3"></textarea></div>' +
    '<div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="_gotcha" tabindex="-1" autocomplete="off"/></label></div>' +
    '<div class="pop-actions"><button class="btn pop-send" type="submit">Send enquiry →</button><a class="pop-wa" target="_blank" rel="noopener" href="https://wa.me/' + (C.whatsapp || "918146405471") + '?text=' + encodeURIComponent("Hi WE, I would like a free PoSH consultation.") + '">or chat on WhatsApp</a></div>' +
    '<p class="small pop-note">We use these details only to respond to your enquiry.</p></form></div>';
  var pop = $("#wxPopup");
  if (!pop) { pop = document.createElement("div"); pop.className = "wx-backdrop"; pop.id = "wxPopup"; pop.hidden = true; document.body.appendChild(pop); }
  pop.innerHTML = popHTML;
  (function () { // running clock inside the pop-up (same deadline as the countdown bar)
    var ist = new Date(Date.now() + 5.5 * 36e5), Y = ist.getUTCFullYear(), jan = ist.getUTCMonth() === 0;
    var end = jan ? Date.UTC(Y, 0, 31, 18, 29, 59) : Date.UTC(Y, 11, 31, 18, 29, 59);
    var pill = $("#pcPill", pop), sub = $("#pcSub", pop), h2 = $("#wxPopDemoTitle", pop);
    if (pill) pill.textContent = jan ? (Y - 1) + " PoSH annual report" : Y + " year-end PoSH compliance";
    if (jan && h2) { h2.innerHTML = "Your " + (Y - 1) + " annual report is due. <span>Is it ready?</span>"; sub.textContent = "Most District Officers expect the IC annual report by 31 January. WE can prepare it with you."; }
    var pad = function (n) { return (n < 10 ? "0" : "") + n; }, iv = null;
    var tick = function () {
      var left = Math.max(0, Math.floor((end - Date.now()) / 1000));
      var v = { d: Math.floor(left / 86400), h: pad(Math.floor(left % 86400 / 3600)), m: pad(Math.floor(left % 3600 / 60)), s: pad(left % 60) };
      $$("[data-pc]", pop).forEach(function (b) { b.textContent = v[b.getAttribute("data-pc")]; });
    };
    tick();
    // tick only while the pop-up is open
    new MutationObserver(function () { clearInterval(iv); if (!pop.hidden) { tick(); iv = setInterval(tick, 1000); } }).observe(pop, { attributes: true, attributeFilter: ["hidden"] });
  })();
  (function () {
    var box = $(".wx-pop", pop);
    $(".pd-switch", pop).addEventListener("click", function () { box.classList.remove("demo-mode"); box.setAttribute("aria-labelledby", "wxPopTitle"); if (window.WE_TRACK) window.WE_TRACK("popup-consultation"); var f = $("#pp_name", pop); f && f.focus({ preventScroll: true }); });
    $$("[data-pop-go]", pop).forEach(function (a) { a.addEventListener("click", function () { if (window.WE_TRACK) window.WE_TRACK("popup-corporate-" + a.getAttribute("data-pop-go")); var st = JSON.parse(store.sget("we_pop") || '{"n":0}'); st.n = 99; store.sset("we_pop", JSON.stringify(st)); }); });
  })();

  /* ---------- forms ---------- */
  function refId(prefix) {
    var d = new Date(), p = function (n) { return (n < 10 ? "0" : "") + n; };
    var r = Math.random().toString(36).slice(2, 6).toUpperCase();
    return prefix + "-" + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + "-" + r;
  }
  function validate(form) {
    var ok = true, first = null;
    $$(".f", form).forEach(function (f) { f.classList.remove("invalid"); });
    $$("[required]", form).forEach(function (el) {
      var bad = el.type === "checkbox" ? !el.checked : !String(el.value || "").trim();
      if (!bad && el.type === "email") bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
      if (!bad && el.type === "tel") bad = String(el.value).replace(/\D/g, "").length < 10;
      if (bad) { ok = false; var f = el.closest(".f") || el.closest(".consent"); if (f) f.classList.add("invalid"); first = first || el; }
    });
    $$("[data-need-one]", form).forEach(function (g) {
      if (!$$("input:checked", g).length) { ok = false; var f = g.closest(".f"); if (f) f.classList.add("invalid"); first = first || g.querySelector("input"); }
    });
    if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ behavior: "smooth", block: "center" }); }
    return ok;
  }
  function collect(form) {
    var data = {}, labels = {};
    $$("[name]", form).forEach(function (el) {
      var n = el.name; if (n === "_gotcha" || el.disabled) return;
      if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
      var v = String(el.value || "").trim(); if (!v) return;
      if (el.type === "checkbox" && el.getAttribute("data-multi") !== null) { data[n] = data[n] ? data[n] + ", " + v : v; }
      else data[n] = v;
      if (!labels[n]) {
        var f = el.closest(".f"), lab = f ? (f.querySelector("label,.lbl") || {}).textContent : n;
        labels[n] = (el.getAttribute("data-label") || lab || n).replace(/\*/g, "").trim();
      }
    });
    return { data: data, labels: labels };
  }
  function summaryText(type, id, c) {
    var out = "WE website — " + type + "\nReference: " + id + "\n\n";
    Object.keys(c.data).forEach(function (k) { out += c.labels[k] + ": " + c.data[k] + "\n"; });
    return out;
  }
  $$("form[data-we-form]").forEach(function (form) {
    form.addEventListener("input", function (e) { var f = e.target.closest(".f"); if (f) f.classList.remove("invalid"); var cs = e.target.closest(".consent"); if (cs) cs.classList.remove("invalid"); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (form.querySelector('[name="_gotcha"]') && form.querySelector('[name="_gotcha"]').value) return; // spam bot
      if (form.hasAttribute("data-needs-cart") && !Cart.count()) { toast("Your cart is empty — add a service first."); return; }
      if (!validate(form)) { toast("Please complete the highlighted fields."); return; }
      var pc = form.hasAttribute("data-needs-cart") && window.WE_PENDING_COUPON && window.WE_PENDING_COUPON();
      if (pc) {   // apply the typed coupon first, then send; a wrong code stops here with its message
        var keepBuy = window.WE_BUY_NOW === true;
        pc().then(function (ok) {
          if (!ok) { window.WE_BUY_NOW = false; toast("Please check the coupon code (or clear it) and try again."); var cb = $("#couponCode"); if (cb) cb.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
          window.WE_BUY_NOW = keepBuy; if (form.requestSubmit) form.requestSubmit(); else form.querySelector('[type="submit"]').click();
        });
        return;
      }
      var type = form.getAttribute("data-we-form"), id = refId(form.getAttribute("data-prefix") || "WE");
      var c = collect(form), text = summaryText(type, id, c);
      var btn = form.querySelector('[type="submit"]'); if (btn) { btn.disabled = true; btn._t = btn.textContent; btn.textContent = "Sending…"; }
      // copy for the WE portal admin (Admin → Website enquiries)
      var toPortal = (C.enquiryUrl ? fetch(C.enquiryUrl, { method: "POST", keepalive: true,
          headers: { "content-type": "application/json", apikey: C.enquiryKey || "" },
          body: JSON.stringify({ form_type: type, reference: id, page: location.pathname, data: c.data, labels: c.labels, track: (function () { try { return WE_LEAD.get(); } catch (e) { return {}; } })(),
            order: form.hasAttribute("data-needs-cart") ? { items: Cart.read().map(function (l) { return { id: l.id, qty: l.qty, plan: l.plan || "", date: l.date || "", district: l.district || "" }; }), coupon: (window.WE_COUPON && window.WE_COUPON.result && window.WE_COUPON.code) || "" } : undefined }) })
        .then(function (r) { return r.ok; }).catch(function () { return false; }) : Promise.resolve(false));
      var done = function (sent) { toPortal.then(function (p) { showResult(form, type, id, text, sent || p, p); }); };
      var Z = C.zohoWebform;
      if (Z && Z.xnQsjsdp && Z.xmIwtLD) {
        var d = c.data, fd = new FormData();
        var enq = { "Order request": "Order request", "PoSH requirement": "PoSH requirement", "Partnership enquiry": "Partnership enquiry", "Work with WE application": "Work with WE", "Bulk e-learning enquiry": "Order request", "Payment confirmation": "Order request" }[type] || "Other";
        var person = d.contact_name || d.name || "Website visitor";
        fd.append("xnQsjsdp", Z.xnQsjsdp); fd.append("zc_gad", ""); fd.append("xmIwtLD", Z.xmIwtLD);
        fd.append("actionType", Z.actionType || "TGVhZHM="); fd.append("returnURL", "null"); fd.append("aG9uZXlwb3Q", "");
        fd.append("Company", (d.org_name || ("Individual - " + person)).slice(0, 200));
        fd.append("Last Name", person.slice(0, 80));
        if (d.email) fd.append("Email", d.email);
        if (d.phone) fd.append("Phone", d.phone.slice(0, 30));
        fd.append("Designation", (d.designation || d.role || "").slice(0, 100));
        if (d.city) fd.append("Address - City", d.city);
        fd.append("LEADCF1", enq);
        fd.append("LEADCF2", id);
        fd.append("LEADCF3", ((d.utr ? "Payment ₹" + (d.amount || "?") + " — " + (d.purpose || "") + " — UTR " + d.utr + (d.invoice_ref ? " — Inv " + d.invoice_ref : "") : "") || d.services || d.order_items || (d.preferred_date ? "Consultation: " + d.preferred_date + " " + (d.preferred_time || "") + " — " + (d.topic || "") : "") || (d.courses ? "E-learning: " + d.courses + (d.learners ? " (" + d.learners + " learners)" : "") : "") || d.partnership_type || [d.role, d.engagement].filter(Boolean).join(" · ") || "").slice(0, 1990));
        fd.append("LEADCF4", d.employees || d.team_size || (d.learners ? d.learners + " learners" : ""));
        fd.append("Description", text.slice(0, 31000));
        fetch(Z.url, { method: "POST", body: fd, cache: "no-cache" })
          .then(function (r) { done(r.ok); })
          .catch(function () { done(false); });
      } else if (C.backendUrl) {
        var bb = new URLSearchParams();
        bb.append("form_type", type); bb.append("reference_id", id); bb.append("page", location.pathname); bb.append("summary", text);
        Object.keys(c.data).forEach(function (k) { bb.append(k, c.data[k]); });
        fetch(C.backendUrl, { method: "POST", body: bb, mode: "no-cors" }).then(function () { done(true); }).catch(function () { done(false); });
      } else if (C.formEndpoint) {
        var body = new URLSearchParams();
        body.append("form_type", type); body.append("reference_id", id); body.append("submitted_at", new Date().toISOString()); body.append("page", location.pathname);
        Object.keys(C.extraFields || {}).forEach(function (k) { body.append(k, C.extraFields[k]); });
        body.append("subject", "WE website: " + type + " " + id);
        Object.keys(c.data).forEach(function (k) { body.append(c.labels[k] || k, c.data[k]); });
        var nocors = C.endpointMode === "no-cors";
        fetch(C.formEndpoint, { method: "POST", body: body, mode: nocors ? "no-cors" : "cors", headers: nocors ? {} : { Accept: "application/json" } })
          .then(function (r) { done(nocors || r.ok); })
          .catch(function () { done(false); });
      } else done(false);
    });
  });
  function showResult(form, type, id, text, sent, savedInPortal) {
    if (form.id === "wxPopForm") store.set("we_pop_done", String(Date.now()));
    window.WE_TRACK("form-" + type);
    if (form.hasAttribute("data-needs-cart")) Cart.read().forEach(function (l) { window.WE_TRACK("order-" + l.id); });
    var mail = "mailto:" + (C.email || "") + "?subject=" + encodeURIComponent("WE website: " + type + " " + id) + "&body=" + encodeURIComponent(text);
    var wa = "https://wa.me/" + (C.whatsapp || "") + "?text=" + encodeURIComponent(text);
    var isOrder = form.hasAttribute("data-needs-cart");
    var box = document.createElement("div");
    box.className = "form-card success"; box.setAttribute("tabindex", "-1");
    box.innerHTML = sent
      ? '<div class="tickbig">✓</div><h2>Thank you — we\'ve received it</h2><p>Your reference number is</p><p><span class="refid">' + id + '</span></p><p>' + esc(form.getAttribute("data-thanks") || "The WE team will get back to you within 1–2 working days.") + '</p><div class="btns" style="justify-content:center"><a class="btn" href="index.html">Back to home</a><a class="btn ghost" href="store.html">Browse services</a></div>'
      : '<div class="tickbig"><i class=wi-mail aria-hidden=true></i></div><h2>One last step: send it to WE</h2><p>Your details are ready. Tap one option below to send them. Nothing reaches WE until you press send.</p><p><span class="refid">' + id + '</span></p><div class="btns" style="justify-content:center"><a class="btn" data-sent href="' + esc(mail) + '">Send by email</a><a class="btn gold" data-sent target="_blank" rel="noopener" href="' + esc(wa) + '">Send on WhatsApp</a></div><p class="small" style="margin-top:16px">Prefer to write directly? Email <a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a> and quote your reference number.</p>';
    form.style.display = "none";
    form.parentNode.insertBefore(box, form);
    box.focus(); box.scrollIntoView({ behavior: "smooth", block: "center" });
    if (isOrder && savedInPortal && typeof window.WE_AFTER_ORDER === "function") { try { window.WE_AFTER_ORDER(box, id, Cart.read(), (window.WE_COUPON && window.WE_COUPON.result && window.WE_COUPON.code) || ""); } catch (e) {} } // Step 4.1 online payment
    if (isOrder) {
      if (sent) Cart.clear();
      else $$("[data-sent]", box).forEach(function (a) { a.addEventListener("click", function () { setTimeout(function () { Cart.clear(); }, 400); }); });
    }
  }

  /* ---------- consultation pop-up: timing (Admin → Plugins → Website pop-up) ---------- */
  (function () {
    var done = +(store.get("we_pop_done") || 0);
    if (done && Date.now() - done < 30 * 864e5) return;            // sent the form in the last 30 days
    if (document.body.hasAttribute("data-no-popup") || $("#lms") || $("#cert") || $("#student") || $("#questions")) return; // not while taking a course or a check
    if ($$("form").some(function (f) { return f.id !== "wxPopForm"; })) return; // page already has its own form
    var shut = function () {
      if (pop.hidden) return; pop.hidden = true;
      var st = JSON.parse(store.sget("we_pop") || '{"n":0}'); st.closed = Date.now(); store.sset("we_pop", JSON.stringify(st));
      plan();
    };
    pop.addEventListener("click", function (e) { if (e.target === pop || e.target.closest(".wx-close")) shut(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") shut(); });
    var cfg = SITE_DEF.popup, timer = null;
    var open = function () {
      if (!pop.hidden || +(store.get("we_pop_done") || 0)) return;
      if (document.getElementById("saPop") || document.getElementById("lms")) { timer = setTimeout(open, 60000); return; } // not over the student login or a course
      var tp = document.getElementById("wxTtt"); if (tp && !tp.hidden) { timer = setTimeout(open, 60000); return; } // not over the live TTT pop-up
      var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { timer = setTimeout(open, 15000); return; } // don't interrupt typing
      var st = JSON.parse(store.sget("we_pop") || '{"n":0}'); st.n++; st.shown = Date.now(); store.sset("we_pop", JSON.stringify(st));
      pop.hidden = false; if (window.WE_TRACK) window.WE_TRACK("popup-shown");
      var bx = $(".wx-pop", pop); if (!$("#pp_name", pop).value) { bx.classList.add("demo-mode"); bx.setAttribute("aria-labelledby", "wxPopDemoTitle"); } // each time it opens: the running clock first
      var f = bx.classList.contains("demo-mode") ? $(".pc-main", pop) : $("#pp_name", pop); f && f.focus({ preventScroll: true });
    };
    var plan = function () {
      clearTimeout(timer);
      var st = JSON.parse(store.sget("we_pop") || '{"n":0}');
      if (st.n >= cfg.max_per_visit) return;
      var first = store.sget("we_pop_t0") ? 0 : 1; if (first) store.sset("we_pop_t0", String(Date.now()));
      var wait = st.n === 0 ? Math.max(0, cfg.first_delay * 1000 - (Date.now() - +store.sget("we_pop_t0"))) : Math.max(0, cfg.repeat_every * 1000 - (Date.now() - (st.closed || st.shown || 0)));
      timer = setTimeout(open, Math.max(wait, 1500));
    };
    siteSettings.then(function (c) { cfg = (c && c.popup) || cfg; if (cfg.enabled === false) return; plan(); });
  })();

  /* ---------- live TTT batch pop-up: 8 & 9 Jan 2027, 3–6 pm IST (owner, 30 Dec). Hides itself when the batch starts. ?ttt=preview to see it any time ---------- */
  (function () {
    var preview = /[?&]ttt=preview\b/.test(location.search);
    if (!preview && Date.now() >= Date.UTC(2027, 0, 8, 9, 30)) return;          // 8 Jan 2027 15:00 IST
    if (!preview && (store.sget("we_ttt_done") || +(store.sget("we_ttt_n") || 0) >= 4 || document.body.hasAttribute("data-no-popup") || $("#lms") || $("#cert") || $("#student") || $("#questions") || /checkout/.test(location.pathname))) return;
    var wa = "https://wa.me/918146405471?text=" + encodeURIComponent("Hello WE, I have paid for the live PoSH Train-the-Trainer (8 & 9 Jan, 3–6 pm). Please share the form to book my seat.");
    var el = document.createElement("div"); el.id = "wxTtt"; el.className = "wx-ttt-ov"; el.hidden = true;
    el.innerHTML = '<div class="wx-ttt" role="dialog" aria-modal="true" aria-labelledby="wxTttT"><button class="wx-close" type="button" aria-label="Close">×</button>' +
      '<div class="tt-head"><div class="tt-off" aria-hidden="true"><b>20%</b><small>OFF*</small></div><span class="tt-tag">🔴 LIVE · NEW BATCH</span><h2 id="wxTttT">PoSH Train-the-Trainer certification</h2>' +
      '<div class="tt-chips"><span>📅 8 &amp; 9 Jan 2027</span><span>⏰ 3–6 pm IST</span><span>💻 Live online</span><span>⏳ 6 hours</span></div></div><div class="tt-body">' +
      '<ul class="tt-list"><li>6 hours in total: 2 live sessions of 3 hours</li><li>Practice teach-back with feedback</li><li>Trainer deck, handouts and activity kit</li><li>Assessment + WE Train-the-Trainer certificate</li></ul>' +
      '<p class="tt-price"><b>₹4,999</b> <span>per participant</span></p>' +
      '<p class="tt-disc"><span class="tt-big">🎁 20% OFF</span> <span>*for everyone who finished a free WE course – use your personal code from your student area when you pay.</span></p>' +
      '<a class="tt-book" href="/train-the-trainer.html#enrol" data-tt="book">🎟️ BOOK YOUR SEAT NOW →</a><p class="tt-seats">Small batches for real interaction – book early</p>' +
      '<ol class="tt-steps"><li>Pay online.</li><li>After payment, call or WhatsApp <b>+91 81464 05471</b> to fill the form and confirm your seat.</li></ol>' +
      '<div class="tt-btns"><a class="btn ghost" href="' + wa + '" target="_blank" rel="noopener" data-tt="wa">WhatsApp 81464 05471</a><a class="btn ghost" href="tel:+918146405471" data-tt="call">Call</a></div></div></div>';
    document.body.appendChild(el);
    var timer = null;
    var show = function () {
      var n = +(store.sget("we_ttt_n") || 0); if (!preview && (n >= 4 || store.sget("we_ttt_done"))) return;
      var p = document.getElementById("wxPopup"); if (!preview && p && !p.hidden) { timer = setTimeout(show, 20000); return; } // the other pop-up is open
      var a = document.activeElement; if (!preview && a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) { timer = setTimeout(show, 15000); return; } // don't interrupt typing
      store.sset("we_ttt_n", String(n + 1)); el.hidden = false; if (window.WE_TRACK) window.WE_TRACK("ttt-pop-shown"); var c = $(".wx-close", el); c && c.focus({ preventScroll: true });
    };
    var shut = function () { el.hidden = true; clearTimeout(timer); if (+(store.sget("we_ttt_n") || 0) < 4 && !store.sget("we_ttt_done")) timer = setTimeout(show, 60000); }; // up to 4 times per visit, 1 minute after each close
    el.addEventListener("click", function (e) { if (e.target === el || e.target.closest(".wx-close")) shut(); var t = e.target.closest("[data-tt]"); if (t) { if (window.WE_TRACK) window.WE_TRACK("ttt-pop-" + t.getAttribute("data-tt")); store.sset("we_ttt_done", "1"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !el.hidden) shut(); });
    timer = setTimeout(show, preview ? 300 : 6000);
  })();

  /* booking links from config */
  if (C.bookingUrl) $$("[data-booking]").forEach(function (el) { if (el.tagName === "IFRAME") el.src = C.bookingUrl; else el.href = C.bookingUrl; });
})();

/* 2026-12-14: running numbers – count up once when visible (final value is already in the HTML) */
(function () {
  var els = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
  if (!els.length) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fmt = function (n) { return Math.round(n).toLocaleString("en-IN"); };
  var run = function (el) {
    var to = +el.getAttribute("data-count"), sfx = el.getAttribute("data-suffix") || "", t0 = null, dur = 1800;
    var step = function (t) { if (t0 === null) t0 = t; var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(to * e) + sfx; if (k < 1) requestAnimationFrame(step); };
    el.textContent = "0" + sfx; requestAnimationFrame(step);
  };
  if (reduce || !("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); run(e.target); } }); }, { threshold: 0.4 });
  /* 2.2 fix: keep the real number in the page until the count-up actually starts (no "0+" for crawlers, screenshots or slow devices) */
  els.forEach(function (el) { io.observe(el); });
})();
