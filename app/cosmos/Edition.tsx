import localFont from 'next/font/local'
import Motion from './Motion'
import Deck from './Deck'
import './cosmos.css'
const anton=localFont({src:'../../node_modules/@fontsource/anton/files/anton-latin-400-normal.woff2'})
const chapters=['About me','Selected work','My book','Toolkit','Contact']
const ids=['about','work','book','tools','contact']
export default function Edition({page='home'}:{page?:string}){
 const index=ids.indexOf(page)

 return <main id="top" className="cosmos" style={{'--headline':anton.style.fontFamily} as React.CSSProperties}>
  {index<0&&<Motion/>}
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
    <div className="sample sample1"><video muted playsInline loop preload="none" poster="/deal.webp" src="/deal.mp4"/></div>
    <div className="sample sample2"><img src="/cosmos-cover.jpg" loading="lazy" alt=""/></div>
    <div className="sample sample3"><img src="/proof2.webp" loading="lazy" alt=""/></div>
    <div className="sample sample4">Let’s<br/><i>talk.</i></div>
   </div>
   <div className="directory"><small>Portfolio / Contents</small>
    {ids.map((id,i)=><a key={id} href={'/'+id+'.html'}><small>0{i+1}</small>{chapters[i]}<b>↗</b></a>)}
   </div>
  </section></>:<Deck initial={index}/>}
 </main>
}
