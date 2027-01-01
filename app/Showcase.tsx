'use client'
import {useState} from 'react'
export default function Showcase(){
 const [split,set]=useState(50)
 return <div className="showcase" style={{'--split':split+'%'} as React.CSSProperties}>
  <div className="split">
   <div className="deal"><img loading="lazy" src="/deal.webp" alt="TruNego’s negotiation agents"/></div>
   <div className="shop"><img loading="lazy" src="/shop.webp" alt="Basketly mobile storefront"/></div>
   <span aria-hidden="true" className="handle">↔</span>
   <input type="range" min="12" max="88" value={split} onChange={e=>set(+e.target.value)} aria-label="Drag to expand TruNego or Basketly" aria-valuetext={'TruNego '+split+'%, Basketly '+(100-split)+'%'} onDoubleClick={()=>set(50)}/>
  </div>
  <div className="controls">
   <button onClick={()=>set(88)}>← TruNego</button>
   <button onClick={()=>set(50)}>Split view</button>
   <button onClick={()=>set(12)}>Basketly →</button>
  </div>
 </div>
}
