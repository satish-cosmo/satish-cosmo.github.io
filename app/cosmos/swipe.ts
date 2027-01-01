import {stops} from './content'

export function reveal(layer:HTMLElement,progress:number,direction:number){
 const edge=100*(1-progress)
 const slope=5*Math.sin(progress*Math.PI)
 const a=edge-slope,b=edge+slope
 layer.style.clipPath=direction===1?
  'polygon('+a+'% 0,100% 0,100% 100%,'+b+'% 100%)':
  'polygon(0 0,'+(100-a)+'% 0,'+(100-b)+'% 100%,0 100%)'
 layer.style.transform='translate3d('+direction*(1-progress)*8+'%,0,0)'
}

export function bindSwipe(main:HTMLElement,signal:AbortSignal,index:number,
 preview:(index:number)=>HTMLElement|null,commit:(index:number)=>void){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const neighbor=(dir:number)=>(index+dir+stops.length)%stops.length
 let gesture:{id:number,x:number,y:number,last:number,time:number,velocity:number}|undefined
 let direction=0,progress=0,settling=false,blockClick=false
 let layer:HTMLElement|undefined
 const options={signal}
 let visible=0
 function paint(value:number){
  progress=value
  if(reduced.matches)return
  if(visible!==direction){
   visible=direction
   layer=preview(neighbor(direction))??undefined
  }
  if(layer)reveal(layer,progress,direction)
 }
 function reset(){
  if(layer&&!signal.aborted)preview(-1)
  layer=undefined;visible=0
  gesture=undefined;direction=0;progress=0;settling=false
  main.classList.remove('swiping')
 }
 function down(e:PointerEvent){
  blockClick=false
  if(main.classList.contains("navigating")||settling||!e.isPrimary||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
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
   main.classList.add('swiping','hint-used')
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
  const duration=reduced.matches?0:Math.min(flick?205:310,85+Math.abs(Number(accept)-from)*245)
  settling=true
  function finish(time:number){
   if(!settling||signal.aborted)return
   const t=duration?Math.min(1,(time-start)/duration):1
   paint(from+(Number(accept)-from)*(1-(1-t)**3))
   if(t<1){requestAnimationFrame(finish);return}
   if(!accept){reset();return}
   if(layer){layer.style.clipPath='';layer.style.transform=''}
   commit(neighbor(direction))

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
 if(!reduced.matches){
  for(const dir of [-1,1]){
   const src=['','/deal.webp','/shop.webp','/cosmos-cover.jpg','',''][neighbor(dir)]
   if(src){const img=new Image();img.src=src}
  }
 }
}


