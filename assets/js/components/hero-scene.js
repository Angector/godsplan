/**
 * 3D Hero Scene controller:
 *  - Mouse-driven parallax (scene tilt)
 *  - Particle generation (random but stable per session)
 *  - Visibility-aware animation pausing
 */

export function initHeroScene() {
  const scene = document.getElementById('visual-scene');
  const particles = document.getElementById('visual-particles');
  if (!scene) return;

  generateParticles(particles);
  initParallax(scene);
  initVisibilityPause();
}

/* ---------- Particles ---------- */
function generateParticles(container) {
  if (!container) return;
  const count = 16;
  const fragment = document.createDocumentFragment();

  for (let i = 0; i < count; i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.style.setProperty('--x', `${Math.random() * 100}%`);
    p.style.setProperty('--y', `${Math.random() * 100}%`);
    p.style.setProperty('--size', `${1.5 + Math.random() * 2.5}px`);
    p.style.setProperty('--duration', `${10 + Math.random() * 10}s`);
    p.style.setProperty('--delay', `${-Math.random() * 20}s`);
    p.style.setProperty('--dx', `${(Math.random() - 0.5) * 40}px`);
    p.style.setProperty('--dy', `${-15 - Math.random() * 30}px`);
    fragment.appendChild(p);
  }

  container.appendChild(fragment);
}

/* ---------- Mouse Parallax ---------- */
function initParallax(scene) {
  // Skip on touch devices and reduced motion
  if (window.matchMedia('(pointer: coarse)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let raf = null;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;

  const MAX_TILT = 5; // degrees

  function onMove(e) {
    // Normalized -1..1
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    targetX = nx;
    targetY = ny;

    if (!raf) raf = requestAnimationFrame(update);
  }

  function update() {
    // Smooth interpolation
    currentX += (targetX - currentX) * 0.08;
    currentY += (targetY - currentY) * 0.08;

    scene.style.setProperty('--px', `${(currentX * MAX_TILT).toFixed(2)}deg`);
    scene.style.setProperty('--py', `${(currentY * -MAX_TILT).toFixed(2)}deg`);

    const settled =
      Math.abs(targetX - currentX) < 0.001 &&
      Math.abs(targetY - currentY) < 0.001;

    if (!settled) {
      raf = requestAnimationFrame(update);
    } else {
      raf = null;
    }
  }

  window.addEventListener('pointermove', onMove, { passive: true });

  // Cleanup on page hide
  window.addEventListener('pagehide', () => {
    window.removeEventListener('pointermove', onMove);
    if (raf) cancelAnimationFrame(raf);
  });
}

/* ---------- Pause when hidden ---------- */
function initVisibilityPause() {
  const root = document.documentElement;

  function update() {
    root.classList.toggle('is-hidden', document.hidden);
  }

  document.addEventListener('visibilitychange', update);
  update();
}