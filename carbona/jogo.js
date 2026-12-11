const $=s=>document.querySelector(s)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=n=>Math.max(0,Math.min(1,n))
const axes=[$('#weight'),$('#angle'),$('#mono')], lab=$('#lab')
const headline=$('h1'), first=$('#first'), suffix=$('#last')
let spinWeight=900,spinAngle=0
function styleType(el,w,s=0,m=0){
 el.style.setProperty('--w',Math.round(w))
 el.style.setProperty('--s',s)
 el.style.setProperty('--m',m)
}
// Medir fora do fluxo. Durante a rolagem, só os eixos variam.
let travel=1
function fitCover(){
 const probe=document.createElement('div')
 probe.style.cssText='position:fixed;inset:0 auto auto 0;visibility:hidden;pointer-events:none;contain:strict;width:100%;height:100svh'
 const letters=[first,suffix].map(node=>{
   const copy=node.cloneNode(true)
   copy.removeAttribute('id')
   copy.style.cssText='font-size:100px;letter-spacing:-.067em;padding-right:.055em'
   probe.append(copy)
   return copy
 })
 document.body.append(probe)
 const mobile=matchMedia('(max-width:740px)').matches
 travel=probe.clientHeight*.55||1
 let maxWidth=0
 for(const [weight,slant] of [[900,0],[900,-10],[200,-10],[200,0]]){
   letters.forEach(el=>styleType(el,weight,slant))
   const a=letters[0].offsetWidth,b=letters[1].offsetWidth+77
   maxWidth=Math.max(maxWidth,mobile?Math.max(a,b):a+b)
 }
 probe.remove()
 headline.style.fontSize='min('+headline.clientWidth*94/maxWidth+'px,'+(mobile?32:41)+'svh)'
}
function warm(){
 const t=reduced.matches||document.body.classList.contains('paused')?0:clamp(scrollY/travel)
 const w=spinWeight+(200-spinWeight)*t
 const angle=spinAngle+(-10-spinAngle)*t
 for(const el of [first,suffix])styleType(el,w,angle)
 $('.track').style.setProperty('--tick',(w-200)/7+'%')
}
const adv=$('#adv'), board=$('#score'), sides=[...board.querySelectorAll('button')]
function score(value){
 adv.value=value
 const t=+adv.value/100
 const at=50+26*t
 board.style.setProperty('--at',at+'%')
 const winner=Math.abs(t)>=.86?(t>0?0:1):-1
 const label=winner<0?'Iguais':winner===0?'Vantagem à esquerda':'Vantagem à direita'
 if($('#status').textContent!==label)$('#status').textContent=label
 adv.setAttribute('aria-valuetext',label+', rede em '+Math.round(at)+'%')
 sides.forEach((button,i)=>{
   const el=button.firstElementChild, lead=i?-t:t
   const content=winner===i?'AD':'40'
   if(content!==el.textContent){
     el.textContent=content
     if(!reduced.matches)el.animate([{opacity:.5,transform:'translateY(.035em)'},{opacity:1,transform:'none'}],{duration:145})
   }
   styleType(el,900-500*Math.max(0,-lead))
   el.style.fontSize='100px'
   const space=board.clientWidth*(.5+.26*lead)-Math.min(54,innerWidth*.077)
   el.style.fontSize=Math.min(board.clientHeight*(.68+.2*lead),space*92/el.offsetWidth)+'px'
 })
}
adv.oninput=()=>score(adv.value)
sides[0].onclick=()=>score(100)
sides[1].onclick=()=>score(-100)
$('#tie').onclick=()=>score(0)
const themes=['paper','ink','blue','yellow','clay']
let manualColor=false
function theme(i){
 lab.className=themes[i]
 ;[...$('#colors').children].forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
}
;['Marfim','Preto','Azul','Amarelo','Saibro'].forEach((name,i)=>{
 const b=document.createElement('button')
 b.setAttribute('aria-label',name)
 b.style.background=['#fffeee','#010101','#14467e','#f4ff1f','#cc4319'][i]
 b.onclick=()=>{manualColor=true;theme(i)}
 $('#colors').append(b)
})
// Pranchas de 800 × 1000. Cada linha é medida com os eixos ativos.
const poster=$('#poster'), art=$('#art')
const studies=[
 ['Dois lados iguais','IGUAL e DADE ocupam a mesma largura. No meio, duas barras com a mesma medida invertem as cores da página.'],
 ['Vantagem','No placar, duas letras bastam. A palavra por extenso atravessa o AD de advantage.'],
 ['Ponto de quebra','Um corte atravessa as três primeiras letras. A palavra se recompõe na linha de baixo.'],
 ['Seis iguais','No centro do cartaz, o hífen se transforma no placar que leva ao desempate.'],
 ['A última palavra','A cada pausa, a próxima palavra ganha mais espaço. MATCH termina em duas linhas e um ponto.'],
 ['Na linha','O último O vira a marca da bola no saibro. Por pouco, a curva externa ainda toca a linha branca.'],
 ['Espelho','O mesmo 40 dos dois lados da rede. No centro, a palavra que dá nome ao projeto.']
]
let selected=2
function compose(){
 const index=order.indexOf(selected)
 poster.dataset.study=selected
 const word=presets[index].textContent
 poster.setAttribute('aria-label',word)
 $('#folio').textContent='0'+(index+1)+' / 07'
 $('#studyTitle').textContent=studies[selected][0]
 $('#studyNote').textContent=studies[selected][1]
 const main='var(--ink)',accent='var(--spot)'
 const line=(text,x,y,width,height,fill=main,opts='')=>
   `<g ${opts}><g data-box="${[x,y,width,height]}"><text fill="${fill}" font-size="100">${text}</text></g></g>`
 const turn=(deg,x,y)=>`transform="rotate(${deg} ${x} ${y})"`
 const clip=id=>'clip-path="url(#'+id+')"'
 const stock='var(--stock)'
 const panel=(x,y,w,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>'
 const path=(d,c)=>'<path d="'+d+'" fill="'+c+'"/>'
 const slice=(id,d,content)=>'<defs><clipPath id="'+id+'"><path d="'+d+'"/></clipPath></defs><g '+clip(id)+'>'+content+'</g>'
 switch(selected){
 case 0: {

  art.innerHTML=panel(0,500,800,500,main)+
    line('IGUAL',19,26,754,214)+
    panel(32,270,736,180,main)+panel(32,550,736,180,stock)+
    line('DADE',21,756,748,218,stock)
  break
 }
 case 1: {

  const ad=slice('beforeAD','M0 0H800V430H0Z',line('A',26,22,485,437,accent))+slice('afterAD','M0 575H800V1000H0Z',line('D',278,545,482,429,accent))
  art.innerHTML=ad+line('VANTAGEM',18,449,758,106,main)
  break
 }
 case 2:
  art.innerHTML=line('BRE',30,53,670,289,main,clip('upper'))+
    line('BRE',91,89,670,289,main,clip('lower'))+
    line('AK',38,401,714,340,accent)+line('POINT',34,758,728,195)
  break
 case 3: {

  // Só o 6 fica visível quando a animação termina ou está desativada.
  const counter=x=>'<g>'+Array.from({length:7},(_,n)=>
    line(String(n),x,365,317,359,accent,'opacity="'+(n===6?1:0)+'"')
  ).join('')+'</g>'
  art.innerHTML=line('TIE',23,44,744,305)+counter(20)+
    panel(333,512,134,60,accent)+counter(452)+line('BREAK',20,740,749,215)
  break
 }
 case 4: {

  art.innerHTML=line('GAME,',18,22,374,122)+line('SET,',18,163,583,205)+
    line('MA',12,427,740,309,accent)+line('TCH.',17,741,749,243,accent)
  break
 }
 case 5: {

  art.innerHTML=line('SAI',20,30,748,300)+line('BR',20,362,471,224)+
    panel(0,872,800,23,main)+line('O',384,576,389,328,accent)
  break
 }
 case 6:
  art.innerHTML=line('40',44,26,704,373)+line('IGUAIS',43,416,704,165,accent)+
    '<g>'+line('40',44,26,704,373,main,turn(180,400,500))+'</g>'
 }
 fitPoster()
}
function fitPoster(){
 for(const group of art.querySelectorAll('[data-box]')){
   const [x,y,w,h]=group.dataset.box.split(',').map(Number)
   const node=group.firstElementChild
   const advance=node.getComputedTextLength()+5
   const scale=Math.min(w/Math.max(advance,1),h/71)*(+axes[1].value<0?.94:1)
   const left=x+(w-advance*scale)/2
   const baseline=y+(h+71*scale)/2
   group.setAttribute('transform','translate('+left+' '+baseline+') scale('+scale+')')
 }
}



const cuts=[[400,0,0],[900,0,0],[900,-10,0]]
function sample(){
 const values=axes.map(a=>+a.value)
 axes.forEach((a,i)=>{
   a.previousElementSibling.value=a.value+['','°',''][i]
   a.style.setProperty('--fill',100*(a.value-a.min)/(a.max-a.min)+'%')
 })
 ;[...$('#cuts').children].forEach((b,i)=>b.setAttribute('aria-pressed',cuts[i].every((v,j)=>v===values[j])))
 styleType(poster,...values)
 fitPoster()
}
function setAxes(values){
 axes.forEach((a,i)=>a.value=values[i])
 sample()
}
;[...$('#cuts').children].forEach((b,i)=>b.onclick=()=>setAxes(cuts[i]))
const presets=[...document.querySelectorAll('#presets button')]
const order=[2,0,1,3,4,5,6]
function selectWord(button){
 for(const b of presets)b.setAttribute('aria-pressed',b===button)
 selected=order[presets.indexOf(button)]
 if(!manualColor)theme([0,2,4,3,2,4,1][selected])
 compose()
 sample()
 playPoster()
}
presets.forEach(button=>button.onclick=()=>selectWord(button))
$('#reset').onclick=()=>{
 manualColor=false
 selectWord(presets[0])
 setAxes(cuts[1])
 $('#axisNote').textContent=tips[0]
}
const tips=[
 'Altere o peso e observe como o espaço dentro das letras muda.',
 'Mova a inclinação e acompanhe o deslocamento do topo das letras em relação à base.',
 'No máximo, todos os caracteres ocupam a mesma largura. Em VANTAGEM, compare o espaço do “T” com o do “M”.'
]
axes.forEach((a,i)=>{
 const explain=()=>$('#axisNote').textContent=tips[i]
 a.onfocus=explain
 a.oninput=()=>{explain();sample()}
})
function layout(){fitCover();warm();score(adv.value);sample()}
// Cada sequência termina exatamente na composição impressa.
const replay=$('#replay')
const posterMotionOff=()=>reduced.matches||document.body.classList.contains('paused')
function stopPoster(){
 art.getAnimations({subtree:true}).forEach(a=>a.cancel())
}
function playPoster(){
 stopPoster()
 if(posterMotionOff())return
 const parts=[...art.children].filter(el=>el.localName!=='defs')
 const ease='cubic-bezier(.18,.78,.22,1)'
 function run(index,frames,ms,delay=0,easing=ease){
   return parts[index].animate(frames,{duration:ms,delay,easing,fill:'backwards'})
 }
 function enter(i,x,y,start,time=620){
   run(i,[{translate:x+'px '+y+'px',opacity:0},{translate:'0px 0px',opacity:1}],time,start)
 }
 function punch(i,delay){
   run(i,[{scale:'.42',opacity:0},{scale:'1.045',opacity:1,offset:.68},{scale:'1',opacity:1}],500,delay,'cubic-bezier(.3,.6,.4,1)')
 }
 switch(selected){
 case 0:
   enter(1,-550,0,0,820)
   enter(4,550,0,0,820)
   for(const i of [2,3]){
     parts[i].style.transformOrigin=i===2?'left center':'right center'
     run(i,[{scale:'0 1'},{scale:'1 1'}],680,390)
   }
   break
 case 1:
   enter(0,0,-420,0,800)
   enter(1,0,430,0,800)
   run(2,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],690,440)
   break
 case 2:
   // Reunir as duas metades de BRE antes do deslocamento diagonal.
   for(const [i,x,y] of [[0,30.5,18],[1,-30.5,-18]]){
     run(i,[{translate:x+'px '+y+'px'},{translate:x+'px '+y+'px',offset:.47},
       {translate:(-x*.27)+'px '+(-y*.27)+'px',offset:.69},{translate:'0px 0px'}],1030,0,'linear')
   }
   enter(2,0,125,90,540)
   enter(3,0,170,515,610)
   break
 case 3: {
   enter(0,0,-190,0,460)
   enter(4,0,190,0,460)
   punch(2,0)
   // Um lado marca por vez. A última troca termina em 6–6.
   const sequence=[0,1,1,0,0,1,0,1,1,0,0,1]
   const time=step=>step===0?0:200+step*800/3
   for(const [side,index] of [[0,1],[1,3]]){
     const changes=[0]
     sequence.forEach((s,k)=>{if(s===side)changes.push(time(k+1))})
     Array.from(parts[index].children).forEach((digit,n)=>{
       const start=changes[n],duration=(changes[n+1]??(start+310))-start
       digit.style.transformBox='fill-box'
       digit.style.transformOrigin='center'
       digit.animate([
         {opacity:0,translate:'0px 42px',scale:'.92'},
         {opacity:1,translate:'0px -5px',scale:'1.025',offset:85/duration},
         {opacity:1,translate:'0px 0px',scale:'1',offset:165/duration},
         {opacity:1,translate:'0px 0px',scale:'1'}
       ],{duration,delay:start,fill:'backwards'})
     })
   }
   break
 }
 case 4:
   punch(0,0)
   punch(1,450)
   // MATCH cresce como um único bloco, mesmo em duas linhas.
   for(const i of [2,3]){
     parts[i].style.transformBox='view-box'
     parts[i].style.transformOrigin='400px 698px'
     punch(i,900)
   }
   break
 case 5: {
   enter(0,-160,0,0)
   enter(1,-160,0,135)
   run(2,[{scale:'0 1'},{scale:'1 1'}],550)
   const steps=[]
   // Queda livre e três rebotes, com perda de energia em cada contato.
   const impacts=[0,650,1140,1390,1515]
   const gravity=2*990/650**2
   for(let t=0;t<=1515;t+=5){
     let y=gravity*t*t/2-990
     if(t>=650){
       const j=t<1140?1:t<1390?2:3
       y=gravity*(t-impacts[j])*(t-impacts[j+1])/2
     }
     const remaining=1-t/1515
     steps.push({transform:'translate('+Math.round(83*remaining)+'px,'+y.toFixed(2)+'px) rotate('+(145*remaining)+'deg)'})
   }
   run(3,steps,1515,100,'linear')
   break
 }
 case 6:
   enter(0,-735,0,0,860)
   enter(2,735,0,0,860)
   run(1,[{scale:'1 0',opacity:0},{scale:'1 1',opacity:1}],530,500)
   break
 }
}
function syncMotion(){
 replay.hidden=posterMotionOff()
 if(replay.hidden)stopPoster()
}
replay.onclick=playPoster
reduced.addEventListener('change',syncMotion)
new MutationObserver(syncMotion).observe(document.body,{attributeFilter:['class']})
syncMotion()
let posterVisible=false
new IntersectionObserver(([entry])=>{
 const visible=entry.intersectionRatio>=.42
 if(visible&&!posterVisible)playPoster()
 if(!entry.isIntersecting)stopPoster()
 posterVisible=visible
},{threshold:[0,.42]}).observe(poster)


