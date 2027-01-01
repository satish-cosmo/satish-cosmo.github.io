'use client'
import {useEffect,useRef,useState} from 'react'
import './edition.css'
import {illuminate} from './lighting'
import {animateRidge} from './ridge'
const credentials=[
 ['Python Developer Certification','freeCodeCamp','Oct 2026','https://www.freecodecamp.org/certification/satishcosmo/python-v9'],
 ['Claude Code in Action','Anthropic Education','Aug 2026','https://verify.skilljar.com/c/d4jisr67wszh'],
 ['Claude 101','Anthropic Education','Aug 2026','https://verify.skilljar.com/c/79f4pvzpp9v6'],
 ['Quantum Fundamentals','Amaravati Quantum Valley, Qubitech & WISER','2025–26','https://lms-cdn.qubitech.io/media/certificates/1/9eac82a8/fad0b63a_3dfbbe85.jpg']
]
const linked='https://www.linkedin.com/in/satish-kalivarapu-92925a36a/'
const pieces=[
 ['TruNego','AI negotiation','trunego','https://trunego.onrender.com/'],
 ['Basketly','Grocery website','basket1280','https://basketly-mobile.vercel.app/'],
 ['You Are the Cosmos','Book','gargantua','https://amzn.in/d/00uj0SPd']
]
export default function Portfolio(){
 const profile=useRef<HTMLDialogElement>(null)
 const [light,setLight]=useState(0)
 const [dragging,drag]=useState(false)
 const start=useRef({x:0,value:0}),moved=useRef(false)
 const night=light>=.52
 const [page,turn]=useState(0)
 const [list,compact]=useState(false)

 useEffect(()=>{
  if(location.pathname.startsWith('/work'))document.getElementById('work')?.scrollIntoView({behavior:'instant'})
  if(location.hash==='#about')profile.current?.showModal()
  const root=document.getElementById('top')!
  const stop=animateRidge(root),lights=illuminate(root)
  return ()=>{stop();lights()}
 },[])
 return <main className="edition">
  <section id="top" className={(night?'ridge dusk':'ridge')+(dragging?' adjusting':'')} style={{'--night':light} as React.CSSProperties}>
   <img className="terrain" src="/meadow-3840.webp" srcSet="/meadow-1920.webp 1920w, /meadow-3840.webp 3840w" sizes="max(100vw, 178vh)" fetchPriority="high" alt=""/>
   <video className="terrain footage" muted loop playsInline preload="none" aria-hidden="true"/><canvas className="meadow" aria-hidden="true"/><div className="sunlight"/><div className="sky"/><div className="afterglow"/><canvas className="lighting" aria-hidden="true"/>
   <header><img src="/icon.svg" width="32" height="32" alt=""/><a className="dock" href="#top" aria-label="Back to top"><b>Satish</b> <i>Kalivarapu</i></a>
    <button onClick={()=>profile.current?.showModal()}>About me</button><a href="#work">Work ↓</a><a href="#contact">Contact ↓</a>
   </header>
   <h1><b>Satish</b> <i>Kalivarapu</i></h1>
   <button className="celestial" aria-label={night?'Switch to daylight':'Switch to moonlight'}
    aria-describedby="sky-help" title="Drag to set the light · Tap to switch"
    onPointerDown={e=>{
     if(!e.isPrimary||e.button!==0)return
     const button=e.currentTarget,sky=button.parentElement!
     const value=parseFloat(getComputedStyle(sky).getPropertyValue('--night'))
     start.current={x:e.clientX,value}
     moved.current=false
     button.setPointerCapture(e.pointerId)
    }}
    onPointerMove={e=>{
     const button=e.currentTarget
     if(!button.hasPointerCapture(e.pointerId))return
     const distance=e.clientX-start.current.x
     if(!moved.current&&Math.abs(distance)<3)return
     moved.current=true
     drag(true)
     setLight(Math.min(1,Math.max(0,start.current.value+distance/(button.parentElement!.clientWidth*.62))))
    }}
    onLostPointerCapture={()=>drag(false)}
    onClick={e=>{
     if(e.detail===0||!moved.current)setLight(night?0:1)
     moved.current=false
    }}
    onKeyDown={e=>{
     if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
      e.preventDefault()
      setLight(v=>e.key==='Home'?0:e.key==='End'?1:Math.max(0,Math.min(1,v+(e.key==='ArrowLeft'?-.05:.05))))
     }
    }}>
    <span aria-hidden="true"/>
   </button>
   <span hidden id="sky-help">Drag horizontally or use left and right arrows to set the light. Press Enter to switch between day and night.</span>
   <div className="lower"><p>AI &amp; ML student, web developer<br/>and author of <em>You Are the Cosmos.</em></p><button className="playback">Pause scene</button><a href="#work">Skip to work ↓</a></div>
  </section>
  <section id="work">
   <div className="indexHead"><h2>Selected <i>work</i></h2><button aria-pressed={list} onClick={()=>compact(!list)}>{list?'Gallery view':'List view'}</button></div>
   <div className={list?'collection rows':'collection'}>{pieces.map(([name,type,img,url],i)=><a key={name} href={url}>
    <div><img loading="lazy" alt="" src={'/'+img+'.webp'}/></div>
    <small>0{i+1} &nbsp; / &nbsp; {type}</small><strong>{name} ↗</strong>
   </a>)}</div>
  </section>
  <section className="beyond">
   <div><small>Beyond code</small><h2>Life off <i>screen.</i></h2></div>
   <div><p>Where does consciousness fit into the universe? That question became my book, <em>You Are the Cosmos</em>. Away from my desk, I make time for fitness.</p>
   <button onClick={()=>{turn(0);profile.current?.showModal()}}>Read my story ↗</button></div>
  </section>
  <section id="contact"><small>Internships, hackathons &amp; collaborations</small>
   <a href={linked}>Let’s <i>talk.</i> <span>↗</span></a>
  </section>
  <footer><a href="#top">Back to top ↑</a><a href="https://github.com/satish-cosmo">GitHub ↗</a><a href={linked}>LinkedIn ↗</a></footer><dialog ref={profile} data-lenis-prevent="" className="profile" aria-label="About Satish">
   <button className="dismiss" onClick={()=>profile.current?.close()}>Close ×</button>
   <aside>
    <span>Satish Kalivarapu &nbsp; / &nbsp; Personal notes</span>
    <h2>About<br/><i>me.</i></h2>
    <div className="chapters">{['Story','Toolkit','Credentials'].map((label,i)=><button key={label} aria-pressed={i===page} onClick={()=>turn(i)}>0{i+1} &nbsp;{label}</button>)}</div>
   </aside>
   <article key={page}>
    <small>0{page+1} &nbsp; / &nbsp; 03</small>
    {page===0?<><h3>Hi, I’m <i>Satish.</i></h3>
    <p>I study artificial intelligence and machine learning at SRKR Engineering College, class of 2029.</p>
    <p>On May 2, 2025, I published <em>You Are the Cosmos</em>, a book about cosmology and consciousness. These days I’m learning about agentic AI, designing websites and making time for fitness.</p>
    <p>I’ve also helped organise activities at college.</p></>:page===1?<><h3>My <i>toolkit.</i></h3>
    <h4>Programming</h4><p>Python at an intermediate level, with beginner experience in C and Java.</p>
    <h4>Everyday tools</h4><p>GitHub, Claude, ChatGPT and Antigravity.</p>
    <h4>Currently exploring</h4><p>Frontend development, UI design and agentic AI.</p></>:<><h3>Credentials</h3>
    {credentials.map(([name,org,date,url])=><a key={name} href={url}>{name} ↗<small>{org} · {date}</small></a>)}</>}
    <div className="signoff"><a href={linked}>LinkedIn ↗</a><a href="https://github.com/satish-cosmo">GitHub ↗</a><button onClick={()=>turn((page+1)%3)}>{page===2?'First page':'Next page'} →</button></div>
   </article>
  </dialog></main>}








