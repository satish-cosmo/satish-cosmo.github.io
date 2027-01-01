const chapters=['about','work','book','tools','contact']

export function bindSwipe(main:HTMLElement,signal:AbortSignal){
 const index=chapters.findIndex(id=>main.querySelector('#'+id))
 if(index<0)return
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const cache=new Map<number,HTMLElement>()
 const path=(direction:number)=>'/'+chapters[(index+direction+chapters.length)%chapters.length]+'.html'
 let gesture:{id:number,x:number,y:number,last:number,time:number,velocity:number}|undefined
 let direction=0,progress=0,settling=false,blockClick=false
 let layer:HTMLElement|undefined
 const options={signal}
 const load=async(dir:number)=>{
  try{
   const response=await fetch(path(dir),{signal,priority:'low'})
   if(!response.ok)return
   const page=new DOMParser().parseFromString(await response.text(),'text/html').querySelector<HTMLElement>('main.cosmos')
   if(!page||signal.aborted)return
   page.querySelectorAll('script,header,.intro-ring,.sr-title').forEach(el=>el.remove())
   page.removeAttribute('id')
   page.inert=true
   page.classList.add('swipe-preview')
   page.querySelectorAll('video').forEach(el=>el.removeAttribute('src'))
   const cover=page.querySelector<HTMLImageElement>('.jacket img')
   if(cover){const image=new Image();image.decoding='async';image.src=cover.src}
   cache.set(dir,page)
   if(direction===dir&&!layer&&!settling)paint(progress)
  }catch{/* Static links remain available offline. */}
 }
 function paint(value:number){
  progress=value
  if(reduced.matches)return
  const incoming=cache.get(direction)
  if(incoming!==layer){
   layer?.remove()
   layer=incoming
   if(layer)main.append(layer)
  }
  if(layer){
   const edge=100*(1-progress)
   const slope=5*Math.sin(progress*Math.PI)
   const a=edge-slope,b=edge+slope
   const clip=direction===1?
    'polygon('+a+'% 0,100% 0,100% 100%,'+b+'% 100%)':
    'polygon(0 0,'+(100-a)+'% 0,'+(100-b)+'% 100%,0 100%)'
   layer.style.clipPath=clip
   layer.style.transform='translate3d('+direction*(1-progress)*8+'%,0,0)'
  }
 }
 function reset(){
  layer?.remove();layer=undefined
  gesture=undefined;direction=0;progress=0;settling=false
  main.classList.remove('swiping','swipe-commit')
  delete document.documentElement.dataset.swiped
 }
 function down(e:PointerEvent){
  blockClick=false
  if(settling||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  if((e.target as Element).closest('header,.reach,.turn,button,input,textarea,select,[contenteditable]'))return
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,time:e.timeStamp,velocity:0}
 }
 function move(e:PointerEvent){
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  const dx=g.x-e.clientX,dy=g.y-e.clientY
  if(!direction){
   if(Math.max(Math.abs(dx),Math.abs(dy))<9)return
   if(Math.abs(dx)<Math.abs(dy)*1.3){gesture=undefined;return}
   main.setPointerCapture(g.id)
   main.classList.add('swiping')
   blockClick=true
  }
  direction=Math.sign(dx)||direction
  g.velocity=.35*g.velocity+.65*(g.last-e.clientX)/Math.max(6,e.timeStamp-g.time)
  g.last=e.clientX;g.time=e.timeStamp
  paint(Math.min(1,Math.abs(dx)/main.clientWidth))
 }
 function end(e:PointerEvent){
  const g=gesture
  if(!g||g.id!==e.pointerId)return
  gesture=undefined
  if(!direction)return
  const flick=e.timeStamp-g.time<115&&direction*g.velocity>.43&&progress>.06
  const accept=e.type==='pointerup'&&(progress>.26||flick)
  const start=performance.now(),from=progress
  const duration=reduced.matches?0:Math.min(390,130+Math.abs(Number(accept)-from)*280)
  settling=true
  function finish(time:number){
   if(!settling||signal.aborted)return
   const t=duration?Math.min(1,(time-start)/duration):1
   paint(from+(Number(accept)-from)*(1-(1-t)**3))
   if(t<1){requestAnimationFrame(finish);return}
   if(!accept){reset();return}
   const url=path(direction)
   if(layer){
    main.classList.add('swipe-commit')
    document.documentElement.dataset.swiped=''
    try{sessionStorage.setItem('swipe-to',url)}catch{}
   }
   location.assign(url)
  }
  requestAnimationFrame(finish)
 }
 main.addEventListener('pointerdown',down,options)
 window.addEventListener('pointermove',move,options)
 window.addEventListener('pointerup',end,options)
 window.addEventListener('pointercancel',end,options)
 window.addEventListener('blur',()=>{if(gesture)reset()},options)
 main.addEventListener('dragstart',e=>{if(gesture)e.preventDefault()},options)
 main.addEventListener('click',e=>{
  if(blockClick&&e.detail){e.preventDefault();e.stopImmediatePropagation();blockClick=false}
 },{signal,capture:true})
 window.addEventListener('pageshow',e=>{if(e.persisted)reset()},options)
 signal.addEventListener('abort',reset,{once:true})
 if(!reduced.matches){void load(-1);void load(1)}
}

