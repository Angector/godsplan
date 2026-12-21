// =========================================================
// auth-carousel.js — کاروسل سه‌اسلایدی با پخش خودکار و دستی
// =========================================================

import { CONFIG } from "../config.js";

export function initAuthCarousel(root = document.getElementById("authCarousel")) {
  if (!root) return null;

  const { interval = 4500, slides: slideConfig = [] } = CONFIG.carousel || {};

  const track = root.querySelector("[data-carousel-track]");
  const dotsWrap = root.querySelector("[data-carousel-dots]");
  const viewport = root.querySelector("[data-carousel-viewport]");
  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");

  if (!track || !dotsWrap || !viewport || !slideConfig.length) return null;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let active = 0;
  let timer = null;
  let paused = false;

  const slides = [];
  const dots = [];

  /* ---------- ساخت DOM اسلایدها ---------- */
  slideConfig.forEach((slide, index) => {
    const article = document.createElement("article");
    article.className = "carousel__slide";
    article.setAttribute("role", "group");
    article.setAttribute("aria-roledescription", "اسلاید");
    article.setAttribute("aria-label", `${index + 1} از ${slideConfig.length}`);

    article.innerHTML = `
      <div class="carousel__media">
        <img src="${slide.image}" alt="${slide.title}" loading="lazy" draggable="false" />
      </div>
      <h3 class="carousel__title">${slide.title}</h3>
      <p class="carousel__desc">${slide.description}</p>
    `;

    track.appendChild(article);
    slides.push(article);

    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "carousel__dot";
    dot.setAttribute("aria-label", `رفتن به اسلاید ${index + 1}`);
    dot.addEventListener("click", () => goTo(index, true));

    dotsWrap.appendChild(dot);
    dots.push(dot);
  });

  /* ---------- رندر وضعیت ---------- */
  function render() {
    slides.forEach((slide, index) => {
      const isActive = index === active;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });

    dots.forEach((dot, index) => {
      const isActive = index === active;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-current", isActive ? "true" : "false");
    });
  }

  /* ---------- ناوبری ---------- */
  function goTo(index, userInitiated = false) {
    const total = slides.length;
    const nextIndex = ((index % total) + total) % total;
    if (nextIndex === active) return;

    active = nextIndex;
    render();

    if (userInitiated) restartTimer();
  }

  function showNext() {
    goTo(active + 1, false);
  }

  function showPrev() {
    goTo(active - 1, false);
  }

  /* ---------- تایمر ---------- */
  function stopTimer() {
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startTimer() {
    if (reducedMotion) return;
    stopTimer();
    timer = setInterval(() => {
      if (!paused) showNext();
    }, interval);
  }

  function restartTimer() {
    startTimer();
  }

  function setPaused(value) {
    paused = value;
    root.classList.toggle("is-paused", value);
  }

  /* ---------- رویدادها ---------- */
  prevBtn?.addEventListener("click", () => {
    showPrev();
    restartTimer();
  });

  nextBtn?.addEventListener("click", () => {
    showNext();
    restartTimer();
  });

  root.addEventListener("mouseenter", () => setPaused(true));
  root.addEventListener("mouseleave", () => setPaused(false));

  root.addEventListener("focusin", () => setPaused(true));
  root.addEventListener("focusout", (event) => {
    if (!root.contains(event.relatedTarget)) setPaused(false);
  });

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      showNext();
      restartTimer();
      event.preventDefault();
    } else if (event.key === "ArrowRight") {
      showPrev();
      restartTimer();
      event.preventDefault();
    }
  });

  /* ---------- سوایپ لمسی ---------- */
  let pointerDown = null;

  viewport.addEventListener("pointerdown", (event) => {
    pointerDown = { x: event.clientX, y: event.clientY };
  });

  viewport.addEventListener("pointerup", (event) => {
    if (!pointerDown) return;

    const deltaX = event.clientX - pointerDown.x;
    const deltaY = event.clientY - pointerDown.y;
    pointerDown = null;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) return;

    if (deltaX < 0) {
      showNext();
    } else {
      showPrev();
    }
    restartTimer();
  });

  viewport.addEventListener("pointercancel", () => {
    pointerDown = null;
  });

  /* ---------- شروع ---------- */
  render();
  startTimer();

  return {
    goTo,
    next: showNext,
    prev: showPrev,
    pause: () => setPaused(true),
    resume: () => setPaused(false),
    destroy: stopTimer,
  };
}