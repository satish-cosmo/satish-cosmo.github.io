'use client'
import {useLayoutEffect,useState} from 'react'
import {flushSync} from 'react-dom'
import {credentials,linked,pieces,stops as ids,contentsIndex} from './content'
import Motion from './Motion'
import {bindSwipe,reveal} from './swipe'

const descriptions=[
 'What happens when two AI agents have to agree on a deal? I built TruNego to explore how they negotiate and make decisions.',
 'How do you make a grocery run fit on a phone? I built Basketly so shoppers in Bhimavaram can browse categories, search for groceries and put together a basket.'
]
const chapters=['About me','TruNego','Basketly','My book','Toolkit','Contact']


function Chapter({index}:{index:number}){
 const page=ids[index]
 const next=(index+1)%ids.length
 const i=page==='basketly'?1:0
 const [name,type,key,url]=pieces[i]
 return <>
   <h1 tabIndex={-1} className="sr-title">{chapters[index]} — Satish Kalivarapu</h1>
{page==="about"&&<section id="about">
   <small>01 / About me</small>
   <h2>I DO<br/><i>everything.</i></h2>
   <div className="bio"><p>That’s my short answer when someone asks what I do.</p>
   <div><p>I’m Satish, an AI and machine learning student at SRKR Engineering College. I’m curious about how two AI agents reach a deal. I’m just as curious about where consciousness fits in the universe.</p>
   <p>One question led me to build <a href="/work.html">TruNego</a>. The other became <a href="/book.html">my first book</a>.</p>
   <p>Between classes, I make time for fitness and help organise college events.</p></div></div>
  </section>}
{(page==="work"||page==="basketly")&&<section className="work-page" id={page} aria-label="Selected work"><div className="window">
   <a className={'project '+key} href={url} key={key}>
    <div><small>02 / Selected work &nbsp; {i+1} of 2</small><h2>{name}</h2><small>{type}</small><p>{descriptions[i]}</p><small className="stack">{i===0?'Python · FastAPI · LangGraph':'Next.js · TypeScript · Supabase'}</small><strong>Visit {name} ↗</strong></div>
    <video muted playsInline loop preload="none" poster={'/'+key+'.webp'} src={'/'+key+'.mp4'} aria-label={name+' website preview'}/>
   </a>
  </div></section>}
{page==="book"&&<section id="book">
   <a className="jacket" href={pieces[2][3]}><img src="/cosmos-cover.jpg" alt="You Are the Cosmos — A Journey Through Space, by Satish"/></a>
   <div><small>03 / Published May 2, 2025</small><h2>Where does consciousness fit into the <i>universe?</i></h2><p>That question became my first book, <em>You Are the Cosmos</em>.</p><a href={pieces[2][3]} className="magnet">View on Amazon ↗</a></div>
  </section>}
{page==="tools"&&<section id="tools"><small>04 / Toolkit &amp; certifications</small>
   <div className="ticker" aria-hidden="true">{[0,1].map(i=><span key={i}>Python ✳ C ✳ Java ✳ GitHub ✳ Claude ✳ ChatGPT ✳ Antigravity ✳&nbsp;</span>)}</div>
   <p>Python (intermediate), C and Java (beginner). I use GitHub, Claude, ChatGPT and Antigravity.</p>
   {credentials.map(([name,org,date,url],i)=><a className="credential" href={url} key={name}><span>{name}</span><small>{org} · {date}</small>↗<img loading="lazy" className="proof" src={`/proof${i}.webp`} alt=""/></a>)}
  </section>}
{page==="contact"&&<footer role="region" aria-label="Contact" id="contact"><small>05 / Contact</small><p>Open to internships, hackathons and collaborations.</p>
   <a className="closing" href={linked}>Let’s <i>talk.</i> ↗</a>
   <div><a href="#top">Back to top ↑</a></div>
  </footer>}
<div className="turn"><a href="/#contents">← Contents</a><a href={'/'+ids[next]+'.html'}>Next / {chapters[next]} ↗</a></div>
  <div className="reach" role="contentinfo">
   <a className="reach-contact" href={page==='contact'?linked:'/contact.html'}>
    <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m3 6 9 7 9-7"/></svg>
    {page==='contact'?'Message on LinkedIn':'Get in touch'} ↗
   </a>
   <a href={linked} aria-label="LinkedIn" title="LinkedIn"><svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7m4 0v-7m0 3a3 3 0 0 1 6 0v4"/><circle cx="7" cy="6.8" r=".65"/></svg></a>
   <a href="https://github.com/satish-cosmo" aria-label="GitHub" title="GitHub"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 21.6a10 10 0 1 1 6 0v-3.2c0-1.1-.3-1.8-.9-2.2 2.9-.3 5-1.6 5-5a4 4 0 0 0-1.1-3 4.8 4.8 0 0 0-.1-3s-1.2-.3-3.4 1.1a12 12 0 0 0-5 0C7.3 4.9 6.1 5.2 6.1 5.2a5 5 0 0 0-.1 3 4 4 0 0 0-1.1 3c0 3.4 2.1 4.7 5 5-.6.4-.9 1.1-.9 2.2zM9 19c-4 1-3-2-5-2"/></svg></a>
  </div>

 </>
}

