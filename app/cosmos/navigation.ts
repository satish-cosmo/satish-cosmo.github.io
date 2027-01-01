/* Run before first paint so cross-document history restores the right preview. */
export const chapterScript = `
(()=>{
 const ids=['about','work','book','tools','contact']
 const root=document.documentElement
 const chapter=url=>ids.indexOf(new URL(url).pathname.slice(1).replace(/\\.html$/,''))
 const home=url=>['/','/index.html','/cosmos.html'].includes(new URL(url).pathname)
 const select=i=>{
  if(i>=0)root.dataset.sample=String(i)
 }
 const current=chapter(location.href)
 let frozen=false
 function remember(i){
  select(i)
  try{sessionStorage.setItem('last-page',String(i))}catch{}
 }
 if(current>=0)remember(current)
 else if(location.hash==='#contents'){
  try{select(Number(sessionStorage.getItem('last-page')))}catch{}
 }
 try{
  const key='swipe-to'
  const value=sessionStorage.getItem(key)
  if(value){
   sessionStorage.removeItem(key)
   if(value===location.pathname){
    root.dataset.swiped=''
    window.addEventListener('pageshow',()=>setTimeout(()=>delete root.dataset.swiped,600),{once:true})
   }
  }
 }catch{}
 function pick(e){
  if(frozen)return
  const a=e.target.closest?.('.directory a')
  if(a)select(chapter(a.href))
 }
 document.addEventListener('pointerover',pick)
 document.addEventListener('focusin',pick)
 document.addEventListener('pointerdown',pick)
 document.addEventListener('click',e=>{
  const a=e.target.closest?.('.directory a')
  if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
  remember(chapter(a.href))
  root.dataset.locked=''
 })
 function transition(event,other,leaving){
  if(!other)return
  const peer=chapter(other)
  const index=home(location.href)
  if(root.hasAttribute('data-swiped')&&(!leaving||document.querySelector('.swipe-commit'))){
   event.viewTransition?.skipTransition()
   return
  }
  if(current>=0&&peer>=0&&current!==peer){
   const vt=event.viewTransition
   if(!vt||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const from=leaving?current:peer
   const to=leaving?peer:current
   // Contact loops back to About via Next. History retraces that path.
   const wrap=Math.abs(to-from)===ids.length-1
   const forward=wrap?to<from:to>from
   root.dataset.turn=forward?'forward':'back'
   const clear=()=>delete root.dataset.turn
   if(leaving)window.addEventListener('pageshow',clear,{once:true})
   vt.finished.then(clear,clear)
   return
  }
  if(index?peer<0:!home(other))return
  const returning=leaving?!index:index
  const target=index?location.href:other
  const plate=document.querySelector('.plate')
  if(new URL(target).hash!=='#contents'){
   // A manually scrolled index has no fragment. Carry its origin across reloads.
   try{
    if(index&&leaving){
     const bounds=plate.getBoundingClientRect()
     const inView=bounds.top<innerHeight*.85&&bounds.bottom>0
     if(inView)sessionStorage.setItem('preview-origin',other)
     else sessionStorage.removeItem('preview-origin')
     if(!inView)return
    }else if(sessionStorage.getItem('preview-origin')!==(index?other:location.href))return
    if(returning&&leaving&&event.activation?.navigationType!=='traverse')return
    if(returning&&!leaving&&window.navigation?.activation?.navigationType!=='traverse')return
   }catch{return}
  }
  const i=index?peer:current
  if(i<0)return
  if(index)select(i)
  const vt=event.viewTransition
  if(!vt||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  frozen=true
  root.dataset.locked=''
  root.dataset.trip=returning?'close':'open'
  root.dataset.chapter=String(i)
  const reset=()=>{
   frozen=false
   delete root.dataset.trip
   delete root.dataset.chapter
   delete root.dataset.locked
  }
  if(leaving)window.addEventListener('pageshow',reset,{once:true})
  vt.finished.then(reset,reset)
 }
 window.addEventListener('pageswap',e=>transition(e,e.activation?.entry?.url,true))
 window.addEventListener('pagereveal',e=>transition(e,window.navigation?.activation?.from?.url,false))
 window.addEventListener('pageshow',()=>{if(!frozen)delete root.dataset.locked})
})()
`



