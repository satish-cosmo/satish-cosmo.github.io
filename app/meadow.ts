/** Depth layers and wind loads in the original meadow's UV coordinates. */
export function meadowCamera(root:HTMLElement){
 const canvas=root.querySelector<HTMLCanvasElement>('.wind')!
 const image=root.querySelector<HTMLImageElement>('img.terrain')!
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false})
 if(!gl)return null
 const program=gl.createProgram()!
 function shader(kind:number,code:string){
  const s=gl!.createShader(kind)!
  gl!.shaderSource(s,'#version 300 es\nprecision highp float;\n'+code)
  gl!.compileShader(s)
  if(!gl!.getShaderParameter(s,gl!.COMPILE_STATUS))throw Error(gl!.getShaderInfoLog(s)!)
  gl!.attachShader(program,s);gl!.deleteShader(s)
 }
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 uniform vec2 crop;
 uniform float t;
 uniform float anchor;
 uniform vec2 motion;
 out float gleam;
 float fall(float a,float b,float x){return 1.-smoothstep(a,b,x);}
 void main(){
   int cell=gl_VertexID/6;
   int j=gl_VertexID%6;
   vec2 corner=vec2((j==1||j==4||j==5)?1.:0.,(j==2||j==3||j==5)?1.:0.);
   vec2 grid=vec2(300.,192.);
   vec2 screen=(vec2(cell%300,cell/300)+corner)/grid;
   vec2 pivot=vec2(.61,anchor);
   uv=pivot+(screen-pivot)*crop;
   vec2 p=uv*vec2(1672.,941.);
   float x=p.x,y=p.y;
   float q=uv.x*12.+t*1.45;
   float gust=.54*sin(q)+.29*sin(1.72*q+.76*t)+.17*sin(3.7*q-.8*t);
   float hair=fall(.68,1.2,length((p-vec2(1057.,535.))/vec2(23.,19.)))*fall(530.,551.,y);
   float jacket=fall(.89,1.16,length((p-vec2(1058.,623.))/vec2(52.,73.)));
   float hem=smoothstep(563.,680.,y);
   float sleeve=smoothstep(16.,45.,abs(x-1058.));
   float fabric=sin(t*4.2+.105*x+.064*y)+.52*sin(t*6.3+.165*x-.071*y);
   float tuft=sin(.37*x+8.*t+.06*y);
   float grass=smoothstep(610.,733.,y)*smoothstep(15.,65.,abs(x-1058.))+smoothstep(702.,752.,y)*fall(15.,65.,abs(x-1058.));
   float height=smoothstep(598.,686.,y)*fall(753.,950.,y);
   float wave=.57*sin(q+y*.018-12.)+.32*sin(q*1.72+.76*t+y*.043-29.)+.11*sin(.094*x+.063*y+t*4.);
   float lean=grass*height*(wave*8.+gust*5.);
   float fold=jacket*(.4+hem*1.4+sleeve)*(.7*fabric+gust);
   vec2 move=vec2(-lean-fold-hair*(2.6*gust+tuft),lean*.38+fold*.48+hair*(.8*tuft-1.4*gust));
   move.x*=smoothstep(0.,.062,min(screen.x,1.-screen.x));
   gleam=.025*fold+.022*lean*.25+.035*hair*tuft;
   float nearLayer=smoothstep(.64,1.,uv.y);
   float person=fall(48.,64.,abs(x-1058.))*smoothstep(500.,531.,y)*fall(698.,758.,y);
   float depth=.19+.24*smoothstep(.42,.67,uv.y)+.56*nearLayer+.12*person;
   vec3 world=vec3((screen-.5)/depth,1./depth);
   world.x+=motion.x;
   world.z-=motion.y;
   vec2 pos=world.xy/world.z+.5+move/(crop*vec2(1672.,941.));
   gl_Position=vec4((pos-.5)*vec2(2.,-2.),0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 uniform sampler2D field;
 in vec2 uv;
 in float gleam;
 out vec4 color;
 void main(){color=vec4(texture(field,uv).rgb*(1.+gleam),1.);}`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null
 gl.useProgram(program)
 const texture=gl.createTexture()
 gl.bindTexture(gl.TEXTURE_2D,texture)
 for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 const loc=(key:string)=>gl.getUniformLocation(program,key)
 const time=loc('t'),motion=loc('motion'),crop=loc('crop'),anchor=loc('anchor')
 let url=''
 return {
  draw(t:number,pan:number,push:number){
   if(!image.complete||!image.naturalWidth||gl.isContextLost())return
   if(url!==image.currentSrc){
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    gl.generateMipmap(gl.TEXTURE_2D);url=image.currentSrc
   }
   const w=root.clientWidth,h=root.clientHeight
   const d=Math.min(devicePixelRatio,2,3840/w,2400/h)
   if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);gl.viewport(0,0,canvas.width,canvas.height)
   }
   gl.uniform1f(time,t);gl.uniform2f(motion,pan,push)
   gl.uniform2f(crop,Math.min(1,w/h*9/16),Math.min(1,h/w*16/9))
   gl.uniform1f(anchor,w/h>=2?.7:.55)
   gl.drawArrays(gl.TRIANGLES,0,300*192*6)
   canvas.style.visibility='visible'
  },
  destroy(){gl.deleteTexture(texture);gl.deleteProgram(program)}
 }
}

