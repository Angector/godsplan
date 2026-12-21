// =========================================================
// auth.js — نقطه ورود صفحه احراز هویت
// =========================================================

import { initVideoBackground } from "../components/video-background.js";
import { initAuthCarousel } from "../components/auth-carousel.js";

/* ---------- توست ---------- */
function showToast(message) {
  let toast = document.querySelector(".toast");

  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("is-visible");

  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 3200);
}

/* ---------- سوییچ Login / Signup ---------- */
const views = Array.from(document.querySelectorAll(".auth-view"));
let currentView = "login";

function activateView(name) {
  if (name === currentView) return;
  currentView = name;

  views.forEach((view) => {
    const isActive = view.dataset.view === name;
    view.classList.toggle("is-active", isActive);

    const inner = view.querySelector(".auth-view__inner");
    if (inner) inner.toggleAttribute("inert", !isActive);
  });
}

// وضعیت اولیه
views.forEach((view) => {
  const isActive = view.dataset.view === "login";
  view.classList.toggle("is-active", isActive);

  const inner = view.querySelector(".auth-view__inner");
  if (inner) inner.toggleAttribute("inert", !isActive);
});

document.querySelectorAll("[data-switch]").forEach((button) => {
  button.addEventListener("click", () => activateView(button.dataset.switch));
});

/* ---------- نمایش/پنهان‌سازی رمز عبور ---------- */
document.querySelectorAll("[data-toggle-password]").forEach((button) => {
  button.addEventListener("click", () => {
    const control = button.closest(".field__control");
    const input = control?.querySelector("input");
    if (!input) return;

    const show = input.type === "password";
    input.type = show ? "text" : "password";

    button.classList.toggle("is-visible", show);
    button.setAttribute(
      "aria-label",
      show ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"
    );
  });
});

/* ---------- اعتبارسنجی ---------- */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function setFieldError(field, message) {
  if (!field) return;

  const errorEl = field.querySelector("[data-error]");
  field.classList.toggle("is-invalid", Boolean(message));

  if (errorEl) {
    errorEl.textContent = message || "";
    errorEl.classList.toggle("is-visible", Boolean(message));
  }
}

function setStandaloneError(form, key, message) {
  const errorEl = form.querySelector(`[data-error="${key}"]`);
  if (!errorEl) return;

  errorEl.textContent = message || "";
  errorEl.classList.toggle("is-visible", Boolean(message));
}

/* ---------- قدرت رمز عبور ---------- */
function scorePassword(value) {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Za-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score;
}

const STRENGTH_LABELS = {
  0: "قدرت رمز عبور",
  1: "ضعیف",
  2: "متوسط",
  3: "خوب",
  4: "قوی",
};

const signupForm = document.querySelector('[data-form="signup"]');
const signupPasswordInput = signupForm?.querySelector('input[name="password"]');
const strengthEl = signupForm?.querySelector("[data-strength]");
const strengthLabelEl = signupForm?.querySelector("[data-strength-label]");

signupPasswordInput?.addEventListener("input", () => {
  const score = scorePassword(signupPasswordInput.value);
  if (strengthEl) strengthEl.dataset.score = String(score);
  if (strengthLabelEl) strengthLabelEl.textContent = STRENGTH_LABELS[score];
});

