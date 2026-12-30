export function illuminate(root:HTMLElement){
 const canvas=root.querySelector<HTMLCanvasElement>('.lighting')!
 const film=root.querySelector('video')!
 const still=root.querySelector<HTMLImageElement>('img.terrain')!
 const ctx=canvas.getContext('2d')!
 const sample=document.createElement('canvas')
 const src=sample.getContext('2d',{willReadFrequently:true})!
 const button=root.querySelector<HTMLButtonElement>('.celestial')!
 const clamp=(v:number)=>Math.max(0,Math.min(1,v))
 let frame=0,last=-100,prev='',visible=true
 const observer=new IntersectionObserver(([e])=>{visible=e.isIntersecting})
 observer.observe(root)
 function paint(now:number){
  frame=requestAnimationFrame(paint)
  if(!visible||now-last<31)return
  const live=film.readyState>=2&&getComputedStyle(film).display!=='none'
  if(!live&&!still.naturalWidth)return
  const light=+getComputedStyle(root).getPropertyValue('--night')
  const w=root.clientWidth,h=root.clientHeight
  const state=[light,w,h,live?film.currentTime:-1].join('/')
  if(state===prev)return
  last=now;prev=state
  const width=live?film.videoWidth:still.naturalWidth,height=live?film.videoHeight:still.naturalHeight
  const scale=Math.max(w/width,h/height)
  const ox=(w-width*scale)*.61,oy=(h-height*scale)*(innerWidth/innerHeight>=2?.7:.55)
  const sw=Math.min(560,w),sh=Math.round(h*sw/w)
  if(sample.width!==sw||sample.height!==sh){sample.width=sw;sample.height=sh}
  src.drawImage(live?film:still,ox*sw/w,oy*sh/h,width*scale*sw/w,height*scale*sh/h)
  const data=src.getImageData(0,0,sw,sh)
  const rgb=data.data
  const dpr=Math.min(devicePixelRatio,1.5)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
  const sunX=w*(.19+.31*Math.min(.52,light)),moonX=w*(.82-.16*Math.min(.52,1-light))
  const original=rgb.slice()
  const horizon=(x:number)=>{
   const col=Math.floor(x*sw/w)
   for(let y=Math.floor(sh*.39);y<sh*.79;y++)if(original[(y*sw+col)*4+1]<193)return y*h/sh
   return h*.64
  }
  const radius=Math.min(22,Math.max(12,h*.018))
  const coords=[sunX,moonX].map((x,i)=>{
   const t=clamp((i?1-light:light)/.53)
   
   const edge=horizon(x)
   return {x,y:.45*h+(edge+radius*1.2-.45*h)*t**2.25,edge}
  })
  const active=coords[light<.5?0:1]
  button.style.left=active.x+'px';button.style.top=Math.min(active.y,active.edge)+'px'
  // Use the source luminance gradient to shade opposing dune faces.
  const direction=1-light*2
  let minX=sw,maxX=0,minY=sh,maxY=0,count=0
  for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){
   const k=(y*sw+x)*4,g=rgb[k+1]
   if(y>sh*.45&&rgb[k]-g>49&&rgb[k]>110){
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);count++
   }
   const slope=((rgb[k-17]||g)-(rgb[k+15]||g))/105
   const tone=direction*(slope*.75+.42*(.5-x/sw))
   const bright=tone>0
   const strength=clamp((196-g)/70)*clamp((y/sh-.43)*9)
   rgb[k]=bright?225-light*124:3;rgb[k+1]=bright?185-light*41:7;rgb[k+2]=bright?135+light*64:19
   rgb[k+3]=255*strength*Math.min(bright?.19:.42,Math.abs(tone)*(bright?.38:1.35))
  }
  src.putImageData(data,0,0);ctx.drawImage(sample,0,0,w,h)
  // Project a tapered, soft silhouette from the walker's ground contact point.
  if(count>15&&maxY-minY>6){
   const footX=(minX+(maxX-minX)*.64)*w/sw,body=(maxY-minY)*h/sh*1.72
   const footY=maxY*h/sh+body*.36
   const length=body*(.7+1.3*(1-Math.abs(direction)))
   const sign=light<.5?1:-1
   ctx.save();ctx.translate(footX,footY)
   ctx.transform(1,-.19,sign*.83,.32,0,0)
   ctx.scale(body/100,length/100)
   ctx.fillStyle='rgba(3,5,9,'+(.54*clamp(Math.abs(direction)*6)*(1-light*.55))+')'
   ctx.filter='blur('+Math.max(1,body*.018)+'px)'
   ctx.beginPath()
   ctx.moveTo(-5,0);ctx.lineTo(-12,40);ctx.lineTo(-27,45);ctx.lineTo(-13,79)
   ctx.lineTo(-6,86);ctx.arc(0,91,8,Math.PI,0,true);ctx.lineTo(14,80)
   ctx.lineTo(18,45);ctx.lineTo(9,42);ctx.lineTo(5,0);ctx.lineTo(0,31);ctx.fill();ctx.restore()
  }
  coords.forEach(({x,y,edge},i)=>{
   if(y-radius>=edge)return
   ctx.save();ctx.globalAlpha=clamp((edge+radius-y)/radius);ctx.beginPath();ctx.moveTo(x-radius*5,0)
   for(let col=x-radius*5;col<=x+radius*5;col+=1)ctx.lineTo(col,horizon(col))
   ctx.lineTo(x+radius*5,0);ctx.closePath();ctx.clip()
   const glow=ctx.createRadialGradient(x,y,0,x,y,5*radius)
   glow.addColorStop(0,i?'#b3d4ffaa':'#ffde95d9');glow.addColorStop(1,i?'#94bbff00':'#ffaf5200')
   ctx.fillStyle=glow;ctx.fillRect(x-5*radius,y-5*radius,10*radius,10*radius)
   const fill=ctx.createRadialGradient(x-radius*.3,y-radius*.4,0,x,y,radius)
   fill.addColorStop(0,'#fff');fill.addColorStop(1,i?'#b3cce7':'#ffe3a2')
   ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fill();ctx.restore()
  })
  root.classList.add('lit')
 }
 frame=requestAnimationFrame(paint)
 return ()=>{cancelAnimationFrame(frame);observer.disconnect()}
}


