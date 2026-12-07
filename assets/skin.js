/* BySharon interface layer: scroll progress, active navigation, pointer
   lighting and the draggable 3D lanyard. Independent of GSAP so the
   interface still responds if an animation CDN is unavailable. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Scroll progress ---------- */
  const bar = document.getElementById('scroll-progress');
  let frame = 0;
  const paint = () => {
    frame = 0;
    if (!bar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  };
  const queue = () => { if (!frame) frame = requestAnimationFrame(paint); };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  paint();

  /* ---------- Active section in the navigation ---------- */
  const navLinks = Array.from(document.querySelectorAll('.nav-links > a[href^="#"]'));
  if (navLinks.length && 'IntersectionObserver' in window) {
    const sections = new Map();
    navLinks.forEach(link => {
      let target = null;
      try { target = document.querySelector(new URL(link.href, location.href).hash); } catch (error) { target = null; }
      if (target) sections.set(target, link);
    });

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const link = sections.get(entry.target);
        if (!link || !entry.isIntersecting) return;
        navLinks.forEach(item => item.classList.toggle('is-active', item === link));
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach((_, section) => observer.observe(section));
  }

  /* ---------- Pointer lighting on flat surfaces ---------- */
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.skill-col, .education-list article').forEach(surface => {
      surface.addEventListener('pointermove', event => {
        const rect = surface.getBoundingClientRect();
        surface.style.setProperty('--shine-x', ((event.clientX - rect.left) / rect.width * 100).toFixed(1) + '%');
        surface.style.setProperty('--shine-y', ((event.clientY - rect.top) / rect.height * 100).toFixed(1) + '%');
      }, { passive: true });
    });
  }

  /* ---------- 3D lanyard ---------- */
  const lanyard = document.getElementById('lanyard');
  const swing = lanyard && lanyard.querySelector('.lanyard-swing');
  const card = lanyard && lanyard.querySelector('.lanyard-card');
  if (!lanyard || !swing || !card) return;

  if (reduceMotion) {
    swing.style.transform = 'rotate(-6deg)';
    return;
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let angle = -7;
  let velocity = 0;
  let dragging = false;
  let startX = 0;
  let startAngle = -7;
  let lastX = 0;
  let lastTime = 0;
  let dragVelocity = 0;
  let tiltX = 0;
  let tiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;

  const onPointerDown = event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    dragging = true;
    startX = event.clientX;
    startAngle = angle;
    lastX = event.clientX;
    lastTime = performance.now();
    dragVelocity = 0;
    if (card.setPointerCapture) {
      try { card.setPointerCapture(event.pointerId); } catch (error) { /* pointer may already be gone */ }
    }
  };

  const onPointerMove = event => {
    if (!dragging) return;
    angle = clamp(startAngle + (event.clientX - startX) * 0.32, -46, 38);
    const now = performance.now();
    const delta = Math.max(16, now - lastTime);
    dragVelocity = ((event.clientX - lastX) / delta) * 16 * 0.3;
    lastX = event.clientX;
    lastTime = now;
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    velocity = clamp(dragVelocity, -9, 9);
  };

  const onCardMove = event => {
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    targetTiltY = clamp((x - 0.5) * 22, -18, 18);
    targetTiltX = clamp((0.5 - y) * 18, -14, 14);
    card.style.setProperty('--shine-x', (x * 100).toFixed(1) + '%');
    card.style.setProperty('--shine-y', (y * 100).toFixed(1) + '%');
  };

  const resetTilt = () => {
    if (dragging) return;
    targetTiltX = 0;
    targetTiltY = 0;
  };

  const tick = time => {
    if (!dragging) {
      const rest = -7 + Math.sin(time / 1700) * 2.4;
      velocity += (rest - angle) * 0.045;
      velocity *= 0.9;
      angle = clamp(angle + velocity, -50, 42);
    }

    tiltX += (targetTiltX - tiltX) * 0.11;
    tiltY += (targetTiltY - tiltY) * 0.11;

    swing.style.transform = 'rotate(' + angle.toFixed(3) + 'deg)';
    card.style.setProperty('--tilt-x', tiltX.toFixed(2) + 'deg');
    card.style.setProperty('--tilt-y', tiltY.toFixed(2) + 'deg');

    requestAnimationFrame(tick);
  };

  card.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  lanyard.addEventListener('pointermove', onCardMove, { passive: true });
  lanyard.addEventListener('pointerleave', resetTilt);

  window.addEventListener('pagehide', () => {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('scroll', queue);
    window.removeEventListener('resize', queue);
  }, { once: true });

  requestAnimationFrame(tick);
})();
