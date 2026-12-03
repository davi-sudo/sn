const header = document.getElementById("siteHeader");
const pillNav = document.getElementById("pillNav");
const navToggle = document.getElementById("navToggle");
const navPanel = document.getElementById("navPanel");
const dropdowns = Array.from(document.querySelectorAll(".has-dropdown"));
const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const mobileQuery = window.matchMedia("(max-width: 1020px)");

if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function resetToHero() {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  root.style.scrollBehavior = previous;

  if (window.location.hash) {
    try {
      history.replaceState(null, "", window.location.href.split("#")[0]);
    } catch (error) {}
  }
}

resetToHero();
window.addEventListener("load", resetToHero);
window.addEventListener("pageshow", resetToHero);

function closeAllDropdowns(except) {
  dropdowns.forEach((item) => {
    if (item === except) return;
    item.classList.remove("open");
    item.querySelector(".dropdown-trigger").setAttribute("aria-expanded", "false");
  });
}

function closeMobileMenu() {
  pillNav.classList.remove("mobile-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "Abrir menu");
}

navToggle.addEventListener("click", () => {
  const willOpen = !pillNav.classList.contains("mobile-open");
  pillNav.classList.toggle("mobile-open", willOpen);
  navToggle.setAttribute("aria-expanded", String(willOpen));
  navToggle.setAttribute("aria-label", willOpen ? "Fechar menu" : "Abrir menu");
});

dropdowns.forEach((item) => {
  const trigger = item.querySelector(".dropdown-trigger");
  let closeTimer;

  const open = () => {
    clearTimeout(closeTimer);
    closeAllDropdowns(item);
    item.classList.add("open");
    trigger.setAttribute("aria-expanded", "true");
  };

  const close = () => {
    item.classList.remove("open");
    trigger.setAttribute("aria-expanded", "false");
  };

  item.addEventListener("mouseenter", () => {
    if (hoverQuery.matches && !mobileQuery.matches) open();
  });

  item.addEventListener("mouseleave", () => {
    if (hoverQuery.matches && !mobileQuery.matches) {
      closeTimer = setTimeout(close, 160);
    }
  });

  trigger.addEventListener("click", (event) => {
    event.preventDefault();

    if (mobileQuery.matches) {
      const firstLink = item.querySelector(".dropdown a");
      const href = firstLink ? firstLink.getAttribute("href") : null;
      const section = href ? document.querySelector(href) : null;

      if (section) {
        close();
        closeMobileMenu();
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }

    if (item.classList.contains("open")) {
      close();
    } else {
      open();
    }
  });

  item.addEventListener("focusin", () => {
    if (!mobileQuery.matches) open();
  });

  item.addEventListener("focusout", (event) => {
    if (!item.contains(event.relatedTarget)) close();
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".has-dropdown")) closeAllDropdowns();
  if (!event.target.closest(".pill-nav")) closeMobileMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeAllDropdowns();
    closeMobileMenu();
  }
});

navPanel.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    closeAllDropdowns();
    closeMobileMenu();
  }
});

let wasCollapsed = false;

function updateHeaderState() {
  const scrolled = window.scrollY > 8;
  header.classList.toggle("scrolled", window.scrollY > 24);
  header.classList.toggle("nav-collapsed", scrolled);
  if (wasCollapsed && !scrolled && !mobileQuery.matches) closeMobileMenu();
  wasCollapsed = scrolled;
}

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll("[data-reveal]").forEach((element) => {
  revealObserver.observe(element);
});

const sections = Array.from(document.querySelectorAll("section[id]"));
const topLinks = Array.from(document.querySelectorAll(".nav-links > li > a[href^='#']"));

function updateActiveLink() {
  const marker = window.scrollY + 160;
  let currentId = sections.length ? sections[0].id : "";

  sections.forEach((section) => {
    if (section.offsetTop <= marker) currentId = section.id;
  });

  topLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
  });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
updateActiveLink();

