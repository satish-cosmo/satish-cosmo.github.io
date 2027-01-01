import Masthead from './Masthead'
import Showcase from './Showcase'
import './edition.css'
const credentials=[
 ['Python Developer Certification','freeCodeCamp','Oct 2026','https://www.freecodecamp.org/certification/satishcosmo/python-v9'],
 ['Claude Code in Action','Anthropic Education','Aug 2026','https://verify.skilljar.com/c/d4jisr67wszh'],
 ['Claude 101','Anthropic Education','Aug 2026','https://verify.skilljar.com/c/79f4pvzpp9v6'],
 ['Quantum Fundamentals','Amaravati Quantum Valley, Qubitech & WISER','2025–26','https://lms-cdn.qubitech.io/media/certificates/1/9eac82a8/fad0b63a_3dfbbe85.jpg']
]
const linked='https://www.linkedin.com/in/satish-kalivarapu-92925a36a/'
const pieces=[
 ['TruNego','AI negotiation','deal','https://trunego.onrender.com/'],
 ['Basketly','Grocery website','shop','https://basketly-mobile.vercel.app/'],
 ['You Are the Cosmos','Book','gargantua','https://amzn.in/d/00uj0SPd']
]
export default function Portfolio(){
 return <main id="top">
  <header><Masthead/>
   <a className="mark" aria-label="Satish Kalivarapu home" href="#top"><span>SK</span><img src="/icon.svg" width="21" height="21" alt=""/></a>
   <nav><a href="#about">About</a><a href="#work">Work</a><a href="#book">Book</a></nav>
   <a className="contact" href="#contact">Get in touch ↘</a>
  </header>
  <section className="cover">
   <div className="intro">
    <h1>Satish<br/><i>Kalivarapu</i></h1>
    <p>I study AI and machine learning, build websites and write about the universe.</p>
    <a className="action" href="#work">Skip to work <span>↓</span></a>
   </div>
   <img className="poster" src="/poster.webp" width="1122" height="1402" fetchPriority="high" alt="An orange-jacketed figure holding a notebook beneath the moon, illustrated in halftone."/>
  </section>
  <div className="strip"><span>SRKR Engineering College</span><span>AI &amp; ML &nbsp; / &nbsp; Class of 2029</span><a href={linked}>LinkedIn ↗</a><a href="https://github.com/satish-cosmo">GitHub ↗</a></div>
  <div className="desk"><div className="volume"><section id="about" aria-label="About Satish">
   <div className="notebook">
    <div className="memo">
     <small>01 / About me</small>
     <h2>“I do<br/><i>everything.”</i></h2>
     <svg className="scribble" viewBox="0 0 384 28" aria-hidden="true"><path d="M3 21 Q153 -3 378 8 Q215 7 51 24 Q204 9 339 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
     <p>That’s my short answer when someone asks what I do.</p>
     <p>I’m Satish, an AI and machine learning student at SRKR Engineering College. I’m curious about how two AI agents reach a deal. I’m just as curious about where consciousness fits in the universe.</p>
     <p>One question led me to build TruNego. The other became my first book.</p>
     <p>Between classes, I make time for fitness and help organise college events.</p>
    </div>
    <div className="notes">
     <small>From my notebook</small>
     <a href="#work"><i>02</i> What I build <span>↗</span></a>
     <a href="#book"><i>03</i> What I wrote <span>↗</span></a>
     <a href="#contact"><i>04</i> Let’s talk <span>↗</span></a>
    <details><summary>My toolkit</summary><p>Python (intermediate), C and Java (beginner). I use GitHub, Claude, ChatGPT and Antigravity.</p></details>
    <details><summary>Certifications (04)</summary>{credentials.map(([name,org,date,url])=><a key={name} href={url}>{name} ↗<small>{org} · {date}</small></a>)}</details>
    </div>
   </div>
  </section>
  <section id="work"><small>02 / Projects</small><h2>Selected <i>work.</i></h2>
   <Showcase projects={pieces.slice(0,2)}/>
  </section>
  <section id="book" className="spread">
   <img loading="lazy" src="/gargantua.webp" alt="Light bending around a black hole"/>
   <div><small>03 / Published May 2, 2025</small><h2>You Are<br/><i>the Cosmos</i></h2>
   <p>Where does consciousness fit into the universe? That question became my first book.</p>
   <a className="action" href={pieces[2][3]}>View on Amazon <span>↗</span></a></div>
  </section>
  <section id="contact"><small>04 / Contact</small><p>Open to internships, hackathons and collaborations.</p>
   <a href={linked}>Let’s <i>talk.</i> ↗</a>
  </section>
  </div><div className="folio"><a href="#about">01 / About</a><a href="#work">02 / Work</a><a href="#book">03 / Book</a><a href="#contact">04 / Contact</a></div></div><footer><a href="#top">Back to top ↑</a><a href="https://github.com/satish-cosmo">GitHub ↗</a><a href={linked}>LinkedIn ↗</a></footer>
 </main>
}




