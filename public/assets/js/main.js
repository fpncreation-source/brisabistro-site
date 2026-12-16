(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile nav ---------- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    header.querySelectorAll(".main-nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("nav-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------- hero slider ---------- */
  var slidesWrap = document.querySelector(".hero-slides");
  if (slidesWrap) {
    var slides = Array.prototype.slice.call(slidesWrap.querySelectorAll(".hero-slide"));
    var dotsWrap = document.querySelector(".hero-dots");
    var current = 0;
    var timer;

    function go(i) {
      slides[current].classList.remove("is-active");
      if (dotsWrap) dotsWrap.children[current].classList.remove("is-active");
      current = (i + slides.length) % slides.length;
      slides[current].classList.add("is-active");
      if (dotsWrap) dotsWrap.children[current].classList.add("is-active");
    }
    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", "Slide " + (i + 1));
        if (i === 0) b.classList.add("is-active");
        b.addEventListener("click", function () {
          go(i);
          restart();
        });
        dotsWrap.appendChild(b);
      });
    }
    function restart() {
      clearInterval(timer);
      if (!reduceMotion) timer = setInterval(function () { go(current + 1); }, 5500);
    }
    if (slides.length > 1) restart();
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add("is-visible");
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      item.parentElement.querySelectorAll(".faq-item.is-open").forEach(function (other) {
        if (other !== item) {
          other.classList.remove("is-open");
          other.querySelector(".faq-a").style.maxHeight = null;
          other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
        }
      });
      item.classList.toggle("is-open", !isOpen);
      q.setAttribute("aria-expanded", (!isOpen).toString());
      a.style.maxHeight = !isOpen ? a.scrollHeight + "px" : null;
    });
  });

  /* ---------- lightbox gallery ---------- */
  var lightbox = document.querySelector(".lightbox");
  if (lightbox) {
    var lbImg = lightbox.querySelector("img");
    var closeBtn = lightbox.querySelector(".lightbox-close");
    document.querySelectorAll("[data-lightbox]").forEach(function (link) {
      link.addEventListener("click", function (ev) {
        ev.preventDefault();
        lbImg.src = link.getAttribute("href");
        lbImg.alt = link.querySelector("img") ? link.querySelector("img").alt : "";
        lightbox.classList.add("is-open");
      });
    });
    function closeLb() { lightbox.classList.remove("is-open"); lbImg.src = ""; }
    if (closeBtn) closeBtn.addEventListener("click", closeLb);
    lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLb(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  }

  /* ---------- menu category filter tabs ---------- */
  var tabsWrap = document.querySelector(".menu-tabs");
  if (tabsWrap) {
    var tabButtons = Array.prototype.slice.call(tabsWrap.querySelectorAll("button"));
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = document.getElementById(btn.getAttribute("data-target"));
        if (target) {
          var y = target.getBoundingClientRect().top + window.pageYOffset - 96;
          window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
        }
      });
    });
    var cats = Array.prototype.slice.call(document.querySelectorAll(".menu-category"));
    if ("IntersectionObserver" in window && cats.length) {
      var catIo = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            tabButtons.forEach(function (b) { b.classList.remove("is-active"); });
            var match = tabButtons.filter(function (b) { return b.getAttribute("data-target") === entry.target.id; })[0];
            if (match) match.classList.add("is-active");
          }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      cats.forEach(function (c) { catIo.observe(c); });
    }
  }

  /* ---------- active nav link based on current path ---------- */
  var links = document.querySelectorAll(".main-nav a[href]");
  var path = window.location.pathname.replace(/\/index\.html$/, "/");
  links.forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.indexOf("#") === 0) return;
    var normalizedHref = href.replace(/\/index\.html$/, "/");
    if (path.endsWith(normalizedHref) || (normalizedHref === "./" && (path.endsWith("/pt/") || path === "/" ))) {
      a.classList.add("active");
    }
  });
})();
