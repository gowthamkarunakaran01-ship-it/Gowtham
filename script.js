/* Business template script: menu, sticky header, filters, lightbox, FAQ, forms and the calculator on this site. */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function inr(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }

  $$(".yr").forEach(function (e) { e.textContent = new Date().getFullYear(); });

  /* Menu and header */
  var mb = $(".menu"), hdr = $(".hdr");
  if (mb) mb.addEventListener("click", function () { var o = document.body.classList.toggle("navopen"); mb.setAttribute("aria-expanded", o); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.body.classList.contains("navopen")) { document.body.classList.remove("navopen"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
  function onScroll() { if (hdr) hdr.classList.toggle("scrolled", window.scrollY > 20); var t = $(".totop"); if (t) t.classList.toggle("on", window.scrollY > 700); }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* Reveal on scroll */
  if (!RM && "IntersectionObserver" in window) {
    document.documentElement.classList.add("rv-on");
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$(".rv").forEach(function (el) { if (el.getBoundingClientRect().top < innerHeight) el.classList.add("in"); else io.observe(el); });
  }

  /* Filters: any [data-filter-group] with buttons [data-f] filters items [data-cat] in its target */
  $$("[data-filter-group]").forEach(function (g) {
    var target = $(g.getAttribute("data-filter-group")), btns = $$("[data-f]", g), q = $("[data-search]", g.parentNode);
    function apply() {
      var f = (btns.filter(function (b) { return b.getAttribute("aria-pressed") === "true"; })[0] || btns[0]).getAttribute("data-f"), term = q ? q.value.trim().toLowerCase() : "", n = 0;
      $$("[data-cat]", target).forEach(function (it) { var ok = (f === "all" || it.getAttribute("data-cat") === f) && (!term || it.textContent.toLowerCase().indexOf(term) > -1); it.hidden = !ok; if (ok) n++; });
      var c = $(".fcount", g.parentNode); if (c) c.textContent = n + " shown";
      var e = $(".fempty", g.parentNode) || $(".fempty", g.parentNode.parentNode); if (e) e.hidden = n > 0;
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { btns.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); apply(); }); });
    if (q) q.addEventListener("input", apply);
    apply();
  });

  /* Lightbox */
  var lb = $(".lb"), lastF;
  $$("[data-lb]").forEach(function (b) {
    b.addEventListener("click", function () { if (!lb) return; lastF = b; $(".lbin", lb).innerHTML = b.innerHTML + "<p>" + b.getAttribute("data-lb") + "</p>"; lb.hidden = false; $(".lbx", lb).focus(); });
  });
  if (lb) { var close = function () { lb.hidden = true; if (lastF) lastF.focus(); }; $(".lbx", lb).addEventListener("click", close); lb.addEventListener("click", function (e) { if (e.target === lb) close(); }); document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !lb.hidden) close(); }); }

  /* Tabs */
  $$("[role=tablist]").forEach(function (tl) {
    var tabs = $$("[role=tab]", tl);
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { tabs.forEach(function (x) { var on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; }); });
      t.addEventListener("keydown", function (e) { var k = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (k) { var n = tabs[(i + k + tabs.length) % tabs.length]; n.focus(); n.click(); } });
    });
  });

  /* Pricing toggle */
  var pt = $(".ptoggle input");
  if (pt) pt.addEventListener("change", function () { $$("[data-m]").forEach(function (e) { e.textContent = pt.checked ? e.getAttribute("data-y") : e.getAttribute("data-m"); }); $$("[data-per]").forEach(function (e) { e.textContent = pt.checked ? "/ year" : "/ month"; }); });

  /* Calculators: every input inside .calc triggers its compute function */
  var calc = $(".calc");
  if (calc) {
    var out = $(".calc-out", calc), type = calc.getAttribute("data-calc");
    var F = {
      emi: function () {
        var P = +$("#c-amt").value, r = +$("#c-rate").value / 1200, n = +$("#c-yrs").value * 12;
        var emi = r ? P * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : P / n, tot = emi * n;
        return [["Monthly EMI", inr(emi)], ["Total interest", inr(tot - P)], ["Total payable", inr(tot)]];
      },
      solar: function () {
        var bill = +$("#c-bill").value, tariff = +$("#c-tariff").value, kwh = bill / tariff, kw = Math.max(1, Math.round(kwh / 120 * 10) / 10), cost = kw * +calc.getAttribute("data-perkw");
        return [["Suggested system", kw + " kW"], ["Estimated cost", inr(cost)], ["Monthly saving (approx.)", inr(Math.min(bill, kw * 120 * tariff))]];
      },
      estimate: function () {
        var t = 0, lines = 0;
        $$(".est-row", calc).forEach(function (r) { var q = +$("input", r).value || 0; t += q * +r.getAttribute("data-rate"); if (q) lines++; });
        var mult = $("#c-opt") ? +$("#c-opt").value : 1;
        return [["Items selected", String(lines)], ["Estimated total", inr(t * mult)]];
      },
      days: function () {
        var a = new Date($("#c-from").value), b = new Date($("#c-to").value), d = Math.max(0, Math.round((b - a) / 864e5)), rate = +$("#c-opt").value;
        return [[calc.getAttribute("data-unit"), String(d)], ["Estimated total", d ? inr(d * rate) : "Pick valid dates"]];
      }
    };
    var run = function () { var r = F[type](); out.innerHTML = r.map(function (x, i) { return '<div class="' + (i === r.length - 1 ? "big" : "") + '"><span>' + x[0] + "</span><b>" + x[1] + "</b></div>"; }).join(""); $$("output[for]", calc).forEach(function (o) { var i = document.getElementById(o.getAttribute("for")); o.textContent = i.getAttribute("data-fmt") === "inr" ? inr(+i.value) : i.value + (i.getAttribute("data-suf") || ""); }); };
    $$("input, select", calc).forEach(function (i) { i.addEventListener("input", run); i.addEventListener("change", run); });
    var today = new Date(), fmt = function (d) { return d.toISOString().slice(0, 10); };
    if ($("#c-from")) { $("#c-from").value = fmt(new Date(today.getTime() + 864e5)); $("#c-to").value = fmt(new Date(today.getTime() + 3 * 864e5)); $("#c-from").min = fmt(today); $("#c-to").min = fmt(today); }
    run();
  }

  /* Tracking demo */
  var tr = $(".trackform");
  if (tr) tr.addEventListener("submit", function (e) {
    e.preventDefault(); var v = $("#trk").value.trim().toUpperCase(), o = $(".trackout");
    if (!/^[A-Z]{2}\d{6,}$/.test(v)) { $("#trk").setAttribute("aria-invalid", "true"); o.innerHTML = '<p class="err">Enter a tracking number like SL123456 (demo).</p>'; return; }
    $("#trk").setAttribute("aria-invalid", "false");
    var steps = ["Picked up", "At sorting hub", "In transit", "Out for delivery", "Delivered"], k = (+v.slice(-1)) % 5;
    o.innerHTML = '<p class="small">Demo result for ' + v + '. Connect your courier system to show real data.</p><ol class="tsteps">' + steps.map(function (s, i) { return '<li class="' + (i <= k ? "done" : "") + '">' + s + "</li>"; }).join("") + "</ol>";
  });

  /* Forms (demo until connected to Formspree) */
  $$("form[data-demo]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      var bad = null, msg = $(".fmsg", f);
      $$("[required]", f).forEach(function (i) { var ok = i.value.trim() !== "" && (i.type !== "email" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(i.value)) && (i.type !== "tel" || /^[0-9+\s-]{8,}$/.test(i.value)); i.setAttribute("aria-invalid", !ok); if (!ok && !bad) bad = i; });
      if (bad) { e.preventDefault(); bad.focus(); if (msg) msg.textContent = "Please fill in the highlighted fields."; return; }
      if ((f.action || "").indexOf("your-form-id") > -1) { e.preventDefault(); if (msg) msg.textContent = "Thank you! This demo form sends nothing until you add your Formspree id (see README)."; f.reset(); }
    });
  });
  /* Prefill enquiry topic from ?s= */
  var m = /[?&]s=([^&]+)/.exec(location.search), sel = $("#f-topic");
  if (m && sel) { var v = decodeURIComponent(m[1].replace(/\+/g, " ")); $$("option", sel).forEach(function (o) { if (o.value === v) sel.value = v; }); }
})();
