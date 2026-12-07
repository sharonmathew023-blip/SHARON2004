/* BySharon motion system — GSAP · ScrollTrigger · Lenis · SplitType.
   Progressive enhancement: the page stays fully readable without JS or with
   reduced motion, and every effect is skipped on coarse pointers / low power. */
(() => {
  const doc = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

  if (reduceMotion) { doc.classList.add('motion-reduced'); return; }
  if (!window.gsap || !window.ScrollTrigger) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out', duration: 0.9 });

  const splitInstances = [];
  const cleanups = [];
  const listen = (target, event, handler, options) => {
    if (!target) return;
    target.addEventListener(event, handler, options);
    cleanups.push(() => target.removeEventListener(event, handler, options));
  };

  /* ---------- Smooth scrolling ---------- */
  let lenis = null;
  let tickerCallback = null;
  if (window.Lenis) {
    lenis = new window.Lenis({
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      anchors: { offset: -96 }
    });
    window.__portfolioLenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    tickerCallback = time => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const scrollToHash = () => {
      if (!location.hash || location.hash.length < 2) return;
      let target = null;
      try { target = document.querySelector(location.hash); } catch (error) { target = null; }
      if (target) lenis.scrollTo(target, { offset: -96, duration: 1.05 });
    };
    listen(window, 'hashchange', scrollToHash);
    listen(window, 'pageshow', () => ScrollTrigger.refresh());
    if (location.hash) requestAnimationFrame(scrollToHash);
  }

  doc.classList.add('motion-enhanced');

  /* ---------- Hero name: character rise ---------- */
  const heroLines = Array.from(document.querySelectorAll('.hero h1 .name-row'));
  if (window.SplitType && heroLines.length) {
    heroLines.forEach(line => {
      splitInstances.push(new window.SplitType(line, { types: 'chars', tagName: 'span' }));
      const chars = Array.from(line.querySelectorAll('.char'));
      if (chars.length) chars[chars.length - 1].classList.add('is-lime');
      gsap.set(chars, { yPercent: 118, autoAlpha: 0 });
    });
    const heroChars = heroLines.flatMap(line => Array.from(line.querySelectorAll('.char')));
    gsap.to(heroChars, {
      yPercent: 0,
      autoAlpha: 1,
      duration: 1,
      stagger: { each: 0.026, from: 'start' },
      delay: 0.18,
      clearProps: 'transform,opacity,visibility'
    });
  } else {
    gsap.from(heroLines, { yPercent: 40, autoAlpha: 0, duration: 1, stagger: 0.12, delay: 0.15 });
  }

  gsap.from(['.hero .hello', '.hero .hero-sub', '.hero .hero-cta', '.lanyard'], {
    y: 26,
    autoAlpha: 0,
    duration: 0.85,
    stagger: 0.1,
    delay: 0.3,
    clearProps: 'transform,opacity,visibility'
  });

  /* ---------- Word-splitting that preserves inline elements ---------- */
  const splitWords = element => {
    if (!element || element.dataset.splitReady === '1') return [];
    const words = [];
    const walk = node => {
      Array.from(node.childNodes).forEach(child => {
        if (child.nodeType === 3) {
          const text = child.textContent;
          if (!text.trim()) return;
          const fragment = document.createDocumentFragment();
          text.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (!part.trim()) { fragment.appendChild(document.createTextNode(part)); return; }
            const outer = document.createElement('span');
            outer.className = 'word';
            const inner = document.createElement('span');
            inner.className = 'word-in';
            inner.textContent = part;
            outer.appendChild(inner);
            fragment.appendChild(outer);
            words.push(inner);
          });
          child.replaceWith(fragment);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    };
    walk(element);
    element.dataset.splitReady = '1';
    return words;
  };

  /* ---------- Section headings and leads ---------- */
  document.querySelectorAll('.section > h2, .film-panel h2, .contact-panel h3').forEach(heading => {
    const words = splitWords(heading);
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 112,
      autoAlpha: 0,
      duration: 0.95,
      ease: 'power4.out',
      stagger: 0.05,
      scrollTrigger: { trigger: heading, start: 'top 88%', once: true }
    });
  });

  document.querySelectorAll('.section-lead').forEach(lead => {
    const words = splitWords(lead);
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 105,
      autoAlpha: 0,
      duration: 0.8,
      stagger: 0.012,
      scrollTrigger: { trigger: lead, start: 'top 92%', once: true }
    });
  });

  /* ---------- Section rules draw in with the scroll ---------- */
  document.querySelectorAll('.section').forEach(section => {
    gsap.fromTo(section,
      { '--line-scale': 0 },
      {
        '--line-scale': 1,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top 96%', end: 'top 55%', scrub: true }
      }
    );
  });

  /* ---------- Content reveals ---------- */
  const revealTargets = [
    '.about-txt p', '.side-card', '.skill-col', '.education-list article',
    '.creative-card', '.contact-panel', '.film-panel', '.social-card',
    '.playlist-links', '.contact-row'
  ].join(',');

  document.querySelectorAll(revealTargets).forEach((element, index) => {
    gsap.from(element, {
      y: 30,
      autoAlpha: 0,
      duration: 0.85,
      delay: (index % 3) * 0.05,
      scrollTrigger: { trigger: element, start: 'top 92%', once: true },
      clearProps: 'transform,opacity,visibility'
    });
  });

  /* ---------- Project showcase ---------- */
  document.querySelectorAll('.work-card').forEach((card, index) => {
    const image = card.querySelector('.work-image');

    gsap.from(card, {
      y: 46,
      autoAlpha: 0,
      duration: 1,
      delay: index * 0.1,
      scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      clearProps: 'opacity,visibility'
    });

    if (!image) return;

    gsap.fromTo(image,
      { clipPath: 'inset(0 0 100% 0 round 14px)' },
      {
        clipPath: 'inset(0 0 0% 0 round 14px)',
        duration: 1.2,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: card, start: 'top 88%', once: true }
      }
    );

    if (!coarsePointer && !lowPower) {
      gsap.fromTo(image,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true }
        }
      );
    }
  });

  document.querySelectorAll('.kira-slideshow').forEach(slideshow => {
    gsap.fromTo(slideshow,
      { clipPath: 'inset(0 0 100% 0 round 16px)', y: 24 },
      {
        clipPath: 'inset(0 0 0% 0 round 16px)',
        y: 0,
        duration: 1.15,
        ease: 'power3.inOut',
        scrollTrigger: { trigger: slideshow, start: 'top 90%', once: true }
      }
    );
  });

  /* ---------- Perceived depth: card tilt and pointer lighting ---------- */
  if (!coarsePointer && !lowPower) {
    document.querySelectorAll('.work-card').forEach(card => {
      gsap.set(card, { transformPerspective: 1000, transformStyle: 'preserve-3d', transformOrigin: 'center center' });
      const rotateXTo = gsap.quickTo(card, 'rotationX', { duration: 0.5, ease: 'power3.out' });
      const rotateYTo = gsap.quickTo(card, 'rotationY', { duration: 0.5, ease: 'power3.out' });
      const lightXTo = gsap.quickTo(card, '--pointer-x', { duration: 0.3, ease: 'power2.out' });
      const lightYTo = gsap.quickTo(card, '--pointer-y', { duration: 0.3, ease: 'power2.out' });

      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        rotateXTo((0.5 - y) * 6);
        rotateYTo((x - 0.5) * 7);
        lightXTo(x * 100 + '%');
        lightYTo(y * 100 + '%');
      };
      const reset = () => {
        rotateXTo(0); rotateYTo(0);
        lightXTo('50%'); lightYTo('50%');
      };

      listen(card, 'pointermove', move);
      listen(card, 'pointerleave', reset);
      listen(card, 'pointercancel', reset);
    });

    document.querySelectorAll('.creative-card, .social-card').forEach(card => {
      gsap.set(card, { transformPerspective: 1200, transformStyle: 'preserve-3d' });
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.55, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.55, ease: 'power3.out' });

      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        rx((0.5 - y) * 3);
        ry((x - 0.5) * 4);
        card.style.setProperty('--surface-x', (x * 100) + '%');
        card.style.setProperty('--surface-y', (y * 100) + '%');
      };
      const reset = () => {
        rx(0); ry(0);
        card.style.setProperty('--surface-x', '50%');
        card.style.setProperty('--surface-y', '50%');
      };

      listen(card, 'pointermove', move);
      listen(card, 'pointerleave', reset);
      listen(card, 'pointercancel', reset);
    });

    /* Poster artwork keeps its proportions and gains only a light tilt. */
    document.querySelectorAll('.kira-slide').forEach(slide => {
      const image = slide.querySelector('img');
      if (!image) return;
      gsap.set(image, { transformPerspective: 900, transformOrigin: '50% 50%' });
      const xTo = gsap.quickTo(image, 'rotationY', { duration: 0.6, ease: 'power2.out' });
      const yTo = gsap.quickTo(image, 'rotationX', { duration: 0.6, ease: 'power2.out' });

      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = slide.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        xTo((x - 0.5) * 3.4);
        yTo((0.5 - y) * 2.4);
      };
      const reset = () => { xTo(0); yTo(0); };

      listen(slide, 'pointermove', move);
      listen(slide, 'pointerleave', reset);
      listen(slide, 'pointercancel', reset);
    });

    /* Hero pointer parallax: layers drift at different depths. */
    const hero = document.querySelector('.hero');
    if (hero) {
      [
        { selector: '.hello', strength: 5 },
        { selector: '.hero h1', strength: 9 },
        { selector: '.hero-sub', strength: 12 },
        { selector: '.hero-cta', strength: 15 },
        { selector: '.lanyard', strength: 7 }
      ].forEach(({ selector, strength }) => {
        const element = hero.querySelector(selector);
        if (!element) return;
        const xTo = gsap.quickTo(element, 'x', { duration: 0.9, ease: 'power2.out' });
        const yTo = gsap.quickTo(element, 'y', { duration: 0.9, ease: 'power2.out' });
        const move = event => {
          const rect = hero.getBoundingClientRect();
          if (event.clientY < rect.top || event.clientY > rect.bottom) return;
          xTo((event.clientX / window.innerWidth - 0.5) * strength);
          yTo((event.clientY / window.innerHeight - 0.5) * strength);
        };
        const reset = () => { xTo(0); yTo(0); };
        listen(hero, 'pointermove', move);
        listen(hero, 'pointerleave', reset);
      });
    }
  }

  /* ---------- Scroll depth ---------- */
  if (!coarsePointer && !lowPower) {
    const heroInner = document.querySelector('.hero-inner');
    if (heroInner) {
      gsap.to(heroInner, {
        y: -42,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7 }
      });
    }

    const heroTitle = document.querySelector('.hero h1');
    if (heroTitle) {
      gsap.to(heroTitle, {
        rotationX: -10,
        yPercent: -8,
        transformOrigin: '50% 100%',
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 }
      });
    }

    document.querySelectorAll('.about-side .side-card').forEach((card, index) => {
      gsap.to(card, {
        y: index % 2 ? -14 : 10,
        ease: 'none',
        scrollTrigger: { trigger: '.about-grid', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    });

    const marquee = document.querySelector('.marquee-track');
    if (marquee) {
      const loop = gsap.to(marquee, { xPercent: -50, duration: 38, ease: 'none', repeat: -1 });
      let boost = 1;
      ScrollTrigger.create({
        onUpdate: self => {
          boost = gsap.utils.clamp(1, 3.4, 1 + Math.abs(self.getVelocity()) / 1600);
        }
      });
      const smoothMarquee = () => {
        boost += (1 - boost) * 0.05;
        loop.timeScale(boost);
      };
      gsap.ticker.add(smoothMarquee);
      cleanups.push(() => gsap.ticker.remove(smoothMarquee));
    }
  }

  /* ---------- Magnetic buttons ---------- */
  if (!coarsePointer && !lowPower) {
    document.querySelectorAll('.hero-cta .btn, .contact-row .btn').forEach(button => {
      const xTo = gsap.quickTo(button, 'x', { duration: 0.4, ease: 'power3.out' });
      const yTo = gsap.quickTo(button, 'y', { duration: 0.4, ease: 'power3.out' });
      const move = event => {
        const rect = button.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.14);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.14);
      };
      const reset = () => { xTo(0); yTo(0); };
      listen(button, 'pointermove', move);
      listen(button, 'pointerleave', reset);
      listen(button, 'blur', reset);
    });
  }

  const refresh = () => ScrollTrigger.refresh();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  listen(window, 'load', refresh, { once: true });

  /* ---------- Teardown ---------- */
  listen(window, 'pagehide', () => {
    cleanups.forEach(cleanup => cleanup());
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    if (lenis) lenis.destroy();
    if (window.__portfolioLenis === lenis) delete window.__portfolioLenis;
    splitInstances.forEach(instance => instance.revert());
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  }, { once: true });
})();