export default function Deck({initial,children}:{initial:number,children:React.ReactNode}){
 const [active,setActive]=useState(initial)
 const [preview,setPreview]=useState(-1)
 useLayoutEffect(()=>{
  const main=document.querySelector<HTMLElement>('.cosmos')!
  const controls=new AbortController()

  const root=document.documentElement
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const urlFor=(i:number)=>i<0?'/':'/'+ids[i]+'.html'
  const route=(url:URL)=>ids.findIndex(id=>url.pathname==='/'+id+'.html')
  const show=(index:number)=>{
   flushSync(()=>setPreview(index))
   return main.querySelector<HTMLElement>('.swipe-preview')
  }
  let frame=0
  const change=(index:number,push:boolean,contents=false)=>{
   if(push)history.pushState({chapter:index},'',urlFor(index)+(contents?'#contents':''))
   main.classList.add('changed')
   main.classList.remove('navigating')
   window.scrollTo({top:0,behavior:'instant'})
   flushSync(()=>{setActive(index);setPreview(-1)})
   document.title=index<0?'Satish Kalivarapu — AI & ML student and author':chapters[index]+' — Satish Kalivarapu'
   if(index>=0){
    try{sessionStorage.setItem('last-page',String(contentsIndex(index)))}catch{}
    main.querySelector<HTMLElement>('.sr-title')?.focus({preventScroll:true})
   }else if(contents){
    const contentsEl=main.querySelector<HTMLElement>('#contents')!
    contentsEl.scrollIntoView({behavior:'instant'})
    window.dispatchEvent(new Event('scroll'))
    contentsEl.tabIndex=-1
    contentsEl.focus({preventScroll:true})
   }
  }
  function navigate(index:number,push:boolean,contents:boolean,fromIndex=false){
   if(active===index){
    const target=contents?main.querySelector('#contents'):main
    if(push&&index<0&&location.hash!==(contents?target:''))history.pushState({},'',contents?'/#contents':'/')
    target?.scrollIntoView({behavior:reduced.matches?'instant':'smooth'})
    return
   }
   const swap=()=>change(index,push,contents)
   if(reduced.matches){swap();return}
   if(contents||fromIndex||index<0){
    if(!document.startViewTransition){swap();return}
    const chapter=contentsIndex(active<0?index:active)
    if(contents||fromIndex){
     if(chapter===1)root.dataset.project=ids[active<0?index:active]
     root.dataset.sample=String(chapter)
     root.dataset.chapter=String(chapter)
     root.dataset.locked=''
     root.dataset.trip=contents?'close':'open'
    }
    const transition=document.startViewTransition(swap)
    transition.finished.finally(()=>{
     delete root.dataset.trip;delete root.dataset.chapter;delete root.dataset.locked
    })
    return
   }
   const layer=show(index)
   if(!layer){swap();return}
   main.classList.add('navigating')
   const wrap=active>=0&&Math.abs(index-active)===ids.length-1
   const dir=(index>active)!==wrap?1:-1
   const start=performance.now()
   function advance(now:number){
    if(!layer||controls.signal.aborted)return
    const p=Math.min(1,Math.max(0,(now-start)/520))
    reveal(layer,p*p*(3-2*p),dir)
    if(p<1){frame=requestAnimationFrame(advance);return}
    layer.style.clipPath='';layer.style.transform=''
    swap()
   }
   advance(start)
  }
  if(active>=0)bindSwipe(main,controls.signal,active,show,index=>change(index,true))
  main.addEventListener('click',event=>{
   if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   const link=(event.target as Element).closest<HTMLAnchorElement>('a[href]')
   if(!link||link.target||link.hasAttribute('download'))return
   const url=new URL(link.href)
   if(url.origin!==location.origin)return
   if(link.getAttribute('href')==='#top'){event.preventDefault();window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});return}
   const index=route(url)
   if(index<0&&!['/','/index.html','/cosmos.html'].includes(url.pathname))return
   event.preventDefault()
   if(main.classList.contains('navigating')||main.classList.contains('swiping'))return
   const directory=!!link.closest('.directory')
   const openShop=directory&&index===1&&root.dataset.project==='basketly'&&!reduced.matches
   navigate(openShop?ids.indexOf('basketly'):index,true,url.hash==='#contents',directory)
  },{signal:controls.signal})
  window.addEventListener('popstate',()=>{
   cancelAnimationFrame(frame)
   main.classList.remove('navigating')
   if(main.querySelector('.swipe-preview'))show(-1)
   const index=route(new URL(location.href))
   navigate(index,false,location.hash==='#contents',active<0&&scrollY>innerHeight*.6)
  },{signal:controls.signal})
  return ()=>{cancelAnimationFrame(frame);controls.abort()}
 },[active])
 return <>
  <Motion key={active}/>
  {active<0?children:<span className="swipe-note" aria-hidden="true">↔ <span>Drag</span><b>Swipe</b> {active===1||active===2?'between projects':'between chapters'}</span>}
  {[active,preview].filter(n=>n>=0).map(n=>
   <div key={n} inert={n!==active} className={n===active?'sheet':'sheet swipe-preview'}>
    <Chapter index={n}/>
   </div>)}
 </>
}



