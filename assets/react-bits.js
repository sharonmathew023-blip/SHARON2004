/* React Bits, written for this static site.
   RotatingText  — the hero role line cycles its phrases.
   ClickSpark    — a short spark burst at the pointer on every press.
   Magnet        — buttons lean a little towards the pointer.
   React Bits ships as React components; these are the same effects in plain
   JavaScript so the site keeps no build step. Text and links work without it. */
(() => {
  const doc = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (reduceMotion) return;
  doc.classList.add('bits-enhanced');

  /* ---------- RotatingText ---------- */
  const rotator = document.querySelector('.rotator');
  if (rotator) {
    const phrases = rotator.textContent.split('·').map(word => word.trim()).filter(Boolean);

    if (phrases.length > 1) {
      rotator.textContent = '';

      const track = document.createElement('span');
      track.className = 'rt-track';

      const word = document.createElement('span');
      word.className = 'rt-word';
      word.textContent = phrases[0];

      track.appendChild(word);
      rotator.appendChild(track);

      let index = 0;
      let timer = null;

      const next = () => {
        word.classList.add('is-out');
        setTimeout(() => {
          index = (index + 1) % phrases.length;
          word.textContent = phrases[index];
          word.classList.remove('is-out');
          word.classList.add('is-in');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => word.classList.remove('is-in'));
          });
        }, 400);
      };

      const start = () => {
        if (timer || document.hidden) return;
        timer = setInterval(next, 3200);
      };
      const stop = () => {
        clearInterval(timer);
        timer = null;
      };

      document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
      start();
    }
  }

  /* ---------- ClickSpark ---------- */
  const canvas = document.createElement('canvas');
  canvas.className = 'click-spark';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  const colors = ['#c8f542', '#8b7bff', '#f4f2ec'];
  let sparks = [];
  let frame = null;

  const sizeCanvas = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas, { passive: true });

  const draw = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    sparks = sparks.filter(spark => spark.life > 0);

    sparks.forEach(spark => {
      spark.life -= 0.05;
      spark.x += Math.cos(spark.angle) * spark.speed;
      spark.y += Math.sin(spark.angle) * spark.speed;
      spark.speed *= 0.94;

      ctx.globalAlpha = Math.max(0, spark.life);
      ctx.strokeStyle = spark.color;
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spark.x, spark.y);
      ctx.lineTo(spark.x - Math.cos(spark.angle) * 9, spark.y - Math.sin(spark.angle) * 9);
      ctx.stroke();
    });

    ctx.globalAlpha = 1;
    frame = sparks.length ? requestAnimationFrame(draw) : null;
  };

  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;

    for (let i = 0; i < 10; i += 1) {
      sparks.push({
        x: event.clientX,
        y: event.clientY,
        angle: (Math.PI * 2 * i) / 10 + Math.random() * 0.4,
        speed: 2.2 + Math.random() * 2.6,
        life: 1,
        color: colors[i % colors.length]
      });
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }, { passive: true });

  /* ---------- Magnet ---------- */
  if (!finePointer) return;

  document.querySelectorAll('.btn, .logo, .theme-toggle').forEach(element => {
    let queued = null;

    const move = event => {
      const rect = element.getBoundingClientRect();
      const offsetX = event.clientX - (rect.left + rect.width / 2);
      const offsetY = event.clientY - (rect.top + rect.height / 2);

      if (queued) cancelAnimationFrame(queued);
      queued = requestAnimationFrame(() => {
        element.style.setProperty('--magnet-x', (offsetX * 0.22).toFixed(1) + 'px');
        element.style.setProperty('--magnet-y', (offsetY * 0.3).toFixed(1) + 'px');
      });
    };

    const reset = () => {
      if (queued) cancelAnimationFrame(queued);
      queued = null;
      element.style.setProperty('--magnet-x', '0px');
      element.style.setProperty('--magnet-y', '0px');
    };

    element.addEventListener('pointermove', move, { passive: true });
    element.addEventListener('pointerleave', reset);
    element.addEventListener('pointercancel', reset);
    element.addEventListener('blur', reset);
  });
})();
