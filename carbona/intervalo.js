// Intervalo de 20 segundos. O primeiro gesto espalha as bolas sem acionar links sob elas.
;(()=>{
  const image=document.querySelector('#globe img')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const delay=20000
  let timer, animation, layer, pressed=false, scatter
  function blocked(){
    return document.hidden || motion.matches || pressed ||
      document.body.classList.contains('paused') ||
      document.activeElement?.matches('input[type=text],input:not([type]),textarea,[contenteditable=true]')
  }
  function reset(){
    clearTimeout(timer)
    if(layer){
      cancelAnimationFrame(animation)
      layer.remove()
      layer=null
      scatter=null
    }
    if(!blocked())timer=setTimeout(start,delay)
  }
  function start(){
    if(blocked()||!image.naturalWidth||layer)return
    const width=innerWidth,height=innerHeight
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(3800000/(width*height)))
    const radius=Math.sqrt(width*height/(width<700?260:470))
    const balls=[]
    const canvas=document.createElement('canvas')
    canvas.setAttribute('aria-hidden','true')
    canvas.id='intervalo'
    canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:999;touch-action:pan-y pinch-zoom'
    canvas.width=Math.round(width*scale)
    canvas.height=Math.round(height*scale)
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    layer=canvas
    document.body.append(canvas)
    const icon=document.createElement('canvas')
    const size=Math.ceil(2.7*radius*scale)
    icon.width=icon.height=size
    const pen=icon.getContext('2d')
    pen.drawImage(image,0,0,size,size)
    pen.strokeStyle='#010101'
    pen.lineWidth=Math.max(2,size*.011)
    pen.beginPath()
    pen.arc(size/2,size/2,size/2-pen.lineWidth/2,0,2*Math.PI)
    pen.stroke()
    let area=0,elapsed=0,previous=performance.now(),next=0,filledAt=0
    function drop(){
      const r=radius*(.76+Math.random()*.49)
      const x=r+Math.random()*(width-2*r)
      balls.push({r,x,y:-r,vx:(Math.random()-.5)*width*.35,vy:height*.14,
        angle:Math.random()*6.28,spin:(Math.random()-.5)*8})
      area+=Math.PI*r*r
    }
    let clearing=false, lastX, lastY
    function wake(){
      if(animation)return
      previous=performance.now()
      animation=requestAnimationFrame(tick)
    }
    function launch(b,x,y){
      const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)||1
      const speed=Math.min(height*.95,radius*17)
      b.vx=dx/d*speed+(Math.random()-.5)*speed*.45
      b.vy=(dy/d*.85-.55)*speed
      b.spin=b.vx/b.r
      b.flying=true
    }
    function sweep(x,y){
      clearing=true
      const diagonal=Math.hypot(width,height)
      for(const b of balls){
        if(!b.flying&&b.at==null){
          b.at=elapsed+.55*Math.hypot(b.x-x,b.y-y)/diagonal
          b.fromX=x
          b.fromY=y
        }
      }
      wake()
    }
    scatter=(event,tap)=>{
      const x=event.clientX,y=event.clientY
      if(tap){clearTimeout(timer);sweep(x,y);return}
      // Distância ao trajeto entre eventos, inclusive com o mouse rápido.
      const ax=lastX??x,ay=lastY??y
      lastX=x;lastY=y
      const dx=x-ax,dy=y-ay
      let hit=false
      for(const b of balls){
        if(b.flying||b.at!=null)continue
        const t=Math.max(0,Math.min(1,((b.x-ax)*dx+(b.y-ay)*dy)/(dx*dx+dy*dy||1)))
        const px=ax+dx*t,py=ay+dy*t
        if(Math.hypot(b.x-px,b.y-py)<b.r+radius*1.35){
          launch(b,px,py)
          hit=true
        }
      }
      if(!hit)return
      clearing=true
      clearTimeout(timer)
      timer=setTimeout(()=>sweep(x,y),2200)
      wake()
    }
    function step(dt){
      for(const b of balls){
        if(!b.flying&&elapsed>=b.at)launch(b,b.fromX,b.fromY)
        b.vy+=height*3.3*dt
        b.x+=b.vx*dt
        b.y+=b.vy*dt
        b.angle+=b.spin*dt
      }
      // Resolver os contatos entre discos e dissipar energia a cada quique.
      for(let pass=0;pass<4;pass++){
        for(let i=0;i<balls.length;i++){
          const a=balls[i]
          if(a.flying)continue
          for(let j=0;j<i;j++){
            const b=balls[j]
            if(b.flying)continue
            const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r
            const d2=dx*dx+dy*dy
            if(d2>=rr*rr||!d2)continue
            const d=Math.sqrt(d2),nx=dx/d,ny=dy/d
            const f=b.r*b.r/(a.r*a.r+b.r*b.r)
            const gap=rr-d
            a.x-=nx*gap*f;a.y-=ny*gap*f
            b.x+=nx*gap*(1-f);b.y+=ny*gap*(1-f)
            const speed=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny
            if(speed>=0)continue
            const impulse=-speed*(speed < -height*.22?1.52:1)
            a.vx-=nx*impulse*f;a.vy-=ny*impulse*f
            b.vx+=nx*impulse*(1-f);b.vy+=ny*impulse*(1-f)
            a.spin*=.94;b.spin*=.94
            a.vx*=.994;b.vx*=.994
          }
          if(a.x<a.r||a.x>width-a.r){
            a.x=Math.max(a.r,Math.min(width-a.r,a.x))
            a.vx*=-.65
          }
          if(a.y>height-a.r){
            a.y=height-a.r
            a.vy=a.vy>height*.21?-a.vy*.62:0
            a.vx*=.94
            a.spin=a.spin*.65+.35*a.vx/a.r
          }
        }
      }
    }
    function tick(now){
      animation=0
      const dt=Math.min(.05,(now-previous)/1000)
      previous=now;elapsed+=dt
      if(!clearing&&!filledAt&&elapsed>=next){
        drop()
        next=elapsed+Math.max(.034,.6*Math.exp(-elapsed*.54))*(.65+Math.random()*.7)
        if(area>width*height*1.02)filledAt=elapsed
      }
      const count=Math.ceil(dt*100)
      for(let i=0;i<count;i++)step(dt/count)
      for(let i=balls.length-1;i>=0;i--){
        const b=balls[i]
        if(b.flying&&(b.y>height+b.r||b.x < -b.r||b.x>width+b.r))balls.splice(i,1)
      }
      if(clearing&&!balls.length){reset();return}
      ctx.resetTransform()
      ctx.clearRect(0,0,canvas.width,canvas.height)
      for(const b of balls){
        const c=Math.cos(b.angle)*scale,s=Math.sin(b.angle)*scale
        ctx.setTransform(c,s,-s,c,b.x*scale,b.y*scale)
        ctx.drawImage(icon,-b.r,-b.r,2*b.r,2*b.r)
      }
      if(clearing||!filledAt||elapsed-filledAt<1.7)animation=requestAnimationFrame(tick)
    }
    animation=requestAnimationFrame(tick)
  }
  const options={capture:true,passive:true}
  window.addEventListener('pointermove',e=>{
    if(layer)scatter(e,false)
    else reset()
  },options)
  window.addEventListener('click',e=>{
    if(layer&&e.target===layer)scatter(e,true)
    else reset()
  },options)
  for(const event of ['keydown','input','scroll','wheel','focusin','resize','pageshow']){
    window.addEventListener(event,reset,options)
  }
  window.addEventListener('focusout',()=>{if(!layer)reset()},options)
  window.addEventListener('pointerdown',e=>{
    pressed=true
    if(layer)scatter(e,false)
    else reset()
  },options)
  for(const event of ['pointerup','pointercancel']){
    window.addEventListener(event,e=>{
      pressed=false
      if(layer)scatter(e,true)
      else reset()
    },options)
  }
  window.addEventListener('blur',()=>{pressed=false;reset()})
  document.addEventListener('visibilitychange',reset)
  motion.addEventListener('change',reset)
  new MutationObserver(reset).observe(document.body,{attributeFilter:['class']})
  reset()
})()
