'use client'


import {useLayoutEffect} from 'react'
import Lenis from 'lenis'
import gsap from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {SplitText} from 'gsap/SplitText'

export default function Motion(){
 useLayoutEffect(()=>{
  const main=document.querySelector<HTMLElement>('.cosmos')!
  const find=(s:string)=>main.querySelector<HTMLElement>(s)!
  const logo=find('.crest'),header=find('.bar')
  const legacy=location.hash.slice(1)
  if(find('#contents')&&['about','work','book','tools','contact'].includes(legacy)){
   location.replace('/'+legacy+'.html')
   return
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const words=Array.from(main.querySelectorAll<HTMLElement>('h1 span')).map(source=>{
   const copy=source.cloneNode(true) as HTMLElement
   copy.setAttribute('aria-hidden','true')
   copy.className='dock'
   copy.style.visibility='hidden'
   logo.append(copy)
   return {source,copy,x:0,y:0,endX:0,endY:0,k:1}
  })
  let travel=1
  function scroll(){
   const raw=Math.min(1,Math.max(0,scrollY/travel))
   const p=reduce.matches?Number(raw===1):1-(1-raw)**2
   if(words.length)logo.querySelector('svg')!.style.opacity=p?'0':'1'
   words.forEach(({source,copy,x,y,endX,endY,k})=>{
    source.style.opacity=p?'0':'1'
    copy.style.visibility=p?'visible':'hidden'
    copy.style.transform='translate3d('+(x+(endX-x)*p)+'px,'+(y+(endY-y)*p)+'px,0) scale('+(1+(k-1)*p)+')'
   })
  }
  function measure(){
   if(!main.isConnected)return
   const box=logo.getBoundingClientRect()
   const small=innerWidth<700
   const size=small?Math.min(14,innerWidth*.04):Math.min(26,header.offsetHeight*.255)
   travel=innerHeight*.63
   words.forEach((word,i)=>{
    const r=word.source.getBoundingClientRect()
    const font=parseFloat(getComputedStyle(word.source).fontSize)
    word.copy.style.fontSize=font+'px'
    word.x=r.left;word.y=r.top+scrollY
    word.endX=box.left
    word.endY=header.offsetHeight/2+(i?0:-size)
    word.k=size/font
   })
   scroll()
  }
  const controls=new AbortController(),opts={signal:controls.signal}
  window.addEventListener('resize',measure,opts)
  window.addEventListener('scroll',scroll,{...opts,passive:true})
  reduce.addEventListener('change',measure,opts)
  measure()
  document.fonts.ready.then(measure)
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   const v=entry.target as HTMLVideoElement
   if(entry.isIntersecting&&!reduce.matches)v.play().catch(()=>{})
   else v.pause()
  }),{threshold:.15})
  main.querySelectorAll('.project video').forEach(v=>observer.observe(v))
  let lenis:Lenis|undefined
  gsap.registerPlugin(ScrollTrigger,SplitText)
  const media=gsap.matchMedia()
  media.add('(prefers-reduced-motion: no-preference)',()=>{
   lenis=new Lenis({autoRaf:true,anchors:false,lerp:.14})
   const split=main.querySelector('.bio')?new SplitText(find('.bio>div p'),{type:'words',aria:'none',tag:'span'}):null
   if(split)gsap.from(split.words,{opacity:.74,stagger:.045,scrollTrigger:{trigger:'.bio',start:'top 88%',end:'center 65%',scrub:true}})
   if(find('.jacket'))gsap.to('.jacket',{yPercent:-6,scrollTrigger:{trigger:'#book',start:'top top',end:'bottom top',scrub:true}})
   const book=find('.jacket')
   const controller=new AbortController()
   main.querySelectorAll<HTMLElement>('.project').forEach(card=>{
    card.addEventListener('pointermove',e=>{
     if(e.pointerType!=='mouse'||e.buttons)return
     const r=card.getBoundingClientRect()
     card.style.setProperty('--yaw',((e.clientX-r.left)/r.width-.5)*6+'deg')
     card.style.setProperty('--pitch',(.5-(e.clientY-r.top)/r.height)*5+'deg')
    },{signal:controller.signal})
    card.addEventListener('pointerleave',()=>{
     card.style.removeProperty('--yaw')
     card.style.removeProperty('--pitch')
    },{signal:controller.signal})
   })
   for(const item of [book,...main.querySelectorAll<HTMLElement>('.magnet')]){
    if(!item)continue
    item.addEventListener('pointermove',e=>{
     if(e.pointerType!=='mouse')return
     const rect=item.getBoundingClientRect()
     const x=(e.clientX-rect.left)/rect.width-.5,y=(e.clientY-rect.top)/rect.height-.5
     if(item===book)item.style.rotate=(-y)+' '+x+' 0 24deg'
     else item.style.translate=x*16+'px '+y*16+'px'
    },{signal:controller.signal})
    item.addEventListener('pointerleave',()=>{item.style.rotate='';item.style.translate=''},{signal:controller.signal})
   }
   return ()=>{controller.abort();lenis?.destroy();lenis=undefined;split?.revert()}
  })
  const sample=find('.sample1')
  if(sample){
   const root=document.documentElement
   const clips=sample.querySelectorAll('video')
   const slides=main.querySelectorAll<HTMLElement>('.certificate-slide')
   let timer=0,visible=false,running='',current=0
   const certificate=(index:number)=>{
    slides.forEach((slide,i)=>{
     slide.classList.toggle('previous',i===current&&index!==current)
     slide.classList.toggle('showing',i===index)
    })
    current=index
   }
   certificate(0)
   const show=(shop:boolean)=>{
    root.dataset.project=shop?'basketly':'work'
    clips.forEach((video,i)=>{
     if(running!=='1'||i!==Number(shop))video.pause()
     else video.play().catch(()=>{})
    })
   }
   const sync=()=>{
    const selected=root.dataset.sample
    const canPlay=visible&&!document.hidden&&!reduce.matches&&!root.hasAttribute('data-locked')
    const mode=canPlay&&(selected==='1'||selected==='3')?selected:''
    if(selected!=='1')delete root.dataset.project
    if(mode===running)return
    running=mode
    window.clearInterval(timer)
    clips.forEach(v=>v.pause())
    if(mode==='3'){
     certificate(0)
     timer=window.setInterval(()=>certificate((current+1)%slides.length),3200)
    }else if(mode==='1'){
     show(root.dataset.project==='basketly')
     timer=window.setInterval(()=>show(root.dataset.project!=='basketly'),3200)
    }
   }
   const watch=new MutationObserver(sync)
   watch.observe(root,{attributes:true,attributeFilter:['data-sample','data-locked']})
   const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()})
   visibility.observe(sample)
   controls.signal.addEventListener('abort',()=>{
    window.clearInterval(timer);watch.disconnect();visibility.disconnect();clips.forEach(v=>v.pause())
   })
   document.addEventListener('visibilitychange',sync,opts)
   reduce.addEventListener('change',sync,opts)
   sync()
  }
  const loader=find('.intro-ring')
  try{
   if(words.length&&!sessionStorage.getItem('cosmos-intro')&&!reduce.matches&&!location.hash){
    sessionStorage.setItem('cosmos-intro','1')
    loader.hidden=false
    gsap.to(loader.querySelector('span'),{innerText:100,snap:{innerText:1},duration:.75,onComplete:()=>{loader.hidden=true}})
   }
  }catch{loader.hidden=true}
  return ()=>{controls.abort();logo.querySelector('svg')!.style.opacity='';media.revert();observer.disconnect();words.forEach(w=>{w.copy.remove();w.source.style.opacity=''})}
 },[])
 return <div className="intro-ring" hidden aria-hidden="true"><span>0</span></div>
}









