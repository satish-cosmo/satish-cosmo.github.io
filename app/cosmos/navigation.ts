/* Run before first paint so cross-document history restores the right preview. */
export const chapterScript = `
(()=>{
 const ids=['about','work','book','tools','contact']
 const root=document.documentElement
 const chapter=url=>ids.indexOf(new URL(url).pathname.slice(1).replace(/\\.html$/,''))
 const select=i=>{
  if(i>=0)root.dataset.sample=String(i)
 }
 const current=location.pathname==='/basketly.html'?1:chapter(location.href)
 function remember(i){
  select(i)
  try{sessionStorage.setItem('last-page',String(i))}catch{}
 }
 if(current>=0)remember(current)
 else if(location.hash==='#contents'){
  try{select(Number(sessionStorage.getItem('last-page')))}catch{}
 }
 function pick(e){
  if(root.hasAttribute('data-locked'))return
  const a=e.target.closest?.('.directory a')
  if(a)select(chapter(a.href))
 }
 document.addEventListener('pointerover',pick)
 document.addEventListener('focusin',pick)
 document.addEventListener('pointerdown',pick)
})()
`
