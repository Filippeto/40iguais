(() => {
  const $=s=>document.querySelector(s),shell=$('#shell'),stage=$('#bookStage'),cover=$('#cover'),area=$('#orbArea'),canvas=$('#orb'),word=$('#word'),logo=$('#flatLogo'),mainButton=$('#open'),repeat=$('#repeat'),hint=$('#hint'),topOpen=$('#topOpen'),footOpen=$('#footOpen');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let state='loading', model=null, request=0, phase='cover', angle=.35, start=0;
  let tilt=.12,hoverY=0,hoverX=0,displayY=.35,displayX=.12,drag=null;
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  function resetOrientation(){angle=displayY=.35;tilt=displayX=.12;hoverY=hoverX=0;drag=null;area.classList.remove('dragging')}
  function renderOrientation(){if(state!=='ball'||!model)return;displayY=angle+hoverY;displayX=tilt+hoverX;model.render(displayY,displayX,-.12)}
  let phraseTimer=0;const phrase=(markup)=>{clearTimeout(phraseTimer);if(reduced){word.innerHTML=markup;word.classList.remove('switching');return}word.classList.add('switching');phraseTimer=setTimeout(()=>{word.innerHTML=markup;word.classList.remove('switching')},170)};
  function showLoading(){area.classList.add('loading');mainButton.disabled=true;mainButton.textContent='Carregando a bola…';hint.textContent='PREPARANDO O PRIMEIRO PONTO';}
  function showBall(){shell.classList.remove('cover-transforming');cancelAnimationFrame(request);state=model?'ball':'fallback';area.classList.remove('loading','turning','revealed','failed');area.setAttribute('data-state',state);area.setAttribute('aria-label','Bola de tênis 3D. Arraste para girar ou use as setas; o botão Virar a bola revela o símbolo.');mainButton.disabled=false;mainButton.innerHTML='Virar a bola <b>↗</b>';repeat.hidden=true;hint.textContent='ARRASTE A BOLA PARA GIRAR · USE O BOTÃO PARA TRANSFORMAR';topOpen.textContent='VIRAR A BOLA ↗';footOpen.textContent='VIRAR A BOLA ↗';phrase('Igualdade.');resetOrientation();model?.render(displayY,displayX,-.12);if(!model){area.classList.add('failed');state='fallback';area.dataset.state=state;mainButton.innerHTML='Revelar o símbolo <b>↗</b>';hint.textContent='MODELO 3D INDISPONÍVEL NESTE NAVEGADOR';}else if(!reduced)idle();}
  function idle(t){if(state!=='ball'||phase!=='cover')return;const time=t||performance.now();const y=angle+hoverY+(drag?0:Math.sin(time/1400)*.055),x=tilt+hoverX+(drag?0:Math.sin(time/2100)*.025);displayY+=(y-displayY)*.13;displayX+=(x-displayX)*.13;model.render(displayY,displayX,-.12);request=requestAnimationFrame(idle)}
  function reveal(){if(state==='revealed'||state==='turning'||state==='loading'||phase!=='cover')return;shell.classList.add('cover-transforming');if(!model){finish(true);return;}cancelAnimationFrame(request);drag=null;area.classList.remove('dragging');state='turning';area.dataset.state=state;area.classList.add('turning');area.setAttribute('aria-label','Bola girando em 180 graus e se tornando um símbolo gráfico');mainButton.disabled=true;phrase('Estratégia.');start=0;const from=displayY,fromX=displayX,to=from+Math.PI;const duration=reduced?0:1850;function animate(t){if(!start)start=t;let p=duration?Math.min(1,(t-start)/duration):1;let ease=p*p*(3-2*p);model.render(from+(to-from)*ease,fromX+(.12-fromX)*ease,-.12,p);area.style.setProperty('--morph',String(p));if(p<1)request=requestAnimationFrame(animate);else{angle=to;finish(true)}}request=requestAnimationFrame(animate)}
  function finish(auto=false){state='revealed';area.dataset.state=state;area.classList.remove('turning','failed','loading');area.classList.add('revealed');area.style.setProperty('--morph','1');area.setAttribute('aria-label',auto?'Símbolo original do 40iguais. A revista será aberta automaticamente.':'Símbolo original do 40iguais. Use o botão Abrir a revista para continuar.');phrase('O momento <em>decisivo.</em>');mainButton.disabled=false;mainButton.innerHTML='Abrir a revista <b>↗</b>';topOpen.textContent='ABRIR A REVISTA ↗';footOpen.textContent='ABRIR A REVISTA ↗';repeat.hidden=false;hint.textContent='ABRA A REVISTA PARA CONTINUAR';if(auto){shell.classList.add('cover-transforming');timer=setTimeout(openBook,reduced?0:500);}}
  let timer=0;
  function clearTransition(){clearTimeout(timer);shell.classList.remove('cover-copy-out','cover-logo-out','opening')}
  function completeOpening(){
    phase='open';shell.classList.add('opened');clearTransition();shell.classList.remove('cover-transforming');stage.inert=false;$('#replay').focus({preventScroll:true});
  }
  function unfold(){
    phase='opening';shell.classList.add('opening');
    timer=setTimeout(completeOpening,reduced?0:2250);
  }
  function openBook(){
    if(phase!=='cover')return;cancelAnimationFrame(request);clearTimeout(timer);cover.inert=true;stage.inert=true;phase='leaving';
    if(reduced){completeOpening();return}
    shell.classList.add('cover-copy-out');
    timer=setTimeout(()=>{
      shell.classList.add('cover-logo-out');
      timer=setTimeout(unfold,650);
    },550);
  }
  function activate(){if(state==='revealed')openBook();else reveal()}
  area.addEventListener('pointerdown',e=>{if(state!=='ball'||phase!=='cover'||e.button!==0)return;e.preventDefault();area.focus({preventScroll:true});angle=displayY;tilt=displayX;hoverY=hoverX=0;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:angle,pitch:tilt};area.classList.add('dragging');area.setPointerCapture(e.pointerId)});
  area.addEventListener('pointermove',e=>{if(state!=='ball'||phase!=='cover')return;const r=area.getBoundingClientRect();if(drag&&drag.id===e.pointerId){angle=drag.yaw+(e.clientX-drag.x)/Math.max(1,r.width)*Math.PI*1.9;tilt=clamp(drag.pitch-(e.clientY-drag.y)/Math.max(1,r.height)*Math.PI*.9,-.95,.95)}else if(e.pointerType==='mouse'){hoverY=clamp((e.clientX-r.left)/r.width-.5,-.5,.5)*.7;hoverX=clamp(.5-(e.clientY-r.top)/r.height,-.5,.5)*.42}if(reduced)renderOrientation()});
  function endDrag(e){if(drag&&drag.id===e.pointerId){drag=null;area.classList.remove('dragging')}}
  for(const event of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(event,endDrag);
  area.addEventListener('pointerleave',()=>{if(!drag){hoverY=hoverX=0;if(reduced)renderOrientation()}});
  area.addEventListener('keydown',e=>{if(state!=='ball'||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();hoverY=hoverX=0;if(e.key==='ArrowLeft')angle-=.22;if(e.key==='ArrowRight')angle+=.22;if(e.key==='ArrowUp')tilt=clamp(tilt+.15,-.95,.95);if(e.key==='ArrowDown')tilt=clamp(tilt-.15,-.95,.95);if(reduced)renderOrientation()});
  mainButton.addEventListener('click',activate);topOpen.addEventListener('click',activate);footOpen.addEventListener('click',activate);repeat.addEventListener('click',()=>{if(phase==='cover'){area.style.setProperty('--morph','0');showBall()}});
  function closeBook(){clearTransition();phase='cover';shell.classList.remove('opening','opened');stage.inert=true;cover.inert=false;area.style.setProperty('--morph','0');showBall();window.scrollTo({top:0,behavior:'instant'});area.focus({preventScroll:true})}$('#replay').onclick=closeBook;$('#footBack').onclick=closeBook;
  const arts=[['editorial.png','Super Match'],['match.png','Vocabulário do tênis'],['kv-1.png','Manifesto']];let idx=0,turning=false;function tumble(){if(turning)return;turning=true;const el=$('#poster');el.classList.add('tumble');setTimeout(()=>{idx=(idx+1)%arts.length;el.src='assets/images/'+arts[idx][0];el.alt=arts[idx][1];el.classList.remove('tumble');turning=false},reduced?0:290)}$('#tumble').onclick=tumble;$('#explore').onclick=tumble;$('#poster').onclick=tumble;$('#poster').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();tumble()}};
  showLoading();window.createTennisBall(canvas).then(m=>{model=m;area.dataset.model='loaded';showBall();const params=new URLSearchParams(location.search);if(params.has('morph')){cancelAnimationFrame(request);const p=Math.max(0,Math.min(1,Number(params.get('morph'))||0));state='turning';area.dataset.state=state;area.classList.add('turning');area.style.setProperty('--morph',String(p));model.render(angle+Math.PI*p*p*(3-2*p),.12,-.12,p);phrase('Estratégia.')}if(params.has('logo')){cancelAnimationFrame(request);model.render(angle+Math.PI);finish()}if(params.has('open')){cancelAnimationFrame(request);finish();phase='open';shell.classList.add('opened');cover.inert=true;stage.inert=false}}).catch(e=>{console.warn('Modelo 3D indisponível:',e);area.dataset.model='failed';showBall()});
})();


