/**
 * Authentication page logic.
 * Touched-state validation: errors appear ONLY after blur or submit.
 * Frontend-only demo — no real auth, no password storage.
 */

import { showToast } from '../components/toast.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STRENGTH_LABELS = ['', 'خیلی ضعیف', 'ضعیف', 'متوسط', 'خوب', 'قوی'];
const PASSWORD_HINT = 'حداقل ۸ کاراکتر';

/** Tracks whether each field has been interacted with. */
const touched = {};

export function initAuth(config) {
  const minLen = config?.auth?.minPasswordLength ?? 8;

  // Defensive: clear any stale error state on load
  clearAllErrors();

  // Wire up form behaviors
  initValidation('login-form', {
    fields: ['email', 'password'],
    rules: {
      email:    (v) => !v ? 'ایمیل را وارد کن' : !EMAIL_RE.test(v) ? 'ایمیل نامعتبر است' : '',
      password: (v) => !v ? 'رمز عبور را وارد کن' : v.length < minLen ? `رمز عبور باید حداقل ${minLen} کاراکتر باشد` : '',
    },
    onSubmit: () => showToast('ورود موفق (نمایشی)', 'success'),
  });

  initValidation('signup-form', {
    fields: ['firstName', 'lastName', 'email', 'password', 'confirmPassword'],
    rules: {
      firstName:       (v) => !v.trim() ? 'نام را وارد کن' : '',
      lastName:        (v) => !v.trim() ? 'نام خانوادگی را وارد کن' : '',
      email:           (v) => !v ? 'ایمیل را وارد کن' : !EMAIL_RE.test(v) ? 'ایمیل نامعتبر است' : '',
      password:        (v) => !v ? 'رمز عبور را وارد کن' : v.length < minLen ? `رمز عبور باید حداقل ${minLen} کاراکتر باشد` : '',
      confirmPassword: (v) => {
        const pw = document.getElementById('signup-password')?.value || '';
        if (!v) return 'تکرار رمز عبور را وارد کن';
        if (v !== pw) return 'رمز عبور مطابقت ندارد';
        return '';
      },
    },
    extraCheck: (form) => {
      const terms = form.terms?.checked;
      setFieldError('signup-terms', terms ? '' : 'برای ادامه باید قوانین را بپذیرید');
      return terms;
    },
    onSubmit: () => {
      showToast('حساب شما ساخته شد (نمایشی)', 'success');
      resetStrength();
    },
  });

  initValidation('forgot-form', {
    fields: ['email'],
    rules: {
      email: (v) => !v ? 'ایمیل را وارد کن' : !EMAIL_RE.test(v) ? 'ایمیل نامعتبر است' : '',
    },
    onSubmit: () => showToast('لینک بازیابی ارسال شد (نمایشی)', 'success'),
  });

  // Live password-related checks
  initSignupStrength();
  initConfirmLiveCheck();

  // View switching
  initViewSwitching();

  // Password visibility
  initPasswordToggles();
}

/* ---------------- Errors ---------------- */
function clearAllErrors() {
  document.querySelectorAll('.field__error').forEach((el) => { el.textContent = ''; });
  document.querySelectorAll('input.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
}

function setFieldError(fieldId, message) {
  const input = document.getElementById(fieldId);
  const error = document.querySelector(`[data-error-for="${fieldId}"]`);
  if (error) error.textContent = message;
  if (input) input.classList.toggle('is-invalid', Boolean(message));
}

/* ---------------- Validation engine ---------------- */
function initValidation(formId, { fields, rules, extraCheck, onSubmit }) {
  const form = document.getElementById(formId);
  if (!form) return;

  const inputEls = {};
  fields.forEach((name) => {
    const el = form.elements[name];
    if (el) {
      inputEls[name] = el;
      // Track touch on blur
      el.addEventListener('blur', () => {
        touched[`${formId}:${name}`] = true;
        validateOne(formId, name, el, rules);
      });
      // Clear/settle errors on input
      el.addEventListener('input', () => {
        if (touched[`${formId}:${name}`]) {
          validateOne(formId, name, el, rules);
        } else {
          setFieldError(el.id, '');
        }
      });
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // Mark all fields as touched on submit
    let ok = true;
    fields.forEach((name) => {
      touched[`${formId}:${name}`] = true;
      const el = inputEls[name];
      if (el && !validateOne(formId, name, el, rules)) ok = false;
    });

    // Run extra checks (e.g. terms checkbox)
    if (extraCheck && !extraCheck(form)) ok = false;

    if (!ok) return;

    onSubmit?.(form);
    form.reset();
    // Clear touched flags so subsequent reset doesn't show errors
    fields.forEach((name) => { touched[`${formId}:${name}`] = false; });
  });
}

function validateOne(formId, name, el, rules) {
  const rule = rules[name];
  if (!rule) return true;
  const message = rule(el.value);
  setFieldError(el.id, message);
  return !message;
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

function resetStrength() {
  const wrap = document.getElementById('strength');
  const label = document.getElementById('strength-label');
  if (wrap) wrap.dataset.score = '0';
  if (label) label.textContent = PASSWORD_HINT;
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

/* ---------------- Confirm password live check ---------------- */
function initConfirmLiveCheck() {
  const pw = document.getElementById('signup-password');
  const confirm = document.getElementById('signup-confirm');
  if (!pw || !confirm) return;

  // Only live-validate if user already blurred confirm
  pw.addEventListener('input', () => {
    if (touched['signup-form:confirmPassword'] && confirm.value) {
      setFieldError('signup-confirm',
        confirm.value === pw.value ? '' : 'رمز عبور مطابقت ندارد');
    }
  });
}

/* ---------------- View switching ---------------- */
function initViewSwitching() {
  const views = Array.from(document.querySelectorAll('.auth-view'));
  const card = document.getElementById('auth-card');
  const layout = document.querySelector('.layout');
  let heightTimer;

  function show(name) {
    // Measure old height
    clearTimeout(heightTimer);
    card.style.transition = '';
    card.style.height = '';
    const oldHeight = card.offsetHeight;

    // Switch views
    views.forEach((v) => v.classList.toggle('is-active', v.dataset.view === name));
    if (layout) layout.dataset.mode = name;

    // Measure new height
    const newHeight = card.offsetHeight;

    // Animate height smoothly
    card.style.height = `${oldHeight}px`;
    card.style.transition = 'height 320ms cubic-bezier(0.16, 1, 0.3, 1)';
    requestAnimationFrame(() => {
      card.style.height = `${newHeight}px`;
    });

    heightTimer = setTimeout(() => {
      card.style.transition = '';
      card.style.height = '';
    }, 340);

    // Focus first field
    const active = views.find((v) => v.classList.contains('is-active'));
    const firstField = active?.querySelector('input:not([type="hidden"]), button');
    if (firstField) {
      setTimeout(() => firstField.focus({ preventScroll: true }), 100);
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