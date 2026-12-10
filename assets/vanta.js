/* Vanta.js NET field behind the hero, loaded on demand.
   three.js + Vanta are fetched only when the field can be seen: wide screen,
   dark theme, motion allowed, no Save-Data. The rest of the site never waits
   for them, and the hero keeps its normal gradient if loading fails. */
(() => {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const THREE_SRC = 'https://cdn.jsdelivr.net/npm/three@0.134.0/build/three.min.js';
  const NET_SRC = 'https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.net.min.js';
  const reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection && navigator.connection.saveData;

  const host = document.createElement('div');
  host.className = 'vanta-hero';
  host.setAttribute('aria-hidden', 'true');
  hero.prepend(host);

  let effect = null;
  let loading = false;

  const isLight = () => document.documentElement.dataset.theme === 'light';
  const allowed = () => !reduceQuery.matches && !isLight() && !saveData && window.innerWidth >= 760;

  const loadScript = src => new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => reject(new Error('Failed to load ' + src));
    document.head.appendChild(script);
  });

  async function start() {
    if (effect || loading || !allowed()) return;
    loading = true;
    try {
      if (!window.THREE) await loadScript(THREE_SRC);
      if (!window.VANTA || !window.VANTA.NET) await loadScript(NET_SRC);
      if (effect || !allowed()) { loading = false; return; }

      effect = window.VANTA.NET({
        el: host,
        THREE: window.THREE,
        mouseControls: true,
        touchControls: false,
        gyroControls: false,
        minHeight: 240,
        minWidth: 240,
        scale: 1,
        scaleMobile: 1,
        color: 0xc8f542,
        backgroundColor: 0x07070a,
        points: 6,
        maxDistance: 20,
        spacing: 26,
        showDots: true
      });
      host.classList.add('is-live');
    } catch (error) {
      host.remove();
      console.warn('Vanta hero background skipped:', error.message);
    }
    loading = false;
  }

  function stop() {
    if (effect) {
      effect.destroy();
      effect = null;
    }
    host.classList.remove('is-live');
  }

  const refresh = () => (allowed() ? start() : stop());

  if (reduceQuery.addEventListener) reduceQuery.addEventListener('change', refresh);
  new MutationObserver(refresh).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme']
  });
  window.addEventListener('resize', () => { if (effect && window.innerWidth < 760) stop(); }, { passive: true });

  const boot = () => {
    if (window.requestIdleCallback) window.requestIdleCallback(() => start(), { timeout: 2500 });
    else setTimeout(start, 800);
  };

  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot, { once: true });
})();
