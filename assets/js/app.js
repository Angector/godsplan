/**
 * Application entry point for the authentication page.
 * Bootstraps video background, auth UI and (optionally) the dev panel.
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
  // 1) Video background
  const bgContainer = document.getElementById('video-background');
  const videoBg = createVideoBackground(bgContainer, {
    defaultUrl: CONFIG.auth.defaultVideoUrl,
  });

  // 2) Authentication UI
  initAuth(CONFIG);

  // 3) Dev panel (hidden for normal visitors)
  if (isDevEnabled()) {
    initDevPanel(videoBg);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}