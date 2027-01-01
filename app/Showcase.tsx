'use client'
import {useEffect,useRef,useState} from 'react'

export default function Showcase(){
 const [split,set]=useState(50)
 const [hover,preview]=useState<number|null>(null)
 const [paused,pause]=useState(false)
 const panel=useRef<HTMLDivElement>(null)
 const current=hover??split
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const sync=()=>pause(motion.matches)
  sync()
  motion.addEventListener('change',sync)
  return ()=>motion.removeEventListener('change',sync)
 },[])
 useEffect(()=>{
  const box=panel.current!
  const videos=box.querySelectorAll('video')
  const observer=new IntersectionObserver(([entry])=>{
   videos.forEach(video=>{
    if(paused||!entry.isIntersecting)video.pause()
    else video.play().catch(()=>{})
   })
  })
  observer.observe(box)
  return ()=>observer.disconnect()
 },[paused])
 return <div ref={panel} className="showcase" style={{'--split':current+'%'} as React.CSSProperties}>
  <div className="split" data-expanded={current>55?"deal":current<45?"shop":"none"} onPointerMove={e=>{
   if(e.pointerType!=='mouse'||e.buttons)return
   const rect=e.currentTarget.getBoundingClientRect()
   const x=(e.clientX-rect.left)/rect.width
   if(Math.abs(x-current/100)*rect.width>30)preview(x<current/100?78:22)
  }} onPointerLeave={()=>preview(null)}>
   <div className="deal"><video muted playsInline loop preload="none" poster="/deal.webp" src="/deal.mp4" aria-label="TruNego negotiation preview"/></div>
   <div className="shop"><video muted playsInline loop preload="none" poster="/shop.webp" src="/shop.mp4" aria-label="Basketly storefront preview"/></div>
   <span aria-hidden="true" className="handle">↔</span>
   <input type="range" min="12" max="88" value={current} onChange={e=>{preview(null);set(+e.target.value)}} aria-label="Drag to expand TruNego or Basketly" aria-valuetext={'TruNego '+current+'%, Basketly '+(100-current)+'%'} onDoubleClick={()=>set(50)}/>
  </div>
  <div className="controls">
   <button onClick={()=>set(88)}>← TruNego</button>
   <button onClick={()=>set(50)}>Split view</button>
   <button onClick={()=>pause(!paused)}>{paused?'Play':'Pause'}</button>
   <button onClick={()=>set(12)}>Basketly →</button>
  </div>
 </div>
}

