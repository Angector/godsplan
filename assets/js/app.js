/**
 * Application entry point for the authentication page.
 *
 * Responsibilities:
 *  - Bootstrap the video background (with crop support)
 *  - Initialize the 3D hero scene (parallax + particles + visibility pause)
 *  - Initialize the authentication UI (forms, validation, view switching)
 *  - Optionally initialize the dev panel (only in dev mode)
 */

import { CONFIG } from './config.js';
import { createVideoBackground } from './components/video-background.js';
import { initDevPanel } from './components/dev-panel.js';
import { initHeroScene } from './components/hero-scene.js';
import { initAuth } from './pages/auth.js';

/**
 * Dev panel is enabled when:
 *  - CONFIG.devMode is true, OR
 *  - the URL contains ?dev=1
 */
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
  // 1) Video background (with crop support for letterboxed sources)
  const bgContainer = document.getElementById('video-background');
  const videoBg = createVideoBackground(bgContainer, {
    defaultUrl: CONFIG.auth.defaultVideoUrl,
    defaultCrop: CONFIG.auth.videoCrop,
  });

  // 2) 3D hero scene — mouse parallax, particles, visibility-aware pausing
  initHeroScene();

  // 3) Authentication UI — forms, validation, view switching
  initAuth(CONFIG);

  // 4) Dev panel — only for developers
  if (isDevEnabled()) {
    initDevPanel(videoBg);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}