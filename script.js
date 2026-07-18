"use strict";

(function initDotGrid() {
  const canvas = document.getElementById("dotGrid");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const DOT_SPACING  = 38;
  const DOT_RADIUS   = 1.3;
  const BASE_OPACITY = 0.28;
  const GLOW_RADIUS  = 220;

  let W, H, cols, rows, mouseX = -9999, mouseY = -9999;
  let animFrame;

  function resize() {
    W = canvas.offsetWidth;
    H = canvas.offsetHeight;
    canvas.width  = W;
    canvas.height = H;
    cols = Math.ceil(W / DOT_SPACING) + 1;
    rows = Math.ceil(H / DOT_SPACING) + 1;
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const offsetX = (W % DOT_SPACING) / 2;
    const offsetY = (H % DOT_SPACING) / 2;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = offsetX + c * DOT_SPACING;
        const y = offsetY + r * DOT_SPACING;

        const dist = Math.hypot(x - mouseX, y - mouseY);
        const proximity = Math.max(0, 1 - dist / GLOW_RADIUS);
        const opacity   = BASE_OPACITY + proximity * 0.55;
        const radius    = DOT_RADIUS + proximity * 1.8;

        // Color: orange-ish tint near cursor, neutral elsewhere
        const r_ch = Math.round(160 + proximity * 80);
        const g_ch = Math.round(70  + proximity * 20);
        const b_ch = Math.round(20  + proximity * 5);

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r_ch}, ${g_ch}, ${b_ch}, ${opacity})`;
        ctx.fill();
      }
    }
    animFrame = requestAnimationFrame(draw);
  }

  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  }

  function onMouseLeave() {
    mouseX = -9999;
    mouseY = -9999;
  }

  window.addEventListener("resize", () => {
    cancelAnimationFrame(animFrame);
    resize();
    animFrame = requestAnimationFrame(draw);
  });

  document.addEventListener("mousemove", onMouseMove, { passive: true });
  document.addEventListener("mouseleave", onMouseLeave, { passive: true });

  resize();
  animFrame = requestAnimationFrame(draw);
})();


(function initNavbar() {
  const navbar = document.getElementById("navbar");
  if (!navbar) return;

  function onScroll() {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // Initial call
})();


(function initActiveNav() {
  const sections = [
    { id: "hero",     link: document.getElementById("nav-home") },
    { id: "about",    link: document.getElementById("nav-about") },
    { id: "services", link: document.getElementById("nav-works") },
  ];

  const navLinks = document.querySelectorAll(".nav-link");

  function onScroll() {
    const scrollY = window.scrollY + window.innerHeight * 0.35;

    let current = sections[0];
    sections.forEach(sec => {
      const el = document.getElementById(sec.id);
      if (el && el.offsetTop <= scrollY) current = sec;
    });

    navLinks.forEach(l => l.classList.remove("active"));
    if (current && current.link) current.link.classList.add("active");
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();


(function initReveal() {
  // Add reveal attrs to elements
  const targets = [
    { sel: ".section-label",       delay: 0 },
    { sel: ".about-text",          delay: 1 },
    { sel: "#about-cta",           delay: 2 },
    { sel: ".services-title",      delay: 0 },
    { sel: ".services-view-btn",   delay: 1 },
    { sel: ".service-card",        delay: "stagger" },
  ];

  targets.forEach(({ sel, delay }) => {
    const els = document.querySelectorAll(sel);
    els.forEach((el, i) => {
      el.setAttribute("data-reveal", "");
      if (delay === "stagger") {
        el.setAttribute("data-reveal-delay", String(i + 1));
      } else if (delay > 0) {
        el.setAttribute("data-reveal-delay", String(delay));
      }
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -60px 0px" }
  );

  document.querySelectorAll("[data-reveal]").forEach(el => observer.observe(el));
})();


(function initBadgeParallax() {
  const badges = [
    { el: document.querySelector(".badge-collaborative"), factorX: -0.018, factorY: -0.012 },
    { el: document.querySelector(".badge-creative"),      factorX:  0.014, factorY: -0.016 },
    { el: document.querySelector(".badge-innovative"),    factorX:  0.010, factorY:  0.014 },
  ];

  let cx = 0, cy = 0; // center offset
  let ticking = false;

  function update() {
    badges.forEach(({ el, factorX, factorY }) => {
      if (!el) return;
      const tx = cx * factorX * 60;
      const ty = cy * factorY * 60;
      el.style.transform = `translate(${tx}px, ${ty}px)`;
    });
    ticking = false;
  }

  window.addEventListener("mousemove", (e) => {
    cx = (e.clientX / window.innerWidth  - 0.5) * 2;
    cy = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
})();


(function initCardRipple() {
  const cards = document.querySelectorAll(".service-card");

  cards.forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
      const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
      card.style.setProperty("--mx", `${x}%`);
      card.style.setProperty("--my", `${y}%`);
    });
  });
})();


(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", (e) => {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
})();


(function initPlusRipple() {
  const btns = document.querySelectorAll(".card-icon-btn");

  btns.forEach(btn => {
    btn.addEventListener("click", () => {
      btn.style.transition = "transform 0.12s cubic-bezier(0.34, 1.56, 0.64, 1)";
      btn.style.transform  = "scale(0.88) rotate(45deg)";
      setTimeout(() => {
        btn.style.transform = "";
      }, 160);
    });
  });
})();
