// A esfera da revista e as letras compartilham o mesmo gesto.
const globe=$('#globe'), orb=$('#orb'), pause=$('#pause')
let model, rotation=.35, tilt=.12, morph=0, target=0, dragging=null
let paused=reduced.matches, visible=false, frame=0, last=0
function draw(){
 if(model)model.render(rotation+Math.PI*morph,tilt*(1-morph),-.12,morph)
 else globe.querySelector('img').style.transform='rotate('+rotation+'rad)'
}
function animate(now){
 frame=0
 if(!visible||document.hidden)return
 const dt=Math.min(60,now-last)
 last=now
 if(!paused&&!dragging&&!target)rotation+=dt*.00042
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
if(window.createTennisBall)window.createTennisBall(orb).then(m=>{
 model=m;draw();globe.classList.add('loaded');wake()
}).catch(()=>globe.classList.add('flat'))

