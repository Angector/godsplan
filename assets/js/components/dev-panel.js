/**
 * Background configuration panel (dev-only).
 */

import { showToast } from './toast.js';

const DIRECT_VIDEO_RE = /\.(mp4|webm)(\?|#|$)/i;

export function initDevPanel(videoBg) {
  const trigger = document.getElementById('dev-trigger');
  const panel   = document.getElementById('dev-panel');
  if (!trigger || !panel) return;

  trigger.hidden = false;

  trigger.addEventListener('click', () => { panel.hidden = !panel.hidden; });
  panel.querySelector('[data-close]')?.addEventListener('click', () => { panel.hidden = true; });

  const fileInput  = document.getElementById('dev-video-file');
  const urlInput   = document.getElementById('dev-video-url');
  const applyBtn   = document.getElementById('dev-url-apply');
  const resetBtn   = document.getElementById('dev-reset');
  const removeBtn  = document.getElementById('dev-remove');
  const cropInput  = document.getElementById('dev-video-crop');
  const cropValue  = document.getElementById('dev-crop-value');

  // Crop slider
  cropInput?.addEventListener('input', () => {
    const v = parseFloat(cropInput.value);
    if (cropValue) cropValue.textContent = v.toFixed(2);
    videoBg.applyCrop(v);
  });

  // Set initial value from videoBg
  if (cropInput) {
    cropInput.value = videoBg.getCrop?.() ?? 1.04;
    if (cropValue) cropValue.textContent = videoBg.getCrop?.().toFixed(2) ?? '1.04';
  }

  fileInput?.addEventListener('change', () => {
    const file = fileInput.files?.[0];
    if (!file) return;

    if (!/^video\/(mp4|webm)$/.test(file.type)) {
      showToast('فقط فایل‌های MP4 یا WebM مجاز هستند', 'warn');
      fileInput.value = '';
      return;
    }

    videoBg.setFromFile(file);
    urlInput.value = '';
    showToast('پیش‌نمایش فایل محلی فعال شد (موقت)', 'info');
  });

  applyBtn?.addEventListener('click', () => {
    const value = urlInput.value.trim();
    if (!value) { showToast('آدرس ویدیو را وارد کنید', 'warn'); return; }

    let parsed;
    try {
      parsed = new URL(value, window.location.href);
    } catch {
      showToast('آدرس نامعتبر است', 'error');
      return;
    }

    if (!DIRECT_VIDEO_RE.test(parsed.pathname)) {
      showToast('آدرس باید به فایل مستقیم MP4 یا WebM اشاره کند', 'warn');
      return;
    }

    videoBg.setSource(parsed.href);
    fileInput.value = '';
    showToast('آدرس ویدیو اعمال شد', 'success');
  });

  resetBtn?.addEventListener('click', () => {
    videoBg.reset();
    fileInput.value = '';
    urlInput.value = '';
    if (cropInput) cropInput.value = '1.04';
    if (cropValue) cropValue.textContent = '1.04';
    showToast('به ویدیوی پیش‌فرض بازنشانی شد', 'info');
  });

  removeBtn?.addEventListener('click', () => {
    videoBg.remove();
    fileInput.value = '';
    urlInput.value = '';
    showToast('ویدیو حذف شد', 'info');
  });
}