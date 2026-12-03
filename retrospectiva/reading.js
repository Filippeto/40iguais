(()=>{
 const ids=['scene','next','paris','duplas','linhas','maria','futuro','outros','match'];
 const forward=['start','toParis','toDuplas','toLinhas','toMaria','toFuturo','toOutros','toMatch','openArcade'];
 const backward=[null,'back','backRio','backParis','backDuplas','backFromMaria','backLinhas','backFuturo','backOutros'];
 const pages=ids.map(id=>document.getElementById(id)),arcade=document.getElementById('arcade'),root=document.documentElement;
 const mobile=matchMedia('(max-width:760px)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const interactive='button,a,input,select,textarea,[contenteditable],.paris-court,.racket-game';
 let lock=false,observer=null,frame=0,scrollMode=false,parisPlaying=false,mobileCurrent=null;
 const progress=document.createElement('div');progress.className='scroll-reading-progress';progress.setAttribute('aria-hidden','true');
 const fill=document.createElement('i');progress.append(fill);document.body.prepend(progress);
 const cta=document.createElement('a');cta.href='#next';cta.className='scroll-cover-cta';cta.innerHTML='Explore a retrospectiva <span aria-hidden="true">↓</span>';
 document.querySelector('.scene .intro').append(cta);
 cta.addEventListener('click',e=>{e.preventDefault();pages[1].scrollIntoView({behavior:reduced.matches?'instant':'smooth'});pages[1].querySelector('h2').focus({preventScroll:true})});
 pages.forEach((p,i)=>{
   const footer=p.querySelector(':scope > footer');
   [backward[i],i===0?null:forward[i]].forEach(id=>{const e=document.getElementById(id);if(e&&footer?.contains(e))e.classList.add('reading-old-nav')});
 });
 function desktopCurrent(){return pages.findIndex((p,i)=>i===0?!p.hidden:p.classList.contains('visible'))}
 function visiblePage(){
   const y=innerHeight*.4;
   const candidates=[...pages,...(arcade.classList.contains('visible')?[arcade]:[])];
   return candidates.find(p=>{const r=p.getBoundingClientRect();return r.top<=y&&r.bottom>y})||candidates.reduce((best,p)=>Math.abs(p.getBoundingClientRect().top-y)<Math.abs(best.getBoundingClientRect().top-y)?p:best,candidates[0]);
 }
 function update(){
   frame=0;if(!scrollMode)return;mobileCurrent=visiblePage();
   const total=Math.max(1,scrollY+pages.at(-1).getBoundingClientRect().bottom-innerHeight);
   fill.style.transform='scaleX('+Math.min(1,Math.max(0,scrollY/total))+')';
   const paris=pages[2].getBoundingClientRect(),on=paris.top<innerHeight*.8&&paris.bottom>innerHeight*.2;
   if(on&&!parisPlaying){parisPlaying=true;if(!pages[2].dataset.scrollPlayed){pages[2].dataset.scrollPlayed='true';document.dispatchEvent(new Event('scroll-paris-enter'))}}
   if(!on&&parisPlaying){parisPlaying=false;document.dispatchEvent(new Event('scroll-paris-leave'))}
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 function enter(){
   const previous=arcade.classList.contains('visible')?arcade:pages[Math.max(0,desktopCurrent())];
   scrollMode=true;mobileCurrent=previous;root.classList.add('mobile-scroll');
   pages[0].hidden=false;pages[0].classList.remove('exit');
   pages.forEach((p,i)=>{p.inert=false;if(i>0){p.classList.remove('visible');delete p.dataset.scrollPlayed}});
   if('IntersectionObserver' in window){
     observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer?.unobserve(e.target)}}),{threshold:0,rootMargin:'0px 0px -12% 0px'});
     pages.slice(1).forEach(p=>observer.observe(p));
   }else pages.slice(1).forEach(p=>p.classList.add('visible'));
   previous.scrollIntoView({behavior:'instant'});schedule();
 }
 function leave(){
   const current=mobileCurrent||pages[0];
   scrollMode=false;root.classList.remove('mobile-scroll');observer?.disconnect();observer=null;parisPlaying=false;
   document.dispatchEvent(new Event('scroll-paris-leave'));
   pages.forEach((p,i)=>{p.inert=i!==0&&p!==current;if(i===0)p.hidden=p!==current;else p.classList.toggle('visible',p===current)});
   arcade.classList.toggle('visible',current===arcade);arcade.inert=current!==arcade;
   window.scrollTo(0,0);
   if(current===pages[2])document.dispatchEvent(new Event('scroll-paris-enter'));
   if(current===pages[0]&&document.getElementById("start").disabled&&pages[0].classList.contains("ready")){document.getElementById("start").disabled=false;document.getElementById("coverArcade").disabled=false}if(current!==pages[0])current.querySelector('h2')?.focus({preventScroll:true});
 }
 function sync(){if(mobile.matches&&!scrollMode)enter();else if(!mobile.matches&&scrollMode)leave()}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);mobile.addEventListener('change',sync);
 document.addEventListener('keydown',e=>{
   if(scrollMode||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.target.closest(interactive)||lock)return;
   if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
   const i=desktopCurrent(),target=document.getElementById((e.key==='ArrowRight'?forward:backward)[i]);
   if(i<0||!target||target.disabled)return;lock=true;e.preventDefault();target.click();setTimeout(()=>{lock=false},i===0&&!reduced.matches?700:280);
 });
 sync();
})();
