/* Project cards navigate directly through their anchor hrefs. */

/* @_kira.gfx poster slideshow */
document.querySelectorAll('[data-slideshow]').forEach(slideshow=>{
 const slides=[...slideshow.querySelectorAll('.kira-slide')];
 const dots=[...slideshow.querySelectorAll('.kira-slide-dots button')];
 const prev=slideshow.querySelector('.kira-prev');
 const next=slideshow.querySelector('.kira-next');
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
 function start(){stop();if(!reduced&&!document.hidden&&!slideshow.matches(':hover')&&!slideshow.contains(document.activeElement))timer=setInterval(()=>show(active+1),5000)}
 prev.addEventListener('click',()=>{show(active-1);start()});
 next.addEventListener('click',()=>{show(active+1);start()});
 dots.forEach((dot,i)=>dot.addEventListener('click',()=>{show(i);start()}));
 slideshow.addEventListener('mouseenter',stop);
 slideshow.addEventListener('mouseleave',start);
 slideshow.addEventListener('focusin',stop);
 slideshow.addEventListener('focusout',()=>setTimeout(start,0));
 slideshow.addEventListener('touchstart',e=>{startX=e.changedTouches[0].clientX},{passive:true});
 slideshow.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>45){show(active+(dx<0?1:-1));start()}},{passive:true});
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 show(0);start();
});
