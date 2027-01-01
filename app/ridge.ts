import {meadowCamera} from './meadow'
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
 const camera=meadowCamera(root)
 const field=root.querySelector<HTMLCanvasElement>('.meadow')!
 const ctx=field.getContext('2d')!
 const toggle=root.querySelector<HTMLButtonElement>('.playback')!
 let seed=2029
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 const stems=Array.from({length:2600},()=>({
  velocity:0,angle:0,x:random(),z:random(),height:.045+random()*.089,bend:.19+random()*.49,
  phase:random()*6.28,gold:random(),head:random()<.23
 })).sort((a,b)=>a.z-b.z)
 const flies=Array.from({length:62},()=>[random(),random(),random()*6.28,random()])
 let frame=0,paused=false,visible=true,last=0,time=0
 function render(now:number){
  frame=0
  if(!visible||paused||motion.matches||document.hidden)return
  frame=requestAnimationFrame(render)
  if(now-last<32)return
  const dt=Math.min(50,now-last)*.001;last=now;time+=dt
  const pan=.009*Math.sin(time*.126)+.002*Math.sin(time*.29)
  const push=.059-.027*Math.cos(time*.153)
  camera?.draw(time,pan,push)
  const w=field.clientWidth,h=field.clientHeight,d=Math.min(2,devicePixelRatio)
  if(field.width!==Math.round(w*d)||field.height!==Math.round(h*d)){
   field.width=Math.round(w*d);field.height=Math.round(h*d)
  }
  ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
  const {sin,cos}=Math,depth=h/.46
  const count=Math.min(stems.length,Math.floor(w*1.55))
  for(let n=0;n<count;n++){
   const s=stems[Math.floor(n*stems.length/count)]
   const z=.48+.78*s.z
   const zoom=1/(1-push*z)
   const x=(s.x*(w+depth*.1)-w*.5+pan*w*z)*zoom+w*.5,y=(h*(.63+s.z*.52)+depth*.04)*zoom-depth*.04
   const len=zoom*depth*s.height*(.75+s.z*.56)
   const u=.61+(x/w-.61)*Math.min(1,w/depth*9/16)
   const q=12*u+1.45*time+s.z*.85
   const load=.54*sin(q)+.29*sin(1.72*q+.76*time)+.17*sin(3.7*q-.8*time)
   const stiffness=46+39*s.gold
   s.velocity+=dt*(stiffness*(.225*load+.038*sin(s.phase+time*4)-s.angle)-8*s.velocity)
   s.angle+=dt*s.velocity
   const bend=len*(s.bend+s.angle)
   const tip=x-bend,top=y-len+.44*bend*bend/len
   ctx.lineWidth=.45+s.z*.75
   ctx.strokeStyle=s.gold>.62?'rgba(255,206,122,.65)':s.gold>.33?'rgba(178,112,39,.53)':'rgba(68,44,18,.68)'
   ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x-bend*.26,y-len*.83,tip,top);ctx.stroke()
   if(s.head){
    ctx.strokeStyle=s.gold>.35?'rgba(255,220,153,.65)':'rgba(202,145,79,.56)'
    ctx.lineWidth=.55+s.z*.55;ctx.beginPath()
    for(let j=0;j<8;j++){
     const u=j/8,b=tip-len*.23*u,c=top-len*.075*u*(2-u)
     ctx.moveTo(b,c);ctx.lineTo(b-len*.065,c-len*(j%2?.038:-.015)*(1-u*.6))
    }
    ctx.stroke()
   }
  }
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
 function playback(){
  cancelAnimationFrame(frame)
  toggle.hidden=motion.matches
  toggle.textContent=paused?'Play scene':'Pause scene'
  render(performance.now())
 }
 function pause(){paused=!paused;playback()}
 const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;playback()})
 observer.observe(root)
 toggle.addEventListener('click',pause)
 motion.addEventListener('change',playback)
 document.addEventListener('visibilitychange',playback)
 playback()
 return ()=>{
  observer.disconnect();cancelAnimationFrame(frame);camera?.destroy()
  toggle.removeEventListener('click',pause)
  motion.removeEventListener('change',playback)
  document.removeEventListener('visibilitychange',playback)
  window.removeEventListener('resize',measure)
  window.removeEventListener('scroll',scroll)
 }
}


