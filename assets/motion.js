/* Portfolio motion system: progressive enhancement, with reduced-motion support. */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Make the hero's "SCROLL TO EXPLORE" control reliable with Lenis or native scrolling.
  const scrollHint = document.querySelector('.scroll-hint[href^="#"]');
  if (scrollHint) {
    scrollHint.addEventListener('click', event => {
      const target = document.querySelector(scrollHint.getAttribute('href'));
      if (!target) return;
      event.preventDefault();
      history.replaceState(null, '', scrollHint.getAttribute('href'));
      if (window.__portfolioLenis) {
        window.__portfolioLenis.scrollTo(target, { offset: -84, duration: 1.05 });
      } else {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  }
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const lowPower = (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4);

  if (!window.gsap || !window.ScrollTrigger) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });

  let lenis = null;
  let tickerCallback = null;
  const splitInstances = [];
  const cleanups = [];

  const listen = (target, event, handler, options) => {
    target.addEventListener(event, handler, options);
    cleanups.push(() => target.removeEventListener(event, handler, options));
  };

  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({
      smoothWheel: true,
      syncTouch: false,
      wheelMultiplier: 0.9,
      touchMultiplier: 1,
      anchors: { offset: -84 }
    });
    window.__portfolioLenis = lenis;\n    lenis.on('scroll', ScrollTrigger.update);
    tickerCallback = time => lenis.raf(time * 1000);
    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const scrollToHash = () => {
      if (!location.hash) return;
      const target = document.querySelector(location.hash);
      if (target) lenis.scrollTo(target, { offset: -84, duration: 1.05 });
    };
    listen(window, 'hashchange', scrollToHash);
    listen(window, 'pageshow', () => ScrollTrigger.refresh());
    if (location.hash) requestAnimationFrame(scrollToHash);
  }

  if (reduceMotion) {
    document.documentElement.classList.add('motion-reduced');
    return;
  }

  document.documentElement.classList.add('motion-enhanced');

  // Hero name: restrained character rise, preserving the existing type styling.
  const heroLines = [...document.querySelectorAll('.hero h1 .name-row')];
  if (window.SplitType && heroLines.length) {
    heroLines.forEach(line => {
      const split = new SplitType(line, { types: 'chars', tagName: 'span' });
      splitInstances.push(split);
      gsap.set(split.chars, { yPercent: 115, autoAlpha: 0 });
    });
    const heroChars = heroLines.flatMap(line => [...line.querySelectorAll('.char')]);
    gsap.to(heroChars, {
      yPercent: 0,
      autoAlpha: 1,
      duration: 0.9,
      stagger: { each: 0.025, from: 'start' },
      delay: 0.12,
      clearProps: 'transform,opacity,visibility'
    });
  } else {
    gsap.from('.hero h1 .name-row', {
      yPercent: 45,
      autoAlpha: 0,
      duration: 1,
      stagger: 0.12,
      delay: 0.12
    });
  }

  gsap.from(['.hero .hello', '.hero .hero-sub', '.hero .hero-cta'], {
    y: 22,
    autoAlpha: 0,
    duration: 0.75,
    stagger: 0.12,
    delay: 0.28,
    clearProps: 'transform,opacity,visibility'
  });

  // Section titles reveal by word; body text remains untouched.
  document.querySelectorAll('.section > h2').forEach(heading => {
    if (window.SplitType) {
      const split = new SplitType(heading, { types: 'words', tagName: 'span' });
      splitInstances.push(split);
      gsap.from(split.words, {
        yPercent: 65,
        autoAlpha: 0,
        duration: 0.72,
        stagger: 0.065,
        scrollTrigger: { trigger: heading, start: 'top 86%', once: true },
        clearProps: 'transform,opacity,visibility'
      });
    } else {
      gsap.from(heading, {
        y: 24,
        autoAlpha: 0,
        duration: 0.8,
        scrollTrigger: { trigger: heading, start: 'top 86%', once: true }
      });
    }
  });

  document.querySelectorAll('.about-txt p, .section-lead, .side-card, .skill-col, .education-list article, .creative-card, .contact-panel, .film-panel').forEach((element, index) => {
    gsap.from(element, {
      y: 26,
      autoAlpha: 0,
      duration: 0.78,
      delay: (index % 3) * 0.045,
      scrollTrigger: { trigger: element, start: 'top 91%', once: true },
      clearProps: 'transform,opacity,visibility'
    });
  });

  // Project cards and artwork reveal without changing their source or dimensions.
  document.querySelectorAll('.work-card').forEach((card, index) => {
    gsap.from(card, {
      y: 32,
      autoAlpha: 0,
      duration: 0.85,
      delay: index * 0.12,
      scrollTrigger: { trigger: card, start: 'top 88%', once: true },
      clearProps: 'transform,opacity,visibility'
    });

    const image = card.querySelector('.work-image img');
    if (image) {
      gsap.fromTo(image,
        { clipPath: 'inset(0 0 100% 0 round 13px)', scale: 1.06 },
        {
          clipPath: 'inset(0 0 0% 0 round 13px)',
          scale: 1,
          duration: 1.1,
          ease: 'power2.inOut',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true },
          clearProps: 'clipPath,transform'
        }
      );
      const onEnter = () => gsap.to(image, { scale: 1.045, duration: 0.45, overwrite: 'auto' });
      const onLeave = () => gsap.to(image, { scale: 1, duration: 0.55, overwrite: 'auto' });
      listen(card, 'mouseenter', onEnter);
      listen(card, 'mouseleave', onLeave);
    }
  });


  // Perceived 3D: desktop-only card tilt, pointer lighting and independent hero parallax.
  // GSAP quickTo provides eased interpolation without a custom animation loop.
  if (!coarsePointer && !lowPower) {
    const cards = [...document.querySelectorAll('.work-card')];
    cards.forEach(card => {
      gsap.set(card, { transformPerspective: 900, transformStyle: 'preserve-3d', transformOrigin: 'center center' });
      const rotateXTo = gsap.quickTo(card, 'rotationX', { duration: 0.42, ease: 'power3.out' });
      const rotateYTo = gsap.quickTo(card, 'rotationY', { duration: 0.42, ease: 'power3.out' });
      const lightXTo = gsap.quickTo(card, '--pointer-x', { duration: 0.28, ease: 'power2.out' });
      const lightYTo = gsap.quickTo(card, '--pointer-y', { duration: 0.28, ease: 'power2.out' });
      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        rotateXTo((0.5 - y) * 7);
        rotateYTo((x - 0.5) * 8);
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
      const layers = card.querySelectorAll('.work-image, .work-meta, h3, p, .work-link');
      layers.forEach((layer, index) => gsap.set(layer, { z: index === 0 ? 18 : 12 }));
      gsap.fromTo(card,
        { rotationX: 4, y: 24, scale: 0.985, autoAlpha: 0 },
        { rotationX: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.85,
          ease: 'power3.out', clearProps: 'opacity,visibility',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true } }
      );
    });

    const hero = document.querySelector('.hero');
    if (hero) {
      [
        { selector: '.hello', strength: 4 },
        { selector: '.hero h1', strength: 7 },
        { selector: '.hero-sub', strength: 10 },
        { selector: '.hero-cta', strength: 13 }
      ].forEach(({ selector, strength }) => {
        const element = hero.querySelector(selector);
        if (!element) return;
        const xTo = gsap.quickTo(element, 'x', { duration: 0.8, ease: 'power2.out' });
        const yTo = gsap.quickTo(element, 'y', { duration: 0.8, ease: 'power2.out' });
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

  // Subtle depth on selected existing elements, not on the page layout.
  if (!coarsePointer && !lowPower) {
    const heroInner = document.querySelector('.hero-inner');
    if (heroInner) {
      gsap.to(heroInner, {
        y: -34,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7 }
      });
    }
    document.querySelectorAll('.about-side .side-card').forEach((card, index) => {
      gsap.to(card, {
        y: index % 2 ? -9 : 7,
        ease: 'none',
        scrollTrigger: { trigger: '.about-grid', start: 'top bottom', end: 'bottom top', scrub: 1 }
      });
    });
  }

  // Extra depth for the existing creative, social and poster surfaces.
  if (!coarsePointer && !lowPower) {
    document.querySelectorAll('.creative-card, .social-card').forEach(card => {
      gsap.set(card, { transformPerspective: 1100, transformStyle: 'preserve-3d' });
      const rx = gsap.quickTo(card, 'rotationX', { duration: 0.48, ease: 'power3.out' });
      const ry = gsap.quickTo(card, 'rotationY', { duration: 0.48, ease: 'power3.out' });
      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        rx((0.5 - y) * 3.2);
        ry((x - 0.5) * 4.2);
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

    // The poster artwork stays fully contained; only its presentation gains depth.
    document.querySelectorAll('.kira-slide').forEach(slide => {
      const img = slide.querySelector('img');
      if (!img) return;
      gsap.set(img, { transformPerspective: 900, transformOrigin: '50% 50%' });
      const xTo = gsap.quickTo(img, 'rotationY', { duration: 0.5, ease: 'power2.out' });
      const yTo = gsap.quickTo(img, 'rotationX', { duration: 0.5, ease: 'power2.out' });
      const move = event => {
        if (event.pointerType && event.pointerType !== 'mouse') return;
        const rect = slide.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        xTo((x - 0.5) * 3.5);
        yTo((0.5 - y) * 2.5);
      };
      const reset = () => { xTo(0); yTo(0); };
      listen(slide, 'pointermove', move);
      listen(slide, 'pointerleave', reset);
      listen(slide, 'pointercancel', reset);
    });
  }

  // Magnetic movement only on fine-pointer desktop devices.
  if (!coarsePointer && !lowPower) {
    document.querySelectorAll('.hero-cta .btn, .contact-row .btn').forEach(button => {
      const xTo = gsap.quickTo(button, 'x', { duration: 0.35, ease: 'power3.out' });
      const yTo = gsap.quickTo(button, 'y', { duration: 0.35, ease: 'power3.out' });
      const move = event => {
        const rect = button.getBoundingClientRect();
        xTo((event.clientX - rect.left - rect.width / 2) * 0.12);
        yTo((event.clientY - rect.top - rect.height / 2) * 0.12);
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

  // Dispose observers, listeners, Lenis and SplitType wrappers on page exit.
  listen(window, 'pagehide', () => {
    cleanups.forEach(cleanup => cleanup());
    if (tickerCallback) gsap.ticker.remove(tickerCallback);
    if (lenis) lenis.destroy();\n    if (window.__portfolioLenis === lenis) delete window.__portfolioLenis;
    splitInstances.forEach(instance => instance.revert());
    ScrollTrigger.getAll().forEach(trigger => trigger.kill());
  }, { once: true });
})();