export function animateRidge(root:HTMLElement){
 const title=root.querySelector('h1')!
 const header=root.querySelector('header')!
 const words=Array.from(title.querySelectorAll<HTMLElement>('b,i'))
 const destinations=header.querySelectorAll<HTMLElement>('b,i')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const clamp=(x:number)=>Math.max(0,Math.min(1,x))
 let path:{x:number,y:number,s:number}[]=[]
 function measure(){
  words.forEach(w=>w.style.transform='')
  path=words.map((w,i)=>{
   const a=w.getBoundingClientRect(),b=destinations[i].getBoundingClientRect()
   return {x:b.left-a.left,y:b.top-a.top,s:b.height/a.height}
  })
  scroll()
 }
 function scroll(){
  const t=clamp(scrollY/(root.clientHeight*.39))
  const p=motion.matches?Number(t>.4):t*t*(3-2*t)
  words.forEach((w,i)=>{
   const {x,y,s}=path[i]
   const arc=i&&innerWidth<=innerHeight?Math.sin(p*Math.PI)*p*p*.37*Math.min(innerWidth,root.clientHeight*.73):0
   w.style.transform='translate3d('+(x*p+arc)+'px,'+y*p+'px,0) scale('+(1+(s-1)*p)+')'
  })
  header.style.setProperty('--solid',String(clamp((p-.6)*2.5)))
  header.classList.toggle('locked',p===1)
 }
 measure()
 document.fonts.ready.then(()=>{if(root.isConnected)measure()})
 window.addEventListener('resize',measure)
 window.addEventListener('scroll',scroll,{passive:true})
 const film=root.querySelector('video')!
 const toggle=root.querySelector<HTMLButtonElement>('.playback')!
 let visible=true,paused=false
 function playback(){
  toggle.hidden=motion.matches
  toggle.textContent=paused?'Play scene':'Pause scene'
  if(motion.matches||!visible||paused||document.hidden){
   film.pause()
   return
  }
  if(!film.hasAttribute('src'))film.src='/ridge-glide.mp4'
  film.muted=true
  film.play().catch(()=>{if(!film.paused||!visible||document.hidden)return;paused=true;toggle.textContent='Play scene'})
 }
 function pause(){paused=!paused;playback()}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()})
 observer.observe(root)
 toggle.addEventListener('click',pause)
 motion.addEventListener('change',playback)
 document.addEventListener('visibilitychange',playback)
 playback()
 return ()=>{
  observer.disconnect()
  film.pause()
  toggle.removeEventListener('click',pause)
  document.removeEventListener('visibilitychange',playback)
  motion.removeEventListener('change',playback)
  window.removeEventListener('resize',measure)
  window.removeEventListener('scroll',scroll)
 }
}







