/* KairoFlow Lab — shared UI runtime (no dependencies) */
(function () {
  "use strict";
  var root = document.documentElement;

  /* ---- Theme: dark by default, remembers choice ---- */
  try {
    var saved = localStorage.getItem("kf-theme");
    if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);
  } catch (e) {}

  function setTheme(t) {
    if (t === "light") root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    try { localStorage.setItem("kf-theme", t); } catch (e) {}
    // let charts redraw with theme colours
    window.dispatchEvent(new CustomEvent("kf:theme", { detail: t }));
  }

  /* ---- Global helpers ---- */
  var KF = window.KF = {
    fmtMoney: function (n, digits) {
      var d = digits === undefined ? (Math.abs(n) >= 100 ? 0 : 2) : digits;
      var sign = n < 0 ? "-" : "";
      var s = Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
      return sign + "$" + s;
    },
    fmtNum: function (n, digits) {
      return Number(n).toLocaleString("en-US", { maximumFractionDigits: digits === undefined ? 0 : digits });
    },
    fmtCompact: function (n) {
      var a = Math.abs(n);
      if (a >= 1e6) return "$" + (n / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
      if (a >= 1e3) return "$" + (n / 1e3).toFixed(a >= 1e5 ? 0 : 1).replace(/\.?0+$/, "") + "k";
      return "$" + Math.round(n);
    },
    fmtPct: function (n, digits) { return (n * 100).toFixed(digits === undefined ? 1 : digits) + "%"; },
    clamp: function (v, a, b) { return Math.max(a, Math.min(b, v)); },
    svg: function (tag, attrs) {
      var el = document.createElementNS("http://www.w3.org/2000/svg", tag);
      if (attrs) for (var k in attrs) el.setAttribute(k, attrs[k]);
      return el;
    },
    css: function (name) { return getComputedStyle(root).getPropertyValue(name).trim(); },
    // Animated number tween
    tween: function (el, to, fmt, dur) {
      var from = parseFloat(el.getAttribute("data-v") || "0");
      var start = performance.now(), d = dur || 520;
      el.setAttribute("data-v", to);
      function step(t) {
        var p = Math.min(1, (t - start) / d);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(from + (to - from) * e);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
  };
  window.KF_setTheme = setTheme;

  document.addEventListener("DOMContentLoaded", function () {
    /* Theme toggles */
    document.querySelectorAll(".js-theme").forEach(function (b) {
      b.addEventListener("click", function () {
        var isLight = root.getAttribute("data-theme") === "light";
        setTheme(isLight ? "dark" : "light");
      });
    });

    /* Year */
    document.querySelectorAll(".js-year").forEach(function (e) { e.textContent = new Date().getFullYear(); });

    /* Nav scroll state + progress bar */
    var shell = document.querySelector(".nav-shell");
    var prog = document.querySelector(".scroll-progress");
    function onScroll() {
      var y = window.scrollY || 0;
      if (shell) shell.classList.toggle("scrolled", y > 12);
      if (prog) {
        var h = document.documentElement.scrollHeight - window.innerHeight;
        prog.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + "%";
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* Mobile menu */
    var menuBtn = document.querySelector(".menu-btn");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        var open = document.body.classList.toggle("menu-open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      document.querySelectorAll(".mobile-panel a").forEach(function (a) {
        a.addEventListener("click", function () { document.body.classList.remove("menu-open"); });
      });
    }

    /* Reveal on scroll */
    var revs = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revs.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revs.forEach(function (el) { io.observe(el); });
    } else {
      revs.forEach(function (el) { el.classList.add("in"); });
    }

    /* Card pointer glow */
    document.querySelectorAll(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100) + "%");
        c.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100) + "%");
      });
    });

    /* Copy buttons */
    document.querySelectorAll("[data-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var sel = btn.getAttribute("data-copy");
        var src = sel ? document.querySelector(sel) : null;
        var text = src ? src.innerText : (btn.getAttribute("data-copy-text") || "");
        var done = function () {
          var old = btn.getAttribute("data-label") || btn.innerHTML;
          btn.setAttribute("data-label", old);
          btn.classList.add("done");
          btn.innerHTML = "Copied ✓";
          setTimeout(function () { btn.classList.remove("done"); btn.innerHTML = old; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
        } else { fallback(text); done(); }
      });
    });
    function fallback(text) {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
    }

    /* FAQ: one open at a time */
    document.querySelectorAll(".faq").forEach(function (faq) {
      var items = faq.querySelectorAll("details");
      items.forEach(function (d) {
        d.addEventListener("toggle", function () {
          if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
        });
      });
    });

    /* Tabs: [data-tabs] > button[data-tab] + [data-panel] */
    document.querySelectorAll("[data-tabs]").forEach(function (group) {
      var btns = group.querySelectorAll("[data-tab]");
      btns.forEach(function (b) {
        b.addEventListener("click", function () {
          var id = b.getAttribute("data-tab");
          btns.forEach(function (x) { x.classList.toggle("on", x === b); });
          group.querySelectorAll("[data-panel]").forEach(function (p) {
            p.hidden = p.getAttribute("data-panel") !== id;
          });
        });
      });
    });

    /* Range inputs: paint filled track */
    function paintRange(r) {
      var min = parseFloat(r.min || 0), max = parseFloat(r.max || 100), v = parseFloat(r.value);
      r.style.setProperty("--p", ((v - min) / (max - min) * 100) + "%");
    }
    document.querySelectorAll("input[type=range]").forEach(function (r) {
      paintRange(r);
      r.addEventListener("input", function () { paintRange(r); });
    });
    window.KF_paintRanges = function () {
      document.querySelectorAll("input[type=range]").forEach(paintRange);
    };

    /* Modal */
    document.querySelectorAll("[data-modal-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = document.getElementById(b.getAttribute("data-modal-open"));
        if (!m) return;
        m.classList.add("open"); m.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });
    document.querySelectorAll("[data-modal-close]").forEach(function (b) {
      b.addEventListener("click", function () {
        var m = b.closest(".modal");
        if (!m) return;
        m.classList.remove("open"); m.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
      });
    });
    document.querySelectorAll(".modal").forEach(function (m) {
      m.addEventListener("click", function (e) {
        if (e.target === m) { m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; }
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal.open").forEach(function (m) {
          m.classList.remove("open"); m.setAttribute("aria-hidden", "true"); document.body.style.overflow = "";
        });
      }
    });
  });
})();
