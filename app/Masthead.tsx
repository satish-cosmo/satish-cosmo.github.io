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
  const volume=document.querySelector<HTMLElement>('.volume')!
  const pages=Array.from(volume.querySelectorAll('section'))
  const desk=volume.parentElement!
  let activePage=pages[0]
  let clear=()=>{}
  function select(page:HTMLElement,animate:boolean){
   clear()
   const old=activePage
   activePage=page
   pages.forEach(item=>item.hidden=item!==page)
   desk.querySelectorAll('a').forEach(item=>{
    if(item.hash==='#'+page.id)item.setAttribute('aria-current','page')
    else item.removeAttribute('aria-current')
   })
   if(!animate||motion.matches||old===page)return
   const forward=pages.indexOf(page)>pages.indexOf(old)
   const mobile=innerWidth<=800
   const sign=forward?-1:1
   const layers:HTMLElement[]=[]
   function copy(source:HTMLElement,right:boolean){
    const sheet=source.cloneNode(true) as HTMLElement
    sheet.hidden=false
    sheet.inert=true
    sheet.classList.add('leaf')
    sheet.style.clipPath=mobile?'none':right?'inset(0 0 0 50%)':'inset(0 50% 0 0)'
    volume.append(sheet)
    layers.push(sheet)
    return sheet
   }
   clear=()=>{layers.forEach(layer=>layer.remove());clear=()=>{}}
   const finish=clear
   const flat='perspective(190vw) rotateY(0deg)'
   const edge=(angle:number)=>'perspective(190vw) rotateY('+angle+'deg)'
   if(mobile){
    if(!forward)copy(old,true)
    const sheet=copy(forward?old:page,true)
    sheet.style.transformOrigin='left center'
    const frames=[{transform:flat,filter:'brightness(1)'},{transform:edge(-94),filter:'brightness(.64)'}]
    sheet.animate(forward?frames:frames.reverse(),{duration:480,easing:'ease-in-out',fill:'both'}).onfinish=finish
   }else{
    copy(old,!forward)
    copy(old,forward).animate([{transform:flat,filter:'brightness(1)'},{transform:edge(sign*90),filter:'brightness(.68)'}],{duration:330,easing:'ease-in',fill:'both'})
    copy(page,!forward).animate([{transform:edge(-sign*90),filter:'brightness(.75)'},{transform:flat,filter:'brightness(1)'}],{delay:330,duration:380,easing:'ease-out',fill:'both'}).onfinish=finish
   }
  }
  function restore(){
   const destination=pages.find(item=>'#'+item.id===location.hash)
   select(destination||pages[0],false)
   if(destination)desk.scrollIntoView({behavior:'instant'})
   update()
  }
  restore()
  window.addEventListener('hashchange',restore)
  function navigate(event:MouseEvent){
   if(event.defaultPrevented||event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
   const link=(event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
   if(!link)return
   const target=document.getElementById(link.hash.slice(1))
   if(!target)return
   event.preventDefault()
   if(location.hash!==link.hash)history.pushState(null,'',link.hash)
   if(target.id==='top'){
    select(pages[0],false)
    window.scrollTo({top:0,behavior:'instant'})
   }else{
    select(target,true)
    desk.scrollIntoView({behavior:'instant'})
   }
   target.tabIndex=-1
   target.focus({preventScroll:true})
   update()
  }
  document.addEventListener('click',navigate)
  document.fonts.ready.then(measure)
  window.addEventListener('resize',measure)
  window.addEventListener('scroll',update,{passive:true})
  motion.addEventListener('change',update)
  return ()=>{clear();window.removeEventListener('hashchange',restore);document.removeEventListener('click',navigate);clone.remove();name.style.opacity='';home.classList.remove('docked');window.removeEventListener('resize',measure);window.removeEventListener('scroll',update);motion.removeEventListener('change',update)}
 },[])
 return null
}




