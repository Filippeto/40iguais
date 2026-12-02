(()=>{
 const ids=['scene','next','paris','duplas','linhas','futuro','outros','match'];
 const forward=['start','toParis','toDuplas','toLinhas','toFuturo','toOutros','toMatch','openArcade'];
 const backward=[null,'back','backRio','backParis','backDuplas','backLinhas','backFuturo','backOutros'];
 const pages=ids.map(id=>document.getElementById(id));
 const mobile=matchMedia('(max-width:760px)'), reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const interactive='button,a,input,select,textarea,[contenteditable],.paris-court,.racket-game';
 let gesture=null, lock=false;
 function current(){return pages.findIndex((p,i)=>i===0?!p.hidden:p.classList.contains('visible'))}
 function turn(direction,animate=false){
   const i=current();if(i<0||lock)return false;
   const target=document.getElementById((direction>0?forward:backward)[i]);
   if(!target||target.disabled||i===7&&direction>0&&animate)return false;
   lock=true;target.click();
   if(animate&&!reduced.matches&&i!==0){const next=pages[current()];if(next&&next!==pages[i])next.animate([{transform:'translateX('+(direction*24)+'px)',opacity:.55},{transform:'translateX(0)',opacity:1}],{duration:260,easing:'cubic-bezier(.2,.7,.3,1)'})}
   setTimeout(()=>{lock=false},i===0&&!reduced.matches?700:280);
   return true;
 }
 pages.forEach((p,i)=>{
   const footer=p.querySelector(':scope > footer');if(!footer)return;
   [backward[i],i===0?null:forward[i]].forEach(id=>{const e=document.getElementById(id);if(e&&footer.contains(e))e.classList.add('reading-old-nav')});
   const nav=document.createElement('nav');nav.className='reading-nav';nav.setAttribute('aria-label','Navegação da retrospectiva');
   const prev=document.createElement('button'),next=document.createElement('button');
   prev.type=next.type='button';prev.textContent='←';next.textContent='→';prev.setAttribute('aria-label','Página anterior');next.setAttribute('aria-label',i===7?'Abrir quiz':'Próxima página');prev.disabled=i===0;next.disabled=i===7;
   const progress=document.createElement('span');progress.className='reading-progress';
   progress.textContent=i===0?'Deslize para continuar':i===7?'07 / 07 · Fim da retrospectiva':String(i).padStart(2,'0')+' / 07 · Deslize';
   const dots=document.createElement('span');dots.className='reading-dots';dots.setAttribute('aria-hidden','true');ids.forEach((_,n)=>{const dot=document.createElement('i');if(n===i)dot.className='active';dots.append(dot)});progress.append(dots);
   prev.addEventListener('click',()=>turn(-1));next.addEventListener('click',()=>turn(1));nav.append(prev,progress,next);footer.append(nav);
 });
 document.addEventListener('touchstart',e=>{
   if(!mobile.matches||current()<0||e.touches.length!==1||e.target.closest(interactive)){gesture=null;return}
   const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,i:current(),time:performance.now()};
 },{passive:true});
 document.addEventListener('touchmove',e=>{
   if(!gesture)return;if(e.touches.length!==1){gesture=null;return}
   const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx))gesture=null;
 },{passive:true});
 document.addEventListener('touchend',e=>{
   if(!gesture)return;const g=gesture;gesture=null;if(current()!==g.i||!e.changedTouches.length)return;
   const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
   if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.5&&performance.now()-g.time<1500)turn(dx<0?1:-1,true);
 },{passive:true});
 document.addEventListener('touchcancel',()=>gesture=null,{passive:true});
 document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||e.target.closest(interactive))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(turn(e.key==='ArrowRight'?1:-1))e.preventDefault()}
 });
})();
