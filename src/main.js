import { initHeroScene } from "./scene.js";

const canvas = document.getElementById("hero-canvas");
const sceneHandle = initHeroScene(canvas);

const navToggle = document.querySelector(".nav-toggle");
const navMenu = document.getElementById("nav-menu");
const navBackdrop = document.getElementById("nav-backdrop");
const navLinks = navMenu?.querySelectorAll("a") ?? [];
const header = document.querySelector(".site-header");
const sections = document.querySelectorAll("main section[id]");

const mobileQuery = window.matchMedia("(max-width: 768px)");

function setNavOpen(open) {
  navMenu?.classList.toggle("open", open);
  navToggle?.classList.toggle("is-active", open);
  navToggle?.setAttribute("aria-expanded", String(open));
  document.body.classList.toggle("nav-open", open);

  if (navBackdrop) {
    navBackdrop.hidden = !open;
    navBackdrop.setAttribute("aria-hidden", String(!open));
  }
}

navToggle?.addEventListener("click", () => {
  setNavOpen(!navMenu.classList.contains("open"));
});

navBackdrop?.addEventListener("click", () => setNavOpen(false));

navLinks.forEach((link) => {
  link.addEventListener("click", () => setNavOpen(false));
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && navMenu?.classList.contains("open")) {
    setNavOpen(false);
    navToggle?.focus();
  }
});

mobileQuery.addEventListener("change", (e) => {
  if (!e.matches) setNavOpen(false);
});

const revealTargets = document.querySelectorAll(
  ".section-header, .card, .timeline-item, .skill-group, .about-highlights li, .contact-grid > *, .hero-panel"
);

revealTargets.forEach((el) => el.classList.add("reveal"));

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
);

revealTargets.forEach((el) => observer.observe(el));

function setActiveNav() {
  const offset = (header?.offsetHeight ?? 68) + 24;
  let current = "";

  sections.forEach((section) => {
    const top = section.getBoundingClientRect().top;
    if (top <= offset) current = section.id;
  });

  navLinks.forEach((link) => {
    const href = link.getAttribute("href")?.slice(1);
    link.classList.toggle("is-active", href === current);
  });
}

window.addEventListener(
  "scroll",
  () => {
    const y = window.scrollY;
    header?.style.setProperty(
      "background",
      y > 40 ? "rgba(12, 16, 23, 0.94)" : "rgba(12, 16, 23, 0.82)"
    );
    setActiveNav();
  },
  { passive: true }
);

setActiveNav();

window.addEventListener("beforeunload", () => sceneHandle?.destroy());
