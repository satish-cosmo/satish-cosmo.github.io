'use client'
import {useLayoutEffect} from 'react'

export default function Masthead(){
 useLayoutEffect(()=>{
  const name=document.querySelector('.intro h1') as HTMLElement
  const home=document.querySelector<HTMLElement>('.mark')!
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const clone=name.cloneNode(true) as HTMLElement
  clone.setAttribute('aria-hidden','true')
  clone.classList.add('flying')
  home.append(clone)
  let left=0,top=0,endX=0,endY=0,ratio=1,distance=1
  function update(){
   const progress=Math.max(0,Math.min(1,window.scrollY/distance))
   const p=motion.matches?Number(progress===1):progress*(2-progress)
   const active=motion.matches?p===1:progress>0
   home.classList.toggle('docked',active)
   name.style.opacity=active?'0':''
   clone.style.transform='translate3d('+(left+(endX-left)*p)+'px,'+(top+(endY-top)*p)+'px,0) scale('+(1+(ratio-1)*p)+')'
  }
  function measure(){
   if(!clone.isConnected)return
   const a=name.getBoundingClientRect(),b=home.getBoundingClientRect()
   left=a.left;top=a.top+window.scrollY
   clone.style.width=a.width+'px'
   const last=name.querySelector('i')!.getBoundingClientRect()
   const width=Math.max(last.width,a.width*.91)
   ratio=Math.min((b.height+6)/a.height,(Math.min(innerWidth*.27,document.querySelector('nav')!.getBoundingClientRect().left-b.left-12))/width)
   endX=b.left;endY=b.top+(b.height-a.height*ratio)/2
   distance=Math.min(window.innerHeight*.47,top+a.height*.75)
   update()
  }
  measure()
  function navigate(event:MouseEvent){
   if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
   if(!link)return
   const target=document.getElementById(link.hash.slice(1))
   if(!target)return
   event.preventDefault()
   const reveal=()=>{
    if(location.hash!==link.hash)history.pushState(null,'',link.hash)
    target.scrollIntoView({behavior:'instant'})
    target.tabIndex=-1
    target.focus({preventScroll:true})
    update()
   }
   if(motion.matches||!document.startViewTransition)reveal()
   else document.startViewTransition(reveal)
  }
  document.addEventListener('click',navigate)
  document.fonts.ready.then(measure)
  window.addEventListener('resize',measure)
  window.addEventListener('scroll',update,{passive:true})
  motion.addEventListener('change',update)
  return ()=>{document.removeEventListener('click',navigate);clone.remove();name.style.opacity='';home.classList.remove('docked');window.removeEventListener('resize',measure);window.removeEventListener('scroll',update);motion.removeEventListener('change',update)}
 },[])
 return null
}


