/**
 * Background configuration panel.
 * Only shown when dev mode is enabled (see config.js / ?dev=1).
 * Allows:
 *   - uploading a local MP4/WebM for immediate preview
 *   - pasting a direct MP4/WebM URL
 *   - resetting to the default video
 *   - removing the video (gradient fallback)
 */

import { showToast } from './toast.js';

const DIRECT_VIDEO_RE = /\.(mp4|webm)(\?|#|$)/i;

export function initDevPanel(videoBg) {
  const trigger = document.getElementById('dev-trigger');
  const panel   = document.getElementById('dev-panel');
  if (!trigger || !panel) return;

  // Reveal the trigger
  trigger.hidden = false;

  trigger.addEventListener('click', () => {
    panel.hidden = !panel.hidden;
  });

  panel.querySelector('[data-close]')?.addEventListener('click', () => {
    panel.hidden = true;
  });

  const fileInput  = document.getElementById('dev-video-file');
  const urlInput   = document.getElementById('dev-video-url');
  const applyBtn   = document.getElementById('dev-url-apply');
  const resetBtn   = document.getElementById('dev-reset');
  const removeBtn  = document.getElementById('dev-remove');

  // Local file → immediate preview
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

  // Direct URL apply
  applyBtn?.addEventListener('click', () => {
    const value = urlInput.value.trim();
    if (!value) {
      showToast('آدرس ویدیو را وارد کنید', 'warn');
      return;
    }

    let parsed;
    try {
      parsed = new URL(value, window.location.href);
    } catch {
      showToast('آدرس نامعتبر است', 'error');
      return;
    }

    if (!DIRECT_VIDEO_RE.test(parsed.pathname)) {
      showToast(
        'آدرس باید به یک فایل مستقیم MP4 یا WebM اشاره کند (نه صفحه YouTube/Vimeo)',
        'warn'
      );
      return;
    }

    videoBg.setSource(parsed.href);
    fileInput.value = '';
    showToast('آدرس ویدیو اعمال شد', 'success');
  });

  // Reset
  resetBtn?.addEventListener('click', () => {
    videoBg.reset();
    fileInput.value = '';
    urlInput.value = '';
    showToast('به ویدیوی پیش‌فرض بازنشانی شد', 'info');
  });

  // Remove
  removeBtn?.addEventListener('click', () => {
    videoBg.remove();
    fileInput.value = '';
    urlInput.value = '';
    showToast('ویدیو حذف شد', 'info');
  });
}