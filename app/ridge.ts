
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
  header.style.setProperty("--read",String(clamp(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))))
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
 const field=root.querySelector<HTMLCanvasElement>('.meadow')!
 const ctx=field.getContext('2d')!
 const toggle=root.querySelector<HTMLButtonElement>('.playback')!
 let seed=2029
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const flies=Array.from({length:62},()=>[random(),random(),random()*6.28,random()])
 let frame=0,paused=false,visible=true,last=0,time=0
 function render(now:number){
  frame=0
  if(!visible||paused||motion.matches||document.hidden)return
  frame=requestAnimationFrame(render)
  if(now-last<32)return
  const dt=Math.min(50,now-last)*.001;last=now;time+=dt
  const w=field.clientWidth,h=field.clientHeight,d=Math.min(2,devicePixelRatio)
  if(field.width!==Math.round(w*d)||field.height!==Math.round(h*d)){
   field.width=Math.round(w*d);field.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const {sin,cos}=Math,depth=h/.46
  const night=clamp((Number(getComputedStyle(root).getPropertyValue('--night'))-.38)*2.2)
  ctx.globalCompositeOperation='lighter'
  ctx.globalAlpha=night
  for(const [u,v,p,r] of flies){
   const x=u*w+sin(time*.43+p)*22,y=(.06+v*.77)*h+cos(time*.65+p)*13
   const alpha=(.5+.5*sin(time*(1.3+r)+p))**3
   ctx.fillStyle="rgba(255,245,158,"+alpha+")";ctx.beginPath();ctx.arc(x,y,.7+r,0,Math.PI*2);ctx.fill()
   const halo=ctx.createRadialGradient(x,y,0,x,y,3+r*7)
   halo.addColorStop(0,'rgba(255,237,155,'+alpha+')');halo.addColorStop(.24,'rgba(246,183,44,'+alpha*.4+')');halo.addColorStop(1,'#ffb63300')
   ctx.fillStyle=halo;ctx.fillRect(x-11,y-11,22,22)
  }
  ctx.globalAlpha=1
  ctx.globalCompositeOperation='source-over'
 }
 function playback(){cancelAnimationFrame(frame);render(performance.now());
  toggle.hidden=motion.matches
  toggle.textContent=paused?'Play scene':'Pause scene'
  toggle.classList.toggle('stopped',paused)
  if(motion.matches||!visible||paused||document.hidden){
   film.pause()
   return
  }
  if(!film.hasAttribute('src'))film.src='/golden-wind.mp4'
  film.muted=true
  film.play().catch(()=>{
   if(!visible||document.hidden||motion.matches||!film.paused)return
   paused=true;toggle.textContent='Play scene';toggle.classList.add('stopped')
  })
 }
 function pause(){paused=!paused;playback()}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()})
 observer.observe(root)
 toggle.addEventListener('click',pause)
 motion.addEventListener('change',playback)
 document.addEventListener('visibilitychange',playback)
 playback()
 return ()=>{
  observer.disconnect();cancelAnimationFrame(frame);film.pause()
  toggle.removeEventListener('click',pause)
  motion.removeEventListener('change',playback)
  document.removeEventListener('visibilitychange',playback)
  window.removeEventListener('resize',measure)
  window.removeEventListener('scroll',scroll)
 }
}