theme(4);compose();layout()
let lastWidth=innerWidth
addEventListener('resize',()=>{
 if(innerWidth===lastWidth&&matchMedia('(pointer:coarse)').matches)return
 lastWidth=innerWidth
 layout()
})
let pending=false
addEventListener('scroll',()=>{
 if(pending)return
 pending=true
 requestAnimationFrame(()=>{pending=false;warm()})
},{passive:true})
reduced.addEventListener('change',layout)
document.fonts.ready.then(()=>{
 const probe=document.createElement('span')
 probe.style.cssText='position:fixed;visibility:hidden;top:0;left:0;font:80px carbona-variable;white-space:nowrap'
 probe.textContent='iiiiiiiiWW'
 document.body.append(probe)
 function changes(tag,a,b){
   probe.style.fontVariationSettings='"'+tag+'" '+a
   const before=probe.getBoundingClientRect().width
   probe.style.fontVariationSettings='"'+tag+'" '+b
   return before!==probe.getBoundingClientRect().width
 }
 if(!changes('wght',200,900)){
   $('#warning').hidden=false
   $('#axes').hidden=true;$('#axisNote').hidden=true
   const staticAvailable=[...document.fonts].some(f=>f.family.includes('Carbona')&&f.status==='loaded')
   $('#cuts').hidden=!staticAvailable
   if(!staticAvailable)$('#warning').textContent='Carbona indisponível. Reconecte-se ao Adobe Fonts para ver os desenhos originais e os controles de variação.'
   axes[2].parentElement.hidden=true
 }else if(!changes('MONO',0,100))axes[2].parentElement.hidden=true
 probe.remove();layout()
})

