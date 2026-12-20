/**
 * Application entry point for the authentication page.
 *
 * The 3D hero object is fully CSS-driven — no JS animation needed.
 * JS only handles: video background, auth UI, dev panel.
 */

import { CONFIG } from './config.js';
import { createVideoBackground } from './components/video-background.js';
import { initDevPanel } from './components/dev-panel.js';
import { initAuth } from './pages/auth.js';

function isDevEnabled() {
  if (CONFIG.devMode) return true;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('dev') === '1';
  } catch {
    return false;
  }
}

function bootstrap() {
  // 1) Video background (your own video, with crop for letterboxing)
  const bgContainer = document.getElementById('video-background');
  const videoBg = createVideoBackground(bgContainer, {
    defaultUrl: CONFIG.auth.defaultVideoUrl,
    defaultCrop: CONFIG.auth.videoCrop,
  });

  // 2) Authentication UI
  initAuth(CONFIG);

  // 3) Dev panel (hidden for normal visitors)
  if (isDevEnabled()) {
    initDevPanel(videoBg);
  }

  // 4) Pause animations when the tab is hidden
  const root = document.documentElement;
  const updateVisibility = () => root.classList.toggle('is-hidden', document.hidden);
  document.addEventListener('visibilitychange', updateVisibility);
  updateVisibility();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}