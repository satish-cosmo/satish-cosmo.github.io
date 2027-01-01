export function bindPaper(volume:HTMLElement,motion:MediaQueryList,update:()=>void){
 const desk=volume.parentElement!
 const pages=Array.from(volume.querySelectorAll('section'))
 let active=pages[0],frame=0
 let layers:HTMLElement[]=[]
 let gesture:{id:number,x:number,y:number,dir:number,p:number,start:number,corner:boolean}|undefined
 let pending:HTMLElement|undefined
 let render=(p:number,lift:number)=>{}
 let suppress=false
 const handles=[-1,1].map(dir=>{
  const el=document.createElement('button')
  el.type='button'
  el.className='turn-corner '+(dir===1?'next':'prev')
  el.setAttribute('aria-label',dir===1?'Next page':'Previous page')
  el.title='Drag or click to turn'
  el.onclick=()=>go(pages[pages.indexOf(active)+dir])
  volume.append(el)
  return el
 })
 function reset(){
  cancelAnimationFrame(frame)
  layers.forEach(el=>el.remove())
  layers=[]
  pending=undefined
  gesture=undefined
  volume.classList.remove('turning')
 }
 function show(page:HTMLElement){
  reset()
  active=page
  pages.forEach(item=>item.hidden=item!==page)
  handles[0].hidden=page===pages[0]
  handles[1].hidden=page===pages.at(-1)
  desk.querySelectorAll('a').forEach(a=>{
   if(a.hash==='#'+page.id)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  })
 }
 function prepare(page:HTMLElement){
  pending=page
  if(motion.matches)return
  const reverse=pages.indexOf(page)<pages.indexOf(active)
  const mobile=innerWidth<=800
  const w=volume.clientWidth,h=volume.clientHeight
  volume.classList.add('turning')
  function layer(source?:HTMLElement){
   const wrap=document.createElement('div')
   wrap.inert=true
   wrap.className='paper-layer'
   if(reverse)wrap.style.transform='scaleX(-1)'
   const surface=document.createElement('div')
   surface.className='surface'
   if(source){
    const copy=source.cloneNode(true) as HTMLElement
    copy.hidden=false
    copy.classList.add('leaf')
    if(reverse)copy.style.transform='scaleX(-1)'
    surface.append(copy)
   }else surface.classList.add('paper-back')
   wrap.append(surface)
   volume.append(wrap)
   layers.push(wrap)
   return surface
  }
  layer(page)
  const front=layer(active)
  const back=layer(mobile?undefined:page)
  const shadow=back.parentElement!
  // Reflect the free edge around the diagonal crease. Its angle flattens at both ends.
  render=(p,lift)=>{
   const bend=Math.sin(Math.PI*p)
   const x=w*(1-p*(mobile?1:.5))
   const slope=Math.min(.44,w/h*(.16+lift))*bend
   const top=x+h*slope
   const a=Math.atan(slope)
   const radius=Math.max(1,Math.min(w*.085,95)*bend)
   front.style.clipPath='polygon(0 0,'+top+'px 0,'+x+'px 100%,0 100%)'
   // Bow the lifted outer edge while keeping the two ends attached.
   const bow=radius*.28
   const curve=Array.from({length:17},(_,i)=>{
    const t=1-i/16
    return (bow*4*t*(1-t))+'px '+(100*t)+'%'
   })
   back.style.clipPath='polygon('+(w-top)+'px 0,'+(w-x)+'px 100%,'+curve.join(',')+')'
   back.style.transformOrigin=(w-x)+'px 100%'
   back.style.transform='translateX('+(2*x-w)+'px) rotate('+(2*a)+'rad)'
   shadow.style.filter='drop-shadow('+(-radius*.23)+'px '+radius*.16+'px '+radius*.32+'px rgba(30,16,4,'+(.44*bend)+'))'
   const edge=(w-x)*Math.cos(a)
   back.style.setProperty('--curl','linear-gradient('+(Math.PI/2-a)+'rad,transparent '+(edge-radius*2)+'px,#401e0036 '+(edge-radius*.85)+'px,#fff7 '+(edge-radius*.22)+'px,#4a240038 '+edge+'px)')
   front.style.setProperty('--curl','linear-gradient('+(Math.PI/2+a)+'rad,transparent '+(top*Math.cos(a)-radius)+'px,#25140042 '+top*Math.cos(a)+'px)')
  }
 }
 function finish(page:HTMLElement){
  show(page)
  if(location.hash!=='#'+page.id)history.pushState(null,'','#'+page.id)
  desk.scrollIntoView({behavior:'instant'})
  page.tabIndex=-1
  page.focus({preventScroll:true})
  update()
 }
 function settle(from:number,complete:boolean,lift=.1){
  const page=pending!
  const end=complete?1:0
  const start=performance.now(),duration=motion.matches?0:Math.max(170,Math.abs(end-from)*810)
  function tick(now:number){
   const t=duration?Math.min(1,(now-start)/duration):1
   if(t===1){if(complete)finish(page);else reset();return}
   const easing=from===0?t*t*(3-2*t):1-(1-t)**3
   render(from+(end-from)*easing,lift)
   frame=requestAnimationFrame(tick)
  }
  tick(start)
 }
 function go(page:HTMLElement){
  if(!page)return
  reset()
  desk.scrollIntoView({behavior:'instant'})
  update()
  if(active===page||motion.matches)return finish(page)
  prepare(page)
  settle(0,true)
 }
 function down(e:PointerEvent){
  suppress=false
  if(!e.isPrimary||e.button!==0||pending)return
  const corner=(e.target as Element).closest('.turn-corner')
  if(!corner&&e.pointerType==='mouse')return
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,dir:corner?corner===handles[1]?1:-1:0,p:0,start:performance.now(),corner:!!corner}
 }
 function move(e:PointerEvent){
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  const dx=g.x-e.clientX,dy=g.y-e.clientY
  if(!pending){
   if(Math.abs(dx)<7)return
   if(!g.corner&&Math.abs(dy)>Math.abs(dx)){gesture=undefined;return}
   if(!g.dir)g.dir=Math.sign(dx)
   const page=pages[pages.indexOf(active)+g.dir]
   if(!page||dx*g.dir<0)return
   volume.setPointerCapture(e.pointerId)
   suppress=true
   prepare(page)
  }
  g.p=Math.min(.995,Math.max(0,dx*g.dir/volume.clientWidth/(innerWidth<=800?1.45:1)))
  if(!motion.matches)render(g.p,Math.min(.32,Math.max(0,dy/volume.clientHeight)))
 }
 function up(e:PointerEvent){
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  gesture=undefined
  if(!pending)return
  const speed=(g.x-e.clientX)*g.dir/Math.max(1,performance.now()-g.start)
  settle(g.p,e.type==='pointerup'&&(g.p>.23||g.p>.055&&speed>.32),Math.min(.32,Math.max(0,(g.y-e.clientY)/volume.clientHeight)))
 }
 function block(e:MouseEvent){
  if(suppress&&e.detail){e.preventDefault();e.stopPropagation();suppress=false}
 }
 function restore(){
  const destination=pages.find(item=>'#'+item.id===location.hash)
  show(destination||pages[0])
  if(destination)desk.scrollIntoView({behavior:'instant'})
  update()
 }
 function navigate(e:MouseEvent){
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  const link=(e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
  if(!link)return
  const page=pages.find(item=>'#'+item.id===link.hash)
  if(page){e.preventDefault();go(page)}
  else if(link.hash==='#top'){e.preventDefault();show(pages[0]);history.pushState(null,'','#top');window.scrollTo({top:0,behavior:'instant'});update()}
 }
 restore()
 const controller=new AbortController()
 const opts={signal:controller.signal}
 window.addEventListener('hashchange',restore,opts)
 document.addEventListener('click',navigate,opts)
 volume.addEventListener('click',block,{...opts,capture:true})
 volume.addEventListener('pointerdown',down,opts)
 volume.addEventListener('pointermove',move,opts)
 volume.addEventListener('pointerup',up,opts)
 volume.addEventListener('pointercancel',up,opts)
 return ()=>{controller.abort();reset();handles.forEach(el=>el.remove())}
}

