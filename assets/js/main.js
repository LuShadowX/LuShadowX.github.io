/* ==========================================================================
   BLUE LINK — behaviour
   Vanilla, no dependencies. Four small jobs:
   theme, header rule, category filter, reading progress.
   The no-flash theme bootstrap lives inline in each <head>.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------------------------------------------------------------- theme */

  var toggle = document.querySelector("[data-theme-toggle]");

  function currentTheme() {
    return root.getAttribute("data-theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }

  function paintToggle() {
    if (!toggle) return;
    var next = currentTheme() === "dark" ? "light" : "dark";
    toggle.setAttribute("aria-label", "Switch to " + next + " theme");
    toggle.setAttribute("title", "Switch to " + next + " theme");
  }

  if (toggle) {
    paintToggle();
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("bluelink-theme", next); } catch (e) {}
      paintToggle();
    });
  }

  /* ------------------------------------------------- header hairline rule */

  var head = document.querySelector(".site-head");

  if (head) {
    var lastScrolled = null;
    var onScrollHead = function () {
      var on = window.scrollY > 8;
      if (on !== lastScrolled) {
        lastScrolled = on;
        head.setAttribute("data-scrolled", on ? "true" : "false");
      }
    };
    onScrollHead();
    window.addEventListener("scroll", onScrollHead, { passive: true });
  }

  /* --------------------------------------------------------------- filter */

  var filter = document.querySelector("[data-filter]");

  if (filter) {
    filter.hidden = false; // dead buttons never render without JS
    var chips = Array.prototype.slice.call(filter.querySelectorAll(".chip"));
    var entries = Array.prototype.slice.call(document.querySelectorAll("[data-category]"));
    var empty = document.querySelector("[data-filter-empty]");

    var apply = function (want) {
      var shown = 0;
      entries.forEach(function (el) {
        var hit = want === "all" || el.getAttribute("data-category") === want;
        el.hidden = !hit;
        if (hit) shown++;
      });
      chips.forEach(function (c) {
        c.setAttribute("aria-pressed", c.getAttribute("data-cat") === want ? "true" : "false");
      });
      if (empty) empty.hidden = shown !== 0;
    };

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        apply(chip.getAttribute("data-cat"));
      });
    });
  }

  /* ----------------------------------------------------- reading progress */

  var bar = document.querySelector("[data-progress]");

  if (bar) {
    var ticking = false;
    var draw = function () {
      var doc = document.documentElement;
      var span = doc.scrollHeight - doc.clientHeight;
      var pct = span > 0 ? Math.min(1, Math.max(0, window.scrollY / span)) : 0;
      bar.style.transform = "scaleX(" + pct + ")";
      ticking = false;
    };
    var request = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(draw); }
    };
    draw();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request, { passive: true });
  }

  /* ---------------------------------------------------- entrance whispers */

  var risers = Array.prototype.slice.call(document.querySelectorAll(".rise"));

  if (risers.length) {
    if (reduced.matches || !("IntersectionObserver" in window)) {
      risers.forEach(function (el) { el.classList.add("is-in"); });
    } else {
      var io = new IntersectionObserver(function (rows) {
        rows.forEach(function (row) {
          if (!row.isIntersecting) return;
          row.target.classList.add("is-in");
          io.unobserve(row.target);
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
      risers.forEach(function (el) { io.observe(el); });
    }
  }
})();
