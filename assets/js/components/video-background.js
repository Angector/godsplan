/**
 * Full-screen video background component.
 *
 * Responsibilities:
 *  - Mount fallback gradient + video + overlay
 *  - Try configured URL → fallbacks on error → gradient fallback
 *  - Manage Object URL lifecycle for local file uploads
 *  - Support crop scale (hides letterbox bars baked into source)
 */

export function createVideoBackground(container, options = {}) {
  if (!container) {
    throw new Error('createVideoBackground: container is required');
  }

  const {
    defaultUrl = '',
    fallbackUrls = [],
    defaultCrop = 1.04,
  } = options;

  container.innerHTML = `
    <div class="video-bg__fallback" aria-hidden="true"></div>
    <video class="video-bg__video" autoplay muted loop playsinline preload="auto"></video>
    <div class="video-bg__overlay" aria-hidden="true"></div>
  `;

  const video    = container.querySelector('.video-bg__video');
  const fallback = container.querySelector('.video-bg__fallback');

  let currentObjectUrl = null;
  let currentCrop = defaultCrop;

  /** All non-object URLs we're willing to try, in order. */
  function buildSources(primary) {
    const list = [];
    if (primary) list.push(primary);
    fallbackUrls.forEach((u) => {
      if (u && !list.includes(u)) list.push(u);
    });
    return list;
  }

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

  /**
   * Try each source URL until one loads.
   * On final failure → show gradient fallback.
   */
  function trySources(sources, index = 0) {
    if (index >= sources.length) {
      video.removeAttribute('src');
      video.load();
      showFallback();
      return;
    }

    const url = sources[index];
    showVideo();

    // Remove previous listeners by using { once: true } on error handler
    const onError = () => {
      video.removeEventListener('error', onError);
      // Stop playback before trying next to avoid console errors
      try { video.pause(); } catch { /* ignore */ }
      trySources(sources, index + 1);
    };

    video.addEventListener('error', onError);
    video.src = url;
    video.load();

    // Attempt play (may be blocked by autoplay policy — not fatal)
    const p = video.play?.();
    if (p && typeof p.catch === 'function') {
      p.catch(() => { /* silent */ });
    }
  }

  /**
   * Set the current video source.
   * @param {string} url
   * @param {{ isObjectUrl?: boolean, tryFallbacks?: boolean }} [opts]
   */
  function setSource(url, { isObjectUrl = false, tryFallbacks = false } = {}) {
    revokeOwnedUrl();

    if (isObjectUrl) currentObjectUrl = url;

    if (!url) {
      if (tryFallbacks && fallbackUrls.length > 0) {
        trySources(buildSources(''));
      } else {
        video.removeAttribute('src');
        video.load();
        showFallback();
      }
      return;
    }

    if (tryFallbacks) {
      trySources(buildSources(url));
    } else {
      showVideo();
      video.src = url;
      video.load();
      video.play?.().catch(() => {});
    }
  }

  /**
   * Create an object URL from a File and set it as the source.
   * Does not try fallbacks (local file is intentional).
   */
  function setFromFile(file) {
    const url = URL.createObjectURL(file);
    setSource(url, { isObjectUrl: true });
    return url;
  }

  /** Reset to the configured default URL, trying fallbacks if needed. */
  function reset() {
    setSource(defaultUrl, { tryFallbacks: true });
    applyCrop(defaultCrop);
  }

  /** Remove the video entirely (show gradient fallback). */
  function remove() {
    setSource('');
  }

  function destroy() {
    revokeOwnedUrl();
    video.removeAttribute('src');
    video.load();
  }

  // Global safety: if the active src is empty, ensure fallback shows.
  video.addEventListener('emptied', () => {
    if (!video.getAttribute('src')) showFallback();
  });

  window.addEventListener('pagehide', destroy);

  // Init
  applyCrop(defaultCrop);
  reset(); // uses defaultUrl + fallbacks + gradient as last resort

  return {
    setSource,
    setFromFile,
    reset,
    remove,
    destroy,
    applyCrop,
    getCrop: () => currentCrop,
    get video() { return video; },
    get currentUrl() { return video.currentSrc || video.getAttribute('src') || ''; },
  };
}