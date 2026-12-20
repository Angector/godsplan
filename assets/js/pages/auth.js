/**
 * Authentication page logic — frontend-only demo.
 * No forced fullscreen, no real auth, no password storage.
 */

import { showToast } from '../components/toast.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRENGTH_LABELS = ['', 'خیلی ضعیف', 'ضعیف', 'متوسط', 'خوب', 'قوی'];
const PASSWORD_HINT = 'حداقل ۸ کاراکتر';

export function initAuth(config) {
  const minLen = config?.auth?.minPasswordLength ?? 8;

  initViewSwitching();
  initPasswordToggles();
  initLoginForm();
  initSignupForm(minLen);
  initForgotForm();
  initSignupStrength();
  initSignupMatch();
}

/* ---------------- View switching ---------------- */
function initViewSwitching() {
  const views = Array.from(document.querySelectorAll('.auth-view'));

  function show(name) {
    views.forEach((v) => {
      v.classList.toggle('is-active', v.dataset.view === name);
    });
    const active = views.find((v) => v.classList.contains('is-active'));
    const firstField = active?.querySelector('input:not([type="hidden"]), button');
    if (firstField) {
      setTimeout(() => firstField.focus({ preventScroll: true }), 80);
    }
  }

  document.querySelectorAll('[data-action]').forEach((el) => {
    const action = el.dataset.action;
    if (action === 'go-signup') el.addEventListener('click', () => show('signup'));
    if (action === 'go-login')  el.addEventListener('click', () => show('login'));
    if (action === 'go-forgot') el.addEventListener('click', () => show('forgot'));
    if (action === 'google-login' || action === 'google-signup') {
      el.addEventListener('click', () => {
        showToast('ورود با گوگل به‌زودی فعال می‌شود (نمایشی)', 'info');
      });
    }
  });
}

/* ---------------- Password visibility ---------------- */
function initPasswordToggles() {
  document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (!input) return;

      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.classList.toggle('is-visible', show);
      btn.setAttribute('aria-label', show ? 'مخفی کردن رمز' : 'نمایش رمز');
    });
  });
}

/* ---------------- Validation helpers ---------------- */
function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.querySelector(`[data-error-for="${fieldId}"]`);
  if (error) error.textContent = message;
  if (input) input.classList.toggle('is-invalid', Boolean(message));
}

function validateEmail(fieldId, value) {
  const ok = EMAIL_RE.test(value);
  setFieldError(fieldId, ok ? '' : 'ایمیل نامعتبر است');
  return ok;
}

function validatePassword(fieldId, value, minLen) {
  const ok = value.length >= minLen;
  setFieldError(fieldId, ok ? '' : `رمز عبور باید حداقل ${minLen} کاراکتر باشد`);
  return ok;
}

function validateRequired(fieldId, value, message) {
  const ok = value.trim().length > 0;
  setFieldError(fieldId, ok ? '' : message);
  return ok;
}

/* ---------------- Login ---------------- */
function initLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.email.value.trim();
    const password = form.password.value;

    const okEmail = validateEmail('login-email', email);
    const okPass  = validatePassword('login-password', password, 8);
    if (!okEmail || !okPass) return;

    showToast('ورود موفق (نمایشی)', 'success');
    form.reset();
  });

  form.email?.addEventListener('input', () => setFieldError('login-email', ''));
  form.password?.addEventListener('input', () => setFieldError('login-password', ''));
}

/* ---------------- Signup ---------------- */
function initSignupForm(minLen) {
  const form = document.getElementById('signup-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    const firstName = form.firstName.value;
    const lastName  = form.lastName.value;
    const email     = form.email.value.trim();
    const password  = form.password.value;
    const confirm   = form.confirmPassword.value;
    const terms     = form.terms.checked;

    let ok = true;
    ok = validateRequired('signup-firstname', firstName, 'نام را وارد کنید') && ok;
    ok = validateRequired('signup-lastname', lastName, 'نام خانوادگی را وارد کنید') && ok;
    ok = validateEmail('signup-email', email) && ok;
    ok = validatePassword('signup-password', password, minLen) && ok;

    if (!confirm) {
      setFieldError('signup-confirm', 'تکرار رمز عبور را وارد کنید');
      ok = false;
    } else if (confirm !== password) {
      setFieldError('signup-confirm', 'رمز عبور مطابقت ندارد');
      ok = false;
    } else {
      setFieldError('signup-confirm', '');
    }

    if (!terms) {
      setFieldError('signup-terms', 'برای ادامه باید قوانین را بپذیرید');
      ok = false;
    } else {
      setFieldError('signup-terms', '');
    }

    if (!ok) return;

    showToast('حساب شما ساخته شد (نمایشی)', 'success');
    form.reset();
    const strength = document.getElementById('strength');
    if (strength) strength.dataset.score = '0';
    const label = document.getElementById('strength-label');
    if (label) label.textContent = PASSWORD_HINT;
  });

  form.firstName?.addEventListener('input', () => setFieldError('signup-firstname', ''));
  form.lastName?.addEventListener('input', () => setFieldError('signup-lastname', ''));
  form.email?.addEventListener('input', () => setFieldError('signup-email', ''));
  form.password?.addEventListener('input', () => setFieldError('signup-password', ''));
  form.confirmPassword?.addEventListener('input', () => setFieldError('signup-confirm', ''));
  form.terms?.addEventListener('change', () => setFieldError('signup-terms', ''));
}

/* ---------------- Forgot ---------------- */
function initForgotForm() {
  const form = document.getElementById('forgot-form');
  if (!form) return;

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = form.email.value.trim();
    if (!validateEmail('forgot-email', email)) return;

    showToast('لینک بازیابی ارسال شد (نمایشی)', 'success');
    form.reset();
  });

  form.email?.addEventListener('input', () => setFieldError('forgot-email', ''));
}

/* ---------------- Password strength ---------------- */
function scorePassword(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

function initSignupStrength() {
  const input = document.getElementById('signup-password');
  const wrap  = document.getElementById('strength');
  const label = document.getElementById('strength-label');
  if (!input || !wrap || !label) return;

  input.addEventListener('input', () => {
    if (!input.value) {
      wrap.dataset.score = '0';
      label.textContent = PASSWORD_HINT;
      return;
    }
    const score = scorePassword(input.value);
    wrap.dataset.score = String(score);
    label.textContent = STRENGTH_LABELS[score + 1] ?? '';
  });
}

/* ---------------- Password matching ---------------- */
function initSignupMatch() {
  const pw = document.getElementById('signup-password');
  const confirm = document.getElementById('signup-confirm');
  if (!pw || !confirm) return;

  function check() {
    if (!confirm.value) {
      setFieldError('signup-confirm', '');
      return;
    }
    const ok = confirm.value === pw.value;
    setFieldError('signup-confirm', ok ? '' : 'رمز عبور مطابقت ندارد');
  }

  pw.addEventListener('input', check);
  confirm.addEventListener('input', check);
}