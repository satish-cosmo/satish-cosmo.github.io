import localFont from 'next/font/local'
import Motion from './Motion'
import {credentials,linked,pieces} from './content'
import './cosmos.css'
const anton=localFont({src:'../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'})
const descriptions=[
 'What happens when two AI agents have to agree on a deal? I built TruNego to explore how they negotiate and make decisions.',
 'How do you make a grocery run fit on a phone? I built Basketly so shoppers in Bhimavaram can browse categories, search for groceries and put together a basket.'
]
const chapters=['About me','Selected work','My book','Toolkit','Contact']
const ids=['about','work','book','tools','contact']
export default function Edition({page='home'}:{page?:string}){
 const index=ids.indexOf(page)
 const next=(index+1)%ids.length
 return <main id="top" className="cosmos" style={{'--headline':anton.style.fontFamily} as React.CSSProperties}>
  <Motion/>
  <header className="bar"><a className="crest" href="/" aria-label="Satish Kalivarapu home">
   <svg viewBox="0 0 86 46" aria-hidden="true" fill="currentColor"><path d="M46 3H21C5 3 0 26 17 26H29C33 26 32 33 27 33H5L1 43H27C45 43 49 19 32 19H20C16 19 17 13 22 13H42Z"/><path fill="#ff5a1f" d="M49 3H60L56 19 73 3H86L64 24 78 43H64L54 28 50 43H39Z"/></svg>
  </a>
   <nav><a className="index-link" href="/#contents">Index</a><a href="/about.html">About</a><a href="/work.html">Work</a><a href="/book.html">Book</a></nav>
   <a className="talk" href="/contact.html">Get in touch ↗</a>
  </header>
  {index<0?<><div id="cover" className="universe">
   <h1 aria-label="Satish Kalivarapu"><span>SATISH</span><span>KALIVARAPU</span></h1>
   <div className="caption">AI &amp; ML student<br/><i>and author.</i></div>
   <div className="cosmic">You Are<br/><i>the Cosmos</i></div>
  </div>
  <div className="rail"><span>SRKR Engineering College</span><a href="/work.html">Skip to work ↗</a><span>Class of 2029</span></div>
  
  <section id="contents" aria-label="Portfolio index">
   <div className="plate" aria-hidden="true">
    <div className="sample sample0">I DO<br/><i>everything.</i></div>
    <div className="sample sample1"><img src="/deal.webp" loading="lazy" alt=""/></div>
    <div className="sample sample2"><img src="/cosmos-cover.jpg" loading="lazy" alt=""/></div>
    <div className="sample sample3"><img src="/proof2.webp" loading="lazy" alt=""/></div>
    <div className="sample sample4">Let’s<br/><i>talk.</i></div>
   </div>
   <div className="directory"><small>Portfolio / Contents</small>
    {ids.map((id,i)=><a key={id} href={'/'+id+'.html'}><small>0{i+1}</small>{chapters[i]}<b>↗</b></a>)}
   </div>
  </section></>:<>
   <h1 className="sr-title">{chapters[index]} — Satish Kalivarapu</h1>
{page==="about"&&<section id="about">
   <small>01 / About me</small>
   <h2>I DO<br/><i>everything.</i></h2>
   <div className="bio"><p>That’s my short answer when someone asks what I do.</p>
   <div><p>I’m Satish, an AI and machine learning student at SRKR Engineering College. I’m curious about how two AI agents reach a deal. I’m just as curious about where consciousness fits in the universe.</p>
   <p>One question led me to build <a href="/work.html">TruNego</a>. The other became <a href="/book.html">my first book</a>.</p>
   <p>Between classes, I make time for fitness and help organise college events.</p></div></div>
  </section>}
{page==="work"&&<section id="work" aria-label="Selected work"><div className="window"><div className="track">
   {pieces.slice(0,2).map(([name,type,key,url],i)=><a className={'project '+key} href={url} key={key}>
    <div><small>02 / Selected work &nbsp; {i+1} of 2</small><h2>{name}</h2><small>{type}</small><p>{descriptions[i]}</p><small className="stack">{i===0?'Python · FastAPI · LangGraph':'Next.js · TypeScript · Supabase'}</small><strong>Visit {name} ↗</strong></div>
    <video muted playsInline loop preload="none" poster={'/'+key+'.webp'} src={'/'+key+'.mp4'} aria-label={name+' website preview'}/>
   </a>)}
  </div></div></section>}
{page==="book"&&<section id="book">
   <a className="jacket" href={pieces[2][3]}><img src="/cosmos-cover.jpg" alt="You Are the Cosmos — A Journey Through Space, by Satish"/></a>
   <div><small>03 / Published May 2, 2025</small><h2>Where does consciousness fit into the <i>universe?</i></h2><p>That question became my first book, <em>You Are the Cosmos</em>.</p><a href={pieces[2][3]} className="magnet">View on Amazon ↗</a></div>
  </section>}
{page==="tools"&&<section id="tools"><small>04 / Toolkit &amp; certifications</small>
   <div className="ticker" aria-hidden="true">{[0,1].map(i=><span key={i}>Python ✳ C ✳ Java ✳ GitHub ✳ Claude ✳ ChatGPT ✳ Antigravity ✳&nbsp;</span>)}</div>
   <p>Python (intermediate), C and Java (beginner). I use GitHub, Claude, ChatGPT and Antigravity.</p>
   {credentials.map(([name,org,date,url],i)=><a className="credential" href={url} key={name}><span>{name}</span><small>{org} · {date}</small>↗<img loading="lazy" className="proof" src={`/proof${i}.webp`} alt=""/></a>)}
  </section>}
{page==="contact"&&<footer id="contact"><small>05 / Contact</small><p>Open to internships, hackathons and collaborations.</p>
   <a className="closing" href={linked}>Let’s <i>talk.</i> ↗</a>
   <div><a href="#top">Back to top ↑</a><a href="https://github.com/satish-cosmo">GitHub ↗</a><a className="magnet" href={linked}>LinkedIn ↗</a></div>
  </footer>}
<div className="turn"><a href="/#contents">← Contents</a><a href={'/'+ids[next]+'.html'}>Next / {chapters[next]} ↗</a></div>
  </>}
 </main>
}
