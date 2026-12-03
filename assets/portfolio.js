/* Project cards navigate directly through their anchor hrefs. */

/* @_kira.gfx poster slideshow: automatic rotation with accessible pause behaviour. */
document.querySelectorAll('[data-slideshow]').forEach(slideshow=>{
 const slides=[...slideshow.querySelectorAll('.kira-slide')];
 const dots=[...slideshow.querySelectorAll('.kira-slide-dots button')];
 if(slides.length<2)return;
 let active=0,timer=null,startX=0;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function show(index){
  active=(index+slides.length)%slides.length;
  slides.forEach((slide,i)=>{
   const on=i===active;
   slide.classList.toggle('is-active',on);
   slide.setAttribute('aria-hidden',String(!on));
   slide.tabIndex=on?0:-1;
  });
  dots.forEach((dot,i)=>{
   const on=i===active;
   dot.classList.toggle('is-active',on);
   dot.setAttribute('aria-pressed',String(on));
  });
 }
 function stop(){if(timer){clearInterval(timer);timer=null}}
 function start(){
  stop();
  if(!reduced&&!document.hidden&&!slideshow.matches(':hover')&&!slideshow.contains(document.activeElement)){
   timer=setInterval(()=>show(active+1),5000);
  }
 }
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);start()}));
 slideshow.addEventListener('mouseenter',stop);
 slideshow.addEventListener('mouseleave',start);
 slideshow.addEventListener('focusin',stop);
 slideshow.addEventListener('focusout',()=>setTimeout(start,0));
 slideshow.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX},{passive:true});
 slideshow.addEventListener('touchend',e=>{
  const dx=e.changedTouches[0].clientX-startX;
  if(Math.abs(dx)>45){show(active+(dx<0?1:-1));start()}
 },{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 show(0);
 start();
});


/* Eventide-inspired navigation direction and scroll-reactive hero orbit.
   Kept independent from GSAP so the effect still works if an animation CDN fails. */
(() => {
  const nav = document.querySelector('.nav');
  const hero = document.querySelector('.hero');
  const orbit = document.querySelector('.hero-orbit');
  if (!nav || !hero) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lastY = window.scrollY;
  let queued = false;
  let currentY = lastY;

  const update = () => {
    queued = false;
    const y = currentY;
    const delta = y - lastY;

    if (!reduceMotion && y > 150 && delta > 5 && !nav.contains(document.activeElement)) {
      nav.classList.add('nav-hidden');
    } else if (delta < -4 || y <= 90 || nav.contains(document.activeElement)) {
      nav.classList.remove('nav-hidden');
    }

    if (orbit && !reduceMotion) {
      const range = Math.max(1, hero.offsetHeight);
      const progress = Math.max(0, Math.min(1, y / range));
      orbit.style.setProperty('--hero-progress', progress.toFixed(3));
    }

    lastY = y;
  };

  const onScroll = () => {
    currentY = window.scrollY;
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('nav-hidden'));
  window.addEventListener('pagehide', () => window.removeEventListener('scroll', onScroll), { once: true });
  update();
})();
