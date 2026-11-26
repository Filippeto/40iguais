(() => {
  const $=s=>document.querySelector(s),book=$('#matchpointBook'),shot=$('#aceShot'),tail=$('#aceTrail'),impact=$('#aceImpact'),word=$('#aceWord'),sub=$('#aceSub'),scoreA=$('#aceScoreA'),scoreB=$('#aceScoreB'),replay=$('#replayAce');if(!book)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let frame=0,run=0;
  function setState(value){if(book.dataset.matchState===value)return;book.dataset.matchState=value;if(value==='ace'){word.textContent='ACE!';sub.textContent='O SAQUE PERFEITO.'}else if(value==='game'){word.textContent='GAME.';sub.textContent='VANTAGEM, 40IGUAIS.';scoreA.textContent='G';scoreB.textContent='—';replay.disabled=false;shot.setAttribute('opacity','0');impact.setAttribute('opacity','0')}else{word.textContent='';sub.textContent='';}}
  function stop(){cancelAnimationFrame(frame);run++;shot.setAttribute('opacity','0');impact.setAttribute('opacity','0');}
  function place(x,y,dx,dy,length,opacity=1,size=1){const angle=Math.atan2(dy,dx)*180/Math.PI;shot.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${angle.toFixed(2)}) scale(${size.toFixed(3)})`);tail.setAttribute('d',`M-4 -33 L${(-Math.max(2,length)).toFixed(2)} 0 L-4 33 Z`);shot.setAttribute('opacity',String(opacity));}
  function start(){stop();const token=++run;book.dataset.matchState='ready';word.textContent='';sub.textContent='';scoreA.textContent='AD';scoreB.textContent='40';replay.disabled=true;if(reduced.matches){setState('game');return}let t0=0;
    function tick(t){if(token!==run||!document.querySelector('#shell').classList.contains('matchpoint-active'))return;if(!t0)t0=t;let ms=t-t0;
      if(ms<220){frame=requestAnimationFrame(tick);return}
      if(ms<1230){setState('serve');const p=Math.min(1,(ms-220)/1010),x=-140+790*p,y=65+235*p-120*Math.sin(Math.PI*p),dy=235-120*Math.PI*Math.cos(Math.PI*p);place(x,y,790,dy,165,1,.96)}
      else if(ms<1800){setState('ace');impact.setAttribute('opacity','1');const p=Math.min(1,(ms-1230)/570),x=650+230*p,y=300+43*p-100*Math.sin(Math.PI*p),dy=43-100*Math.PI*Math.cos(Math.PI*p);place(x,y,230,dy,165*(1-p),1,.96-.12*p)}
      else if(ms<2230){const p=(ms-1800)/430;place(880+160*p,343+20*p,160,20,8,1-p,.84);}
      else if(ms<2630){shot.setAttribute('opacity','0');impact.setAttribute('opacity','0');}
      else{setState('game');return}
      frame=requestAnimationFrame(tick);
    }frame=requestAnimationFrame(tick);
  }
  replay.addEventListener('click',start);$('#returnCover').addEventListener('click',()=>$('#replay').click());window.addEventListener('magazine:matchpointenter',start);window.addEventListener('magazine:matchpointleave',stop);
})();
