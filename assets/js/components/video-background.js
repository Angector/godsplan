/**
 * Reusable full-screen video background component.
 * Supports crop scale for hiding letterbox bars baked into the source.
 */

export function createVideoBackground(container, options = {}) {
  if (!container) {
    throw new Error('createVideoBackground: container is required');
  }

  const { defaultUrl = '', defaultCrop = 1.04 } = options;

  container.innerHTML = `
    <div class="video-bg__fallback" aria-hidden="true"></div>
    <video class="video-bg__video" autoplay muted loop playsinline preload="auto"></video>
    <div class="video-bg__overlay" aria-hidden="true"></div>
  `;

  const video    = container.querySelector('.video-bg__video');
  const fallback = container.querySelector('.video-bg__fallback');

  let currentObjectUrl = null;
  let currentCrop = defaultCrop;

  function applyCrop(scale) {
    currentCrop = scale;
    video.style.setProperty('--video-crop', String(scale));
  }

  function showFallback() {
    video.hidden = true;
    fallback.hidden = false;
  }

  function showVideo() {
    video.hidden = false;
    fallback.hidden = true;
  }

  function revokeOwnedUrl() {
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
  }

  function setSource(url, { isObjectUrl = false } = {}) {
    revokeOwnedUrl();

    if (isObjectUrl) currentObjectUrl = url;

    if (!url) {
      video.removeAttribute('src');
      video.load();
      showFallback();
      return;
    }

    showVideo();
    video.src = url;
    video.load();

    const p = video.play?.();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { /* autoplay may be blocked */ });
    }
  }

  function setFromFile(file) {
    const url = URL.createObjectURL(file);
    setSource(url, { isObjectUrl: true });
    return url;
  }

  function reset() {
    setSource(defaultUrl);
    applyCrop(defaultCrop);
  }

  function remove() {
    setSource('');
  }

  function destroy() {
    revokeOwnedUrl();
    video.removeAttribute('src');
    video.load();
  }

  video.addEventListener('error', () => {
    if (video.getAttribute('src')) showFallback();
  });

  window.addEventListener('pagehide', destroy);

  // Init
  applyCrop(defaultCrop);
  setSource(defaultUrl);

  return {
    setSource,
    setFromFile,
    reset,
    remove,
    destroy,
    applyCrop,
    getCrop: () => currentCrop,
    get video() { return video; },
  };
}