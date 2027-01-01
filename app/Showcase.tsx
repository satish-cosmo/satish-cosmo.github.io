'use client'
import {useEffect,useRef} from 'react'

export default function Showcase({projects}:{projects:string[][]}){
 const panel=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const videos=panel.current!.querySelectorAll('video')
  const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
    const video=entry.target as HTMLVideoElement
    if(motion.matches||!entry.isIntersecting)video.pause()
    else video.play().catch(()=>{})
   }
  })
  function sync(){
   observer.disconnect()
   videos.forEach(video=>observer.observe(video))
  }
  sync()
  motion.addEventListener('change',sync)
  return ()=>{observer.disconnect();motion.removeEventListener('change',sync)}
 },[])
 return <div ref={panel} className="projects split">
  {projects.map(([name,type,key,url])=>
   <a key={key} href={url}>
    <span className={key}><video muted playsInline loop preload="none" poster={'/'+key+'.webp'} src={'/'+key+'.mp4'} aria-hidden="true"/></span>
    <strong>{name} ↗</strong><small>{type}</small>
   </a>
  )}
 </div>
}