/* ---------- ارسال فرم ورود ---------- */
function handleLoginSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;

  const emailInput = form.querySelector('input[name="email"]');
  const passwordInput = form.querySelector('input[name="password"]');
  const emailField = emailInput.closest(".field");
  const passwordField = passwordInput.closest(".field");

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  let valid = true;

  if (!email) {
    setFieldError(emailField, "ایمیل را وارد کن.");
    valid = false;
  } else if (!EMAIL_RE.test(email)) {
    setFieldError(emailField, "ایمیل معتبر نیست.");
    valid = false;
  } else {
    setFieldError(emailField, "");
  }

  if (!password) {
    setFieldError(passwordField, "رمز عبور را وارد کن.");
    valid = false;
  } else if (password.length < 8) {
    setFieldError(passwordField, "رمز عبور باید حداقل ۸ کاراکتر باشد.");
    valid = false;
  } else {
    setFieldError(passwordField, "");
  }

  if (!valid) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const label = submitBtn.querySelector(".btn__label");
  const original = label.textContent;

  submitBtn.disabled = true;
  label.textContent = "در حال ورود…";

  setTimeout(() => {
    submitBtn.disabled = false;
    label.textContent = original;
    showToast("این یک نسخه نمایشی است؛ ورود واقعی انجام نشد.");
  }, 900);
}

/* ---------- ارسال فرم ثبت‌نام ---------- */
function handleSignupSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;

  const firstNameInput = form.querySelector('input[name="firstName"]');
  const lastNameInput = form.querySelector('input[name="lastName"]');
  const emailInput = form.querySelector('input[name="email"]');
  const passwordInput = form.querySelector('input[name="password"]');
  const confirmInput = form.querySelector('input[name="confirm"]');

  const firstNameField = firstNameInput.closest(".field");
  const lastNameField = lastNameInput.closest(".field");
  const emailField = emailInput.closest(".field");
  const passwordField = passwordInput.closest(".field");
  const confirmField = confirmInput.closest(".field");

  const firstName = firstNameInput.value.trim();
  const lastName = lastNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirm = confirmInput.value;
  const terms = form.terms.checked;

  let valid = true;

  if (!firstName) {
    setFieldError(firstNameField, "نام را وارد کن.");
    valid = false;
  } else setFieldError(firstNameField, "");

  if (!lastName) {
    setFieldError(lastNameField, "نام خانوادگی را وارد کن.");
    valid = false;
  } else setFieldError(lastNameField, "");

  if (!email) {
    setFieldError(emailField, "ایمیل را وارد کن.");
    valid = false;
  } else if (!EMAIL_RE.test(email)) {
    setFieldError(emailField, "ایمیل معتبر نیست.");
    valid = false;
  } else setFieldError(emailField, "");

  if (!password) {
    setFieldError(passwordField, "رمز عبور را وارد کن.");
    valid = false;
  } else if (password.length < 8) {
    setFieldError(passwordField, "رمز عبور باید حداقل ۸ کاراکتر باشد.");
    valid = false;
  } else setFieldError(passwordField, "");

  if (!confirm) {
    setFieldError(confirmField, "تکرار رمز عبور را وارد کن.");
    valid = false;
  } else if (confirm !== password) {
    setFieldError(confirmField, "رمزها یکسان نیستند.");
    valid = false;
  } else setFieldError(confirmField, "");

  if (!terms) {
    setStandaloneError(form, "terms", "پذیرش قوانین الزامی است.");
    valid = false;
  } else {
    setStandaloneError(form, "terms", "");
  }

  if (!valid) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const label = submitBtn.querySelector(".btn__label");
  const original = label.textContent;

  submitBtn.disabled = true;
  label.textContent = "در حال ساخت حساب…";

  setTimeout(() => {
    submitBtn.disabled = false;
    label.textContent = original;
    showToast("این یک نسخه نمایشی است؛ حساب واقعی ساخته نشد.");
  }, 900);
}

document
  .querySelector('[data-form="login"]')
  ?.addEventListener("submit", handleLoginSubmit);

document
  .querySelector('[data-form="signup"]')
  ?.addEventListener("submit", handleSignupSubmit);

/* ---------- دکمه گوگل ---------- */
document.querySelectorAll("[data-google]").forEach((button) => {
  button.addEventListener("click", () => {
    showToast("ورود با گوگل در این نسخه نمایشی فعال نیست.");
  });
});

/* ---------- راه‌اندازی ---------- */
initVideoBackground();
initAuthCarousel();