// Dois TÊNIS dividem a mesma célula com um 40IGUAIS, meio ciclo depois.
;(()=>{
 const field=$('#waveGrid'),toggle=$('#wavePause')
 if(!field)return
 let inView=false,held=false,lastGrid=''
 function sync(){
   const blocked=reduced.matches||document.body.classList.contains('paused')
   toggle.hidden=blocked
   toggle.textContent=held?'Retomar onda':'Pausar onda'
   field.classList.toggle('running',inView&&!document.hidden&&!held&&!blocked)
 }
 toggle.onclick=()=>{held=!held;sync()}
 reduced.addEventListener('change',sync)
 document.addEventListener('visibilitychange',sync)
 new MutationObserver(sync).observe(document.body,{attributeFilter:['class']})
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync()}).observe(field)
 function build(){
   const width=field.clientWidth,height=field.clientHeight
   if(!width||!height)return
   const columns=Math.max(1,Math.min(5,Math.round(width/Math.max(400,height*.82))))
   const rows=Math.max(2,Math.min(15,Math.round(height*5*columns/width)))
   const grid=columns+'x'+rows
   if(lastGrid===grid)return
   lastGrid=grid
   field.style.gridTemplateColumns='repeat('+columns+',minmax(0,1fr))'
   field.style.gridTemplateRows='repeat('+rows+',minmax(0,1fr))'
   const cells=[]
   for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
     // A frente mais pesada percorre a diagonal. Todos começam com TÊNIS.
     const lag=3.3*y/(rows-1)+1.65*x/columns
     const word=(label,cx,phase,offset=0)=>'<text class="echo" x="'+cx+'" y="95" font-size="100" style="--phase:'+(phase+offset).toFixed(3)+'s;--swap:'+phase.toFixed(3)+'s">'+label+'</text>'
     cells.push('<svg viewBox="0 0 540 106" aria-hidden="true">'+
       word('TÊNIS',134,lag-5.1)+word('TÊNIS',404,lag-5.1,.825/columns)+
       word('40IGUAIS',269,lag-11.1)+'</svg>')
   }
   field.innerHTML=cells.join('')
   measure()
 }
 function measure(){
   const svg=field.firstElementChild
   if(!svg)return
   const probe=svg.firstElementChild.cloneNode(false)
   probe.removeAttribute('class')
   probe.setAttribute('visibility','hidden')
   probe.setAttribute('font-size','100')
   svg.append(probe)
   for(const [label,space] of [['TÊNIS',252],['40IGUAIS',514]]){
     probe.textContent=label
     let span=0
     for(const [weight,angle] of [[200,0],[550,-5],[900,-10]]){
       probe.style.fontVariationSettings='"wght" '+weight+',"slnt" '+angle
       span=Math.max(span,probe.getComputedTextLength()+7)
     }
     const size=Math.min(99,space*100/span)
     for(const el of field.querySelectorAll('.echo')){
       if(el.textContent!==label)continue
       el.setAttribute('font-size',size)
       el.setAttribute('y',53+size*(label==='TÊNIS'?.45:.355))
     }
   }
   probe.remove()
 }
 build();sync()
 new ResizeObserver(build).observe(field)
 document.fonts.ready.then(measure)
})()
