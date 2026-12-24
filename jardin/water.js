import * as T from './vendor/three.js'
const V=T.Vector3
export function makeWater({scene,camera,renderer,group,stage,mesh,box,standard,clock,night,dusk,opts,white,black,wood,metal,batch}){
 const foundation=stage(.22,.44),basin=stage(.36,.6),accessories=stage(.62,.85)
 const film=new URLSearchParams(location.search).has('manual')&&innerWidth>=1080
 const target=new T.WebGLRenderTarget(film?1408:768,film?2048:512,{type:T.HalfFloatType})
 const ref=new T.PerspectiveCamera(),proj=new T.Matrix4(),dir=new V()
 const tint={value:new T.Color()},liner={value:new T.Color()},half={value:new T.Vector2()},radius={value:0},tap={value:new V(0,0,-10)}
 const curtain={value:0},lit={value:1},flame={value:0}
 const water=new T.ShaderMaterial({
  uniforms:{clock,night,dusk,reflection:{value:target.texture},tint,liner,halfSize:half,rad:radius,tap,curtain,lit,flame,proj:{value:proj}},
  vertexShader:`varying vec3 world;void main(){vec4 w=modelMatrix*vec4(position,1.);world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 world;
  uniform sampler2D reflection;uniform mat4 proj;uniform vec3 tint,liner,tap;
  uniform vec2 halfSize;uniform float clock,night,dusk,rad,curtain,lit,flame;
  float edge(vec2 p){vec2 b=abs(p)-halfSize+rad;return -(length(max(b,0.))+min(max(b.x,b.y),0.)-rad);}
  vec2 waves(vec2 p,float t){
    vec2 v=p*vec2(4.,8.);
    return vec2(sin(v.y+t+sin(2.4*v.x+t))+.5*cos(v.x*4.+v.y-t*2.)+.5*sin(p.x*39.+p.y*26.+t*3.),
    cos(1.7*v.x+t+cos(v.y-t))+.53*sin(dot(v,vec2(2.7,-2.6))+t)+.38*cos(p.y*44.+p.x*17.-t*3.));
  }
  float caustic(vec2 p,float t){
   vec3 q=vec3(p*2.7,t*.4);
   mat3 m=mat3(-2.,-1.,2.,3.,-2.,1.,1.,2.,2.);
   float a=length(.5-fract(q*m*.56));
   float b=length(.5-fract(q*m*m*.19));
   float c=length(.5-fract(q*m*m*m*.069));
   return pow(min(a,min(b,c))*1.65,5.);
  }
  void main(){
   vec2 p=world.xz-vec2(0.,1.15);float e=edge(p);
   if(e<0.)discard;
   float t=clock*1.27;vec3 eye=normalize(cameraPosition-world);
   vec2 delta=p-tap.xy;float r=length(delta),age=clock-tap.z;
   float ripple=sin(26.*(r-age*1.6))*exp(-3.8*abs(r-age*1.6))*(1.-smoothstep(.0,2.4,age));
   vec2 f=p-vec2(-halfSize.x+.23,0.);float splash=length(f*vec2(1.,.51));
   vec2 warp=waves(p,t)*.013+waves(p*2.6,-t)*.005+delta/(r+.01)*ripple*.17+
    curtain*normalize(f+.001)*sin(splash*35.-t*9.)*.075*exp(-splash*1.9);
   vec3 N=normalize(vec3(warp.x,1.,warp.y));
   vec4 m=proj*vec4(world,1.);vec2 uv=m.xy/m.w*.5+.5;
   vec3 refl=texture2D(reflection,clamp(uv+warp*.45,.001,.999)).rgb;
   vec2 bottom=p+warp*2.7-eye.xz*.78;
   float border=edge(bottom);
   float steps=1.-smoothstep(-halfSize.y+1.23,-halfSize.y+1.25,bottom.y);
   float depth=mix(smoothstep(-.8,.24,border),.24,steps);
   vec2 tiles=mix(bottom,vec2(bottom.x+bottom.y,2.*e),1.-smoothstep(-.02,.04,border));
   vec2 grid=abs(fract(tiles*10.)-.5);
   float grout=smoothstep(.43,.5,max(grid.x,grid.y))*(1.-smoothstep(.03,.13,length(fwidth(tiles))));
   float ca=caustic(bottom+waves(bottom*.26,t*.38)*.15,t);
   vec3 base=mix(liner,tint,.39+.55*depth);
   base*=.79+.15*smoothstep(.0,.11,e)+.13*grout+ca*.72;
   base*=1.-steps*.35*step(.91,fract((bottom.y+halfSize.y)*2.46));
   float lights=0.;
   for(int i=0;i<3;i++){float z=float(i-1)*halfSize.y*.63;
    lights+=exp(-length(vec2(halfSize.x-abs(bottom.x),bottom.y-z))*1.37);}
   base*=vec3(1.-.26*dusk,1.-.38*dusk,1.-.43*dusk)*(1.-.88*night)+lit*(night+.27*dusk)*lights*2.35;
   base+=vec3(.18,.94,1.)*lit*night*pow(lights,3.);
   float fres=.15+.79*pow(1.-max(0.,dot(eye,N)),3.6);
   vec3 color=mix(base,refl,fres);
   vec3 fireDir=normalize(vec3(-4.4,1.08+.08*sin(clock*11.),9.3)-world);
   float spec=max(0.,dot(reflect(-eye,N),fireDir));
   color+=vec3(1.,.28,.032)*flame*night*(pow(spec,510.)*2.7+pow(spec,94.)*.43);
   color+=vec3(1.,.91,.73)*pow(max(dot(reflect(-eye,N),normalize(vec3(-.72,.46,.54))),0.),380.)*4.*(1.-night);
   color+=curtain*vec3(.85)*smoothstep(.39,.04,splash+warp.x*1.2)*(.72+.25*sin(p.y*153.+t*13.));
   color+=max(0.,ripple)*.29;
   gl_FragColor=vec4(color,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 })
 const coping=standard(0xffefd9),edgeMat=standard(0x567e85),coverMat=standard(0x688d9b,{metalness:.27,roughness:.48})
 const stream=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{clock,night},
 vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;p.z+=.255*(1.-pow(1.-v.y,3.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`varying vec2 v;uniform float clock,night;void main(){float a=sin(v.x*129.+sin(93.*v.x+clock*7.)+v.y*4.+clock*8.);gl_FragColor=vec4(vec3(.79,.94,1.)*(1.-night*.39),.52+.22*a);}`})
 let surface,fall,cover,body,touched=true,last=-2
 function clear(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose()});g.clear()}
 function shape(w,h,r){
  const s=new T.Shape(),x=w/2,y=h/2
  s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0)
  s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2)
  s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI)
  s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5)
  return s
 }
 function rebuild(curve){
  clear(foundation);clear(basin);clear(accessories)
  const [w,h]={compacta:[3,6],media:[3.8,7.4],grande:[4.6,8.6]}[opts.tamano]
  const r=curve===undefined?{recta:.035,romana:.94,oval:w*.5-.001}[opts.forma]:.035+curve*(w*.5-.036)
  half.value.set(w/2,h/2);radius.value=r
  const rim=shape(w+.57,h+.57,r+.285);rim.holes.push(shape(w,h,r))
  const ring=new T.ExtrudeGeometry(rim,{depth:.115,bevelSegments:2,bevelSize:.014,bevelThickness:.014,curveSegments:12}).rotateX(-Math.PI/2)
  mesh(foundation,ring,coping,0,.022,1.15)
  body=mesh(foundation,new T.ShapeGeometry(shape(w+.14,h+.14,r+.07)).rotateX(-Math.PI/2),edgeMat,0,.04,1.15,false)
  surface=mesh(basin,new T.ShapeGeometry(shape(w,h,r),20).rotateX(-Math.PI/2),water,0,.084,1.15,false)
  cover=group(accessories,0,.167,1.15)
  for(let i=0;i<52;i++){
   const z=(i+.5)/52*h-h/2,dx=r-Math.sqrt(Math.max(0,r*r-Math.max(0,Math.abs(z)+r-h/2)**2))
   box(cover,coverMat,0,0,z,w-2*dx,.044,h/52-.006)
  }
  batch(cover)
  const x=-w/2-.16
  box(accessories,metal,x,.385,1.15,.122,.64,.99)
  box(accessories,metal,x+.106,.713,1.15,.34,.078,.99)
  box(accessories,black,x+.28,.717,1.15,.019,.048,.899)
  fall=mesh(accessories,new T.PlaneGeometry(.91,.64,16,24),stream,x+.29,.397,1.15,false);fall.rotation.y=Math.PI/2
 }
 function setOptions(key){
  if(!surface||key==='forma'||key==='tamano')rebuild()
  tint.value.set({laguna:0x0796ad,mar:0x1262a1,jade:0x118672}[opts.agua])
  liner.value.set({blanco:0xa7e8e2,arena:0xd9c899,grafito:0x315568}[opts.vaso])
  edgeMat.color.copy(liner.value)
  cover.visible=opts.cubierta;fall.visible=opts.cascada&&!opts.cubierta
  curtain.value=Number(fall.visible);lit.value=Number(opts.luces);touched=true
  flame.value=Number(opts.fuego)
 }
 function reflect(t,q,manual){
  if(!basin.visible||cover.visible&&accessories.visible)return
  if(!touched&&!manual&&t-last<(q<.8?.08:1/30))return
  last=t;touched=false
  ref.copy(camera);ref.position.y=.168-camera.position.y
  camera.getWorldDirection(dir);dir.y*=-1
  ref.up.set(0,-1,0);ref.lookAt(dir.add(ref.position));ref.updateMatrixWorld()
  proj.multiplyMatrices(ref.projectionMatrix,ref.matrixWorldInverse)
  // El plano de recorte impide que objetos bajo la lámina oculten el reflejo.
  const plane=new T.Plane(new V(0,1,0),-.082).applyMatrix4(ref.matrixWorldInverse)
  const c=new T.Vector4(...plane.normal.toArray(),plane.constant),p=ref.projectionMatrix.elements
  const k=new T.Vector4(Math.sign(c.x)/p[0],Math.sign(c.y)/p[5],-1,(1+p[10])/p[14])
  c.multiplyScalar(2/c.dot(k));p[2]=c.x;p[6]=c.y;p[10]=c.z+1;p[14]=c.w
  basin.visible=false;renderer.setRenderTarget(target);renderer.render(scene,ref)
  renderer.setRenderTarget(null);basin.visible=true
 }
 return {reflect,setOptions,setCurve(t){rebuild(t);setOptions();renderer.shadowMap.needsUpdate=true},foundation,accessories,get surface(){return surface},
  ripple(p){tap.value.set(p.x,p.z-1.15,clock.value)}}
}
