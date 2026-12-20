/**
 * Reusable full-screen video background component.
 *
 * Responsibilities:
 *  - Mount fallback + video + overlay inside a container.
 *  - Manage a single current object URL (auto-revoked on replace / unload).
 *  - Expose setSource / setFromFile / reset / remove / destroy.
 *
 * Local file previews via URL.createObjectURL are TEMPORARY — they exist
 * only for the current session and are cleaned up on replace or page unload.
 */

export function createVideoBackground(container, options = {}) {
  if (!container) {
    throw new Error('createVideoBackground: container is required');
  }

  const { defaultUrl = '' } = options;

  // ----- Structure -----
  container.innerHTML = `
    <div class="video-bg__fallback" aria-hidden="true"></div>
    <video class="video-bg__video" autoplay muted loop playsinline preload="auto"></video>
    <div class="video-bg__overlay" aria-hidden="true"></div>
  `;

  const video    = container.querySelector('.video-bg__video');
  const fallback = container.querySelector('.video-bg__fallback');

  /** Currently owned object URL (if any). */
  let currentObjectUrl = null;

  /** Show gradient fallback, hide video. */
  function showFallback() {
    video.hidden = true;
    fallback.hidden = false;
  }

  /** Show video, hide fallback. */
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
   * Set the current video source.
   * @param {string} url
   * @param {{ isObjectUrl?: boolean }} [opts]
   *        isObjectUrl=true means ownership of the blob URL is transferred
   *        to this component (it will be revoked when replaced).
   */
  function setSource(url, { isObjectUrl = false } = {}) {
    revokeOwnedUrl();

    if (isObjectUrl) {
      currentObjectUrl = url;
    }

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
      p.catch(() => { /* autoplay may be blocked; that's ok */ });
    }
  }

  /**
   * Create an object URL from a File and set it as the source.
   * Ownership of the URL is transferred to this component.
   * @param {File} file
   */
  function setFromFile(file) {
    const url = URL.createObjectURL(file);
    setSource(url, { isObjectUrl: true });
    return url;
  }

  /** Reset to the configured default URL (may be empty → gradient fallback). */
  function reset() {
    setSource(defaultUrl);
  }

  /** Remove the video entirely (show gradient fallback). */
  function remove() {
    setSource('');
  }

  /** Clean up owned resources. */
  function destroy() {
    revokeOwnedUrl();
    video.removeAttribute('src');
    video.load();
  }

  // If the source fails to load, fall back to the gradient.
  video.addEventListener('error', () => {
    if (video.getAttribute('src')) {
      showFallback();
    }
  });

  // Release object URLs on page unload.
  window.addEventListener('pagehide', destroy);

  // Initial state
  setSource(defaultUrl);

  return {
    setSource,
    setFromFile,
    reset,
    remove,
    destroy,
    get video() { return video; },
  };
}