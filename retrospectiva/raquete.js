(()=>{
  const $=id=>document.getElementById(id), game=$('quiz'), canvas=$('racketCanvas'), ctx=canvas.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const questions=[
    {q:'Qual é seu nível de jogo?',a:['Estou começando','Jogo regularmente','Já tenho experiência']},
    {q:'O que você busca na raquete?',a:['Potência fácil','Controle e precisão','Mais efeitos']},
    {q:'Onde você se sente em casa?',a:['Fundo da quadra','Subindo à rede','Em toda a quadra']},
    {q:'Como gosta de sentir a raquete?',a:['Leve e ágil','Equilibrada','Firme e estável']}
  ];
  const profiles={power:{name:'Potência.',description:'Você gosta de acelerar o jogo e ganhar profundidade com menos esforço.',spec:['Cabeça mais ampla','Resposta viva']},control:{name:'Controle.',description:'Seu jogo pede precisão, estabilidade e confiança para construir o ponto.',spec:['Aro estável','Resposta controlada']},spin:{name:'Efeito.',description:'Você busca variar alturas, ângulos e trajetórias, explorando o giro da bola.',spec:['Padrão de cordas mais aberto','Boa manobrabilidade']},balanced:{name:'Versátil.',description:'Você prefere uma raquete que acompanhe diferentes situações, da primeira bola à rede.',spec:['Cabeça intermediária','Equilíbrio versátil']}};
  const characters={power:{name:"A Onça",tag:"O ATAQUE",number:"01",color:"#f4ff1f",ink:"#010101",traits:"Explosão / profundidade",quote:"Cada golpe é uma oportunidade."},control:{name:"A Garça",tag:"A ESTRATÉGIA",number:"02",color:"#14467e",ink:"#fffeee",traits:"Precisão / consistência",quote:"O ponto se constrói."},spin:{name:"O Macaco",tag:"A CRIATIVIDADE",number:"03",color:"#cc4319",ink:"#fffeee",traits:"Efeito / improviso",quote:"O ângulo muda tudo."},balanced:{name:"A Capivara",tag:"A VERSATILIDADE",number:"04",color:"#fffeee",ink:"#010101",traits:"Adaptação / equilíbrio",quote:"Toda bola tem uma resposta."}}; const animals=new Image();animals.onload=()=>paint(); let index=0, answers=[], profile=null, lastMove=-1, raf=0, avatar=0;
  const moves=new Image();moves.onload=()=>paint();
  const transitionSprites=new Image();transitionSprites.onload=()=>paint();const backgrounds=new Image();backgrounds.onload=()=>paint();let revealAt=0, paused=false, revealTimer=0,lastPaintFrame=-1;
  const rect=(c,x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)};
  function tick(t){raf=0;if(!$('arcade').classList.contains('visible')||!profile)return;const elapsed=paused?0:Math.max(0,t-revealAt),frame=Math.floor(elapsed/100);if(frame!==lastPaintFrame){drawCollectible(ctx,canvas.width,canvas.height,elapsed);lastPaintFrame=frame}if(!paused)raf=requestAnimationFrame(tick)}
  function paint(){lastPaintFrame=-1;if(raf)cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
  function chooseProfile(){const level=answers[0],priority=answers[1],court=answers[2],feel=answers[3];const scores={power:0,control:0,spin:0,balanced:1};scores[['power','control','spin'][priority]]+=4;scores[['spin','control','balanced'][court]]+=2;scores[['power','balanced','control'][feel]]+=2;scores[level===0?'power':level===2?'control':'balanced']+=1;const key=Object.keys(scores).sort((a,b)=>scores[b]-scores[a])[0];const base=profiles[key];const weight=feel===0?'Leve':feel===2?'Mais peso':'Intermediário';const heads=key==='power'?'100–110 pol²':key==='control'&&level===2?'95–100 pol²':key==='spin'?'98–105 pol²':'100–105 pol²';const strings=key==='control'&&level===2?'18 × 20 / 16 × 19':'16 × 19';const tradeoffs={power:'Ganha tolerância e profundidade; pode perder precisão quando acelera muito.',control:'Ganha precisão e estabilidade; pode exigir mais velocidade de braço para gerar potência.',spin:'Uma trama aberta facilita a trajetória com efeito, mas pode ter menor durabilidade das cordas.',balanced:'Equilibra versatilidade e conforto, sem maximizar uma única característica.'};const tests={power:'Compare a profundidade do golpe sem forçar o braço.',control:'Observe se consegue manter a bola perto das linhas sem perder profundidade.',spin:'Teste a altura sobre a rede e a capacidade de fazer a bola cair dentro da quadra.',balanced:'Experimente saques, voleios e trocas no fundo; procure uma resposta consistente.'};return {key,name:characters[key].name,description:base.description,style:base.name,spec:[...base.spec,weight,level===0?'Conforto e tolerância':'Ajuste ao seu gesto'],fit:[['CABEÇA',heads],['CORDAS',strings],['PESO',weight]],tradeoff:tradeoffs[key],try:tests[key]}}
  function render(focus=false){clearTimeout(revealTimer);game.classList.remove('revealing','motion-paused');game.dataset.state='question';$('quizProgress').querySelectorAll('i').forEach((e,n)=>e.classList.toggle('filled',n<=index));$('racketResult').hidden=true;$('racketOptions').hidden=false;$('racketCount').textContent=`0${index+1} / 04`;$('racketQuestion').textContent=questions[index].q;$('racketBack').hidden=index===0;$('racketReset').hidden=true;$('racketSave').hidden=true;$('racketShare').hidden=true;canvas.width=320;canvas.height=224;$('racketMessage').textContent='';$('racketOptions').replaceChildren(...questions[index].a.map((label,i)=>{const b=document.createElement('button');b.textContent=label;b.addEventListener('click',()=>{answers[index]=i;lastMove=performance.now();if(index<3){index++;render(true)}else result();paint()});return b}));if(focus)$('racketQuestion').focus({preventScroll:true});paint()}
  function result(){profile=chooseProfile();game.dataset.state='result';revealAt=performance.now();paused=reduced.matches;game.classList.toggle('motion-paused',paused);$('cardMotion').textContent=paused?'▶ ANIMAR CARD':'Ⅱ PAUSAR ANIMAÇÃO';$('cardMotion').setAttribute('aria-pressed',String(paused));game.classList.remove('revealing');void game.offsetWidth;game.classList.add('revealing');revealTimer=setTimeout(()=>game.classList.remove('revealing'),reduced.matches?0:1500);$('racketCount').textContent='SEU PERFIL';$('racketOptions').hidden=true;$('racketResult').hidden=false;$('racketProfile').textContent=profile.name;$('racketEdition').textContent='COLEÇÃO 40/40 CLUB — '+characters[profile.key].number+' / 04 • '+characters[profile.key].tag;canvas.width=720;canvas.height=900;$('racketDescription').textContent=profile.description;$('racketSpecs').replaceChildren(...profile.spec.map(s=>{const span=document.createElement('span');span.textContent=s;return span}));$('racketFit').replaceChildren(...profile.fit.map(([label,value])=>{const d=document.createElement('div'),s=document.createElement('small'),b=document.createElement('b');s.textContent=label;b.textContent=value;d.append(s,b);return d}));$('racketTradeoff').textContent='O que observar: '+profile.tradeoff;$('racketTry').textContent='Na hora de testar: '+profile.try;$('racketBack').hidden=false;$('racketReset').hidden=false;$('racketSave').hidden=false;$('racketShare').hidden=false;$('racketProfile').focus({preventScroll:true});paint()}
  function reset(){index=0;answers=[];profile=null;lastMove=-1;render()}
  $('racketBack').addEventListener('click',()=>{if(profile){profile=null;index=3}else index=Math.max(0,index-1);answers=answers.slice(0,index);render(true)});
  $('racketReset').addEventListener('click',()=>{reset();$('racketQuestion').focus({preventScroll:true})});
  let origin='match';
  function openQuiz(from){
    if(!animals.src){animals.src='tenistas-colecao.png';moves.src='tenistas-animacao.png';transitionSprites.src='tenistas-transicoes.png';backgrounds.src='tenistas-cenarios-intermediarios.png'}
    origin=from;
    if(document.documentElement.classList.contains('mobile-scroll')){
      $('arcade').classList.add('visible');$('arcade').inert=false;$('closeArcade').textContent=from==='scene'?'↑ VOLTAR À CAPA':'↑ MATCH POINT';reset();$('arcadeTitle').focus({preventScroll:true});$('arcade').scrollIntoView({behavior:from==='scene'||reduced.matches?'instant':'smooth'});return;
    }
    if(from==='scene'){$('scene').hidden=true;$('scene').inert=true}else{$('match').classList.remove('visible');$('match').inert=true}
    $('arcade').classList.add('visible');$('arcade').inert=false;$('closeArcade').textContent=from==='scene'?'← VOLTAR À CAPA':'← MATCH POINT';window.scrollTo(0,0);reset();$('arcadeTitle').focus({preventScroll:true});
  }
  $('openArcade').addEventListener('click',()=>openQuiz('match'));
  $('coverArcade').addEventListener('click',()=>openQuiz('scene'));
  $('closeArcade').addEventListener('click',()=>{
    $('arcade').classList.remove('visible');$('arcade').inert=true;
    if(document.documentElement.classList.contains('mobile-scroll')){const target=$(origin);target.scrollIntoView({behavior:'instant'});$(origin==='scene'?'coverArcade':'openArcade').focus({preventScroll:true});return;}
    if(origin==='scene'){$('scene').hidden=false;$('scene').inert=false;$('coverArcade').focus({preventScroll:true})}
    else{$('match').classList.add('visible');$('match').inert=false;$('openArcade').focus({preventScroll:true})}
    window.scrollTo(0,0);
  });
  $('cardMotion').addEventListener('click',()=>{paused=!paused;game.classList.toggle('motion-paused',paused);revealAt=performance.now();$('cardMotion').setAttribute('aria-pressed',String(paused));$('cardMotion').textContent=paused?'▶ ANIMAR CARD':'Ⅱ PAUSAR ANIMAÇÃO';paint()});
  function wrap(c,str,x,y,max,line){let row='';for(const word of str.split(' ')){const test=row?row+' '+word:word;if(c.measureText(test).width>max&&row){c.fillText(row,x,y);y+=line;row=word}else row=test}if(row)c.fillText(row,x,y);return y+line}


  function drawCollectible(g,w,h,t=0){
    const p=characters[profile.key], slot=Number(p.number)-1;
    const palettes=[['#22272b','#9e8720','#f4ff1f'],['#0b192c','#14467e','#a8d9fa'],['#312022','#cc4319','#ffc188'],['#15262a','#7b8d73','#fffeee']];
    const [dark,mid,light]=palettes[slot];
    g.save();g.scale(w/360,h/450);g.imageSmoothingEnabled=false;
    const border=g.createLinearGradient(0,0,360,450);border.addColorStop(0,light);border.addColorStop(.24,'#fffeee');border.addColorStop(.5,mid);border.addColorStop(.75,light);border.addColorStop(1,'#fffeee');
    g.fillStyle=border;g.beginPath();g.roundRect(0,0,360,450,13);g.fill();
    g.save();g.beginPath();g.roundRect(7,7,346,436,9);g.clip();
    const bg=g.createLinearGradient(0,0,330,440);bg.addColorStop(0,dark);bg.addColorStop(.37,mid);bg.addColorStop(.68,dark);bg.addColorStop(1,mid);
    g.fillStyle=bg;g.fillRect(7,7,346,436);
    // Original full-art court graphic with radial light, halftone and court geometry.
    const halo=g.createRadialGradient(180,180,0,180,180,176);halo.addColorStop(0,light+'aa');halo.addColorStop(1,light+'00');g.fillStyle=halo;g.fillRect(7,7,346,350);
    g.save();g.translate(180,178);g.strokeStyle=light+'55';g.lineWidth=1;for(let i=0;i<6;i++){g.beginPath();g.ellipse(0,0,90+i*19,55+i*14,-.48,0,Math.PI*2);g.stroke()}g.restore();
    g.globalAlpha=.18;g.fillStyle=light;for(let y=80;y<310;y+=6)for(let x=12;x<350;x+=6){if(((x+y)%18===0)||x<90||x>270)g.fillRect(x,y,1.5,1.5)}g.globalAlpha=1;
    g.fillStyle=light+'30';g.font='900 160px "carbona-variable",Arial';g.fillText(p.number,20,235);
    g.strokeStyle=light+'99';g.lineWidth=1.5;g.beginPath();g.moveTo(17,294);g.lineTo(104,224);g.lineTo(253,224);g.lineTo(343,294);g.moveTo(60,294);g.lineTo(121,224);g.moveTo(300,294);g.lineTo(236,224);g.moveTo(17,294);g.lineTo(343,294);g.stroke();
    if(backgrounds.complete&&backgrounds.naturalWidth){
      const sw=backgrounds.naturalWidth/2,sh=backgrounds.naturalHeight/2;g.drawImage(backgrounds,(slot%2)*sw,Math.floor(slot/2)*sh,sw,sh,7,7,346,346);
      const fade=g.createLinearGradient(0,285,0,353);fade.addColorStop(0,'#01010100');fade.addColorStop(1,'#01010170');g.fillStyle=fade;g.fillRect(7,285,346,68);
    }
    g.fillStyle='#01010166';g.beginPath();g.ellipse(180,305,94,8,0,0,Math.PI*2);g.fill();
    // Eight individually drawn poses: ready, crouch, partial backswing, full windup,
    // forward swing, contact, recovery and victory. Hold the endpoints for readability.
    const frames=[[moves,0],[transitionSprites,0],[transitionSprites,1],[moves,1],[transitionSprites,2],[moves,2],[transitionSprites,3],[moves,3]];
    const sequence=[0,0,0,0,1,1,2,3,3,4,5,5,6,7,7,7,7,7,6,1,0,0];
    const frame=sequence[Math.floor(Math.max(0,t)/100)%sequence.length], [sheet,col]=frames[frame];
    if(t>0&&sheet.complete&&sheet.naturalWidth){
      const xs=sheet===moves?[0,.245,.48,.785,1]:[0,.245,.48,.765,1],ys=[0,.246,.493,.736,1],sw=(xs[col+1]-xs[col])*sheet.naturalWidth,sh=(ys[slot+1]-ys[slot])*sheet.naturalHeight;
      const scale=Math.min(300/sw,242/sh),dw=sw*scale,dh=sh*scale;
      g.drawImage(sheet,xs[col]*sheet.naturalWidth,ys[slot]*sheet.naturalHeight,sw,sh,180-dw/2,307-dh,dw,dh);
    }else if(animals.complete&&animals.naturalWidth){const sw=animals.naturalWidth/2,sh=animals.naturalHeight/2;g.drawImage(animals,(slot%2)*sw,Math.floor(slot/2)*sh,sw,sh,45,42,270,270)}
    // Top masthead and lower editorial panel are distinct from commercial trading card layouts.
    const top=g.createLinearGradient(0,7,0,83);top.addColorStop(0,'#010101e8');top.addColorStop(1,'#01010100');g.fillStyle=top;g.fillRect(7,7,346,84);
    g.fillStyle='#fffeee';g.font='bold 9px DM,Arial';g.fillText('40/40 CLUB  /  COLEÇÃO 01',19,24);
    g.textAlign='right';g.fillStyle=light;g.fillText('Nº '+p.number+' / 04',340,24);g.textAlign='left';
    g.fillStyle='#fffeee';g.font='900 35px "carbona-variable",Arial';g.fillText(p.name.toUpperCase(),19,57,322);
    const lower=g.createLinearGradient(0,282,0,443);lower.addColorStop(0,'#01010100');lower.addColorStop(.24,'#010101dc');lower.addColorStop(1,'#010101f6');g.fillStyle=lower;g.fillRect(7,280,346,163);
    g.fillStyle=light;g.font='bold 11px DM,Arial';g.fillText('ESTILO  /  '+p.tag,20,328);
    g.font='900 24px "carbona-variable",Arial';g.fillStyle='#fffeee';g.fillText(p.traits.toUpperCase(),20,351,320);
    g.font='italic 13px DM,Arial';g.fillText('“'+p.quote+'”',20,372,320);
    g.strokeStyle=light+'a0';g.lineWidth=1;g.beginPath();g.moveTo(20,386);g.lineTo(340,386);g.stroke();
    const attrs=[['POTÊNCIA','CONTROLE','EFEITO'],['POTÊNCIA','CONTROLE','EFEITO'],['POTÊNCIA','CONTROLE','EFEITO'],['POTÊNCIA','CONTROLE','EFEITO']][slot];
    const values=[[5,3,3],[3,5,3],[3,3,5],[4,4,4]][slot];
    for(let i=0;i<3;i++){let x=20+i*110;g.fillStyle='#fffeee';g.font='bold 8px DM,Arial';g.fillText(attrs[i],x,398);for(let n=0;n<5;n++)rect(g,x+n*15,405,12,4,n<values[i]?light:'#fffeee38')}
    g.font='bold 8px DM,Arial';g.fillStyle='#fffeee';g.fillText('RETROSPECTIVA 2026  /  O ANO EM JOGO',20,431);g.textAlign='right';g.fillText('40IGUAIS',340,431);g.restore();g.restore();
  }
  async function cardBlob(){
    await document.fonts.load('900 35px "carbona-variable"');await document.fonts.ready;await Promise.all([animals.decode(),backgrounds.decode()]);
    const c=document.createElement('canvas');c.width=1080;c.height=1350;drawCollectible(c.getContext('2d'),1080,1350,0);
    return new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'));
  }
  function download(blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='40iguais-'+profile.key+'-colecionavel.png';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
  $('racketSave').addEventListener('click',async()=>{if(!profile)return;try{download(await cardBlob());$('racketMessage').textContent='Card pronto para salvar e compartilhar.'}catch{$('racketMessage').textContent='Não foi possível exportar o card neste navegador.'}});
  $('racketShare').addEventListener('click',async()=>{if(!profile)return;try{const blob=await cardBlob(),file=new File([blob],'40iguais-'+profile.key+'.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Meu tenista — 40/40 Club'});$('racketMessage').textContent='Compartilhamento concluído.'}else{download(blob);$('racketMessage').textContent='Card baixado. Compartilhe na rede de sua preferência.'}}catch(e){if(e.name!=='AbortError')$('racketMessage').textContent='Use a opção de baixar para compartilhar o card.'}});
  window.racketQuiz={reset};reset();
})();

















