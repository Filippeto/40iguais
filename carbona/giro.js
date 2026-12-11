// O desenho plano se comprime nas laterais e volta à largura original no centro.
const globe=$('#globe'), orb=$('#orb'), pause=$('#pause')
let rotation=.35, tilt=.12, morph=0, target=0, dragging=null
let paused=reduced.matches, visible=false, frame=0, last=0
const symbolImage=globe.querySelector('img')
let renderMark
function prepareMark(){
 const size=Math.min(640,Math.max(192,Math.round(orb.clientWidth*(devicePixelRatio||1)*1.6)))
 if(renderMark&&size===orb.width)return
 const sheet=document.createElement('canvas')
 sheet.width=sheet.height=size
 const pen=sheet.getContext('2d'),ctx=orb.getContext('2d')
 if(!pen||!ctx)return
 pen.fillStyle='#f4ff1f'
 pen.fillRect(0,0,size,size)
 pen.drawImage(symbolImage,0,0,size,size)
 const source=new Uint32Array(pen.getImageData(0,0,size,size).data.buffer)
 orb.width=orb.height=size
 const image=ctx.createImageData(size,size), pixels=new Uint32Array(image.data.buffer)
 // Cada linha percorre a largura do disco naquela altura. Repetimos o emblema a cada meia-volta.
 const period=2048, phase=new Uint16Array(size*size), strips=new Uint32Array(period*size)
 const r=size/2
 for(let y=0;y<size;y++){
   const span=Math.sqrt(r*r-(y+.5-r)**2)
   for(let x=0;x<size;x++){
     const u=Math.max(-1,Math.min(1,(x+.5-r)/span))
     phase[y*size+x]=Math.round(period*(.5+Math.asin(u)/Math.PI))
   }
   for(let i=0;i<period;i++){
     const x=Math.floor(r+span*Math.sin(Math.PI*(i/period-.5)))
     strips[y*period+i]=source[y*size+x]
   }
 }
 let previous=-1
 renderMark=angle=>{
   const offset=Math.round(-angle*period/Math.PI)&(period-1)
   if(offset===previous)return
   previous=offset
   for(let y=0,k=0;y<size;y++){
     const row=y*period
     for(let x=0;x<size;x++,k++)pixels[k]=strips[row+((phase[k]+offset)&(period-1))]
   }
   ctx.putImageData(image,0,0)
 }
 draw()
 globe.classList.add('loaded')
}
function draw(){
 const t=morph*morph*(3-2*morph)
 const angle=rotation-.35
 const phase=angle-.38*Math.sin(2*angle)
 const turn=phase-Math.PI*Math.round(phase/Math.PI)
 if(renderMark)renderMark(turn*(1-t))
 orb.style.transform='rotate('+((tilt-.29+.1*Math.sin(2*angle))*(1-t))+'rad)'
}
function animate(now){
 frame=0
 if(!visible||document.hidden)return
 const dt=Math.min(60,now-last)
 last=now
 if(!paused&&!dragging&&!target)rotation+=dt*.00051
 morph+=Math.sign(target-morph)*Math.min(Math.abs(target-morph),dt/690)
 draw()
 if(morph!==target||(!paused&&!target&&!dragging))frame=requestAnimationFrame(animate)
}
function wake(){
 if(!frame)frame=requestAnimationFrame(animate)
}
function setPause(value){
 paused=value
 document.body.classList.toggle('paused',value)
 warm()
 pause.textContent=value?'Girar bola':'Pausar giro'
 wake()
}
pause.onclick=()=>setPause(!paused)
reduced.addEventListener('change',()=>setPause(reduced.matches))
setPause(paused)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake()}).observe(globe)
document.addEventListener('visibilitychange',wake)
function reveal(){
 target=1-target
 globe.setAttribute('aria-pressed',String(!!target))
 if(reduced.matches||paused)morph=target
 spinWeight=900
 spinAngle=target?-10:0
 warm();wake()
}
function turn(dx,dy){
 rotation+=dx*.016
 tilt=Math.max(-1,Math.min(1,tilt+dy*.012))
 spinWeight=Math.round(200+700*(.5+.5*Math.cos(rotation-.35)))
 spinAngle=-10*clamp(.5-.5*tilt)
 if(target){target=morph=0;globe.setAttribute('aria-pressed','false')}
 warm();draw()
}
globe.onpointerdown=e=>{
 if(!e.isPrimary)return
 globe.setPointerCapture(e.pointerId)
 dragging={x:e.clientX,y:e.clientY,travel:0}
}
globe.onpointermove=e=>{
 if(!dragging||!e.isPrimary)return
 const dx=e.clientX-dragging.x,dy=e.clientY-dragging.y
 dragging.travel+=Math.hypot(dx,dy)
 dragging.x=e.clientX;dragging.y=e.clientY
 if(e.pointerType==='touch'&&!dragging.horizontal){
   if(dragging.travel<=6||Math.abs(dy)>Math.abs(dx))return
   dragging.horizontal=true
 }
 if(dragging.travel>4)turn(dx,dy)
}
globe.onpointerup=e=>{
 if(!e.isPrimary)return
 if(dragging&&dragging.travel<5)reveal()
 dragging=null;wake()
}
globe.onpointercancel=()=>{dragging=null;wake()}
globe.onclick=e=>{if(e.detail===0)reveal()}
globe.onkeydown=e=>{
 const direction={ArrowRight:[28,0],ArrowLeft:[-28,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[e.key]
 if(direction){e.preventDefault();turn(...direction)}
}

function initMark(){
 if(location.protocol==='file:')return
 prepareMark()
 let resizeTimer
 new ResizeObserver(()=>{
   clearTimeout(resizeTimer)
   resizeTimer=setTimeout(prepareMark,180)
 }).observe(globe)
}
if(symbolImage.complete&&symbolImage.naturalWidth)initMark()
else symbolImage.addEventListener('load',initMark,{once:true})
