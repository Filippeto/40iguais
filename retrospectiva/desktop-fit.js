(()=>{
  const desktop=matchMedia('(min-width:761px)');
  const layouts={scene:'.content',next:'.rio-layout',paris:'.paris-layout',duplas:'.duplas-layout',linhas:'.linhas-layout',maria:'.maria-layout',futuro:'.futuro-layout',outros:'.final-layout',match:'.final-layout',arcade:'.arcade-layout'};
  const pages=Object.keys(layouts).map(id=>document.getElementById(id)).filter(Boolean);
  let frame=0,active=null;
  function clear(layout){if(!layout)return;layout.style.removeProperty('zoom');layout.style.removeProperty('width');layout.removeAttribute('data-fit-scale')}
  function fit(){
    frame=0;
    const visible=pages.find(p=>!p.hidden&&(p.id==='scene'||p.classList.contains('visible')));
    const layout=visible?.querySelector(layouts[visible.id]);
    if(active&&active!==layout)clear(active);
    active=layout;
    if(!layout)return;
    clear(layout);
    if(!desktop.matches)return;
    const vh=document.documentElement.clientHeight;
    const header=visible.querySelector(':scope > header'),footer=visible.querySelector(':scope > footer');
    const available=vh-(header?.getBoundingClientRect().height||0)-(footer?.getBoundingClientRect().height||0);
    const base=layout.getBoundingClientRect();
    const native=Math.max(base.height,layout.scrollHeight);
    // Respect legibility on very short windows; never hide or clip content.
    if(native<=available+1&&visible.getBoundingClientRect().height<=vh+1)return;
    if(!base.width||!available||!CSS.supports('zoom','0.9'))return;
    let scale=Math.min(1,(available-4)/native);
    layout.style.width=base.width+'px';
    for(let i=0;i<4;i++){
      layout.style.zoom=String(Math.max(.55,scale));
      const extra=visible.getBoundingClientRect().height-vh;
      if(extra<=1||scale<=.55)break;
      scale*=Math.max(.6,(available-4)/(available+extra));
    }
    layout.dataset.fitScale=String(Math.max(.55,scale).toFixed(3));
  }
  function schedule(){if(frame)cancelAnimationFrame(frame);frame=requestAnimationFrame(fit)}
  const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.attributeName==='hidden'||r.attributeName==='class'||r.attributeName==='aria-expanded'||r.attributeName==='aria-pressed'))schedule()});
    pages.forEach(p=>observer.observe(p,{subtree:true,childList:true,attributes:true,attributeFilter:['class','hidden','aria-expanded','aria-pressed']}));
  // Re-fit if an image, typeface or dynamically expanded card changes the visible spread.
  if('ResizeObserver' in window){
    const observed=new ResizeObserver(entries=>{
      if(!desktop.matches||frame)return;
      const page=entries.find(e=>e.target.contains(active))?.target;
      if(page&&page.getBoundingClientRect().height>document.documentElement.clientHeight+1)schedule();
    });
    pages.forEach(p=>observed.observe(p));
  }
  window.addEventListener('resize',schedule);desktop.addEventListener('change',schedule);
  document.addEventListener('click',schedule);document.fonts?.ready.then(schedule);window.addEventListener('load',schedule);
  schedule();
})();
