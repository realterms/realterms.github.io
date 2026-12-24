import * as T from './vendor/three.js'
const V=T.Vector3, clamp=T.MathUtils.clamp
export function controls(camera,canvas,pick,changed){
 const target=new V(),p=camera.position,keys=new Set(),points=new Map()
 let walk=false,fly=null,lastGesture=null,tap=null,mode='general',moving=false
 const mobile=()=>innerWidth/innerHeight<.81
 function views(){
  const m=mobile()
  return {
   general:m?[[3.64,4.76,12.85],[.1,1.34,.5],73]:[[4.21,3.83,11.02],[-.34,1.62,-1.55],55],
   piscina:m?[[1.53,2.1,7.88],[0,.86,-.26],76]:[[2.15,1.68,6.99],[-.13,.97,-1.32],64],
   terraza:[[-2.15,1.87,3.77],[-5.8,1.34,-1.24],m?81:65],
   fuego:[[-.67,2.26,6.02],[-4.47,.76,9.17],m?74:58],
   aerea:[[.24,m?32:27,m?8.7:17],[0,0,.03],m?76:56],
   paseo:[[2.79,1.62,5.25],[-.14,1.31,-.03],m?78:68]
  }
 }
 function set(pos,to,fov){
  p.copy(pos);target.copy(to);camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(target)
 }
 function manual(pos,to){
  fly=null;mode='libre';walk=false;keys.clear()
  set(new V().fromArray(pos),new V().fromArray(to),camera.fov);changed()
 }
 function animate(pos,to,fov,duration=1.28){
  const A=p.clone(),B=new V().fromArray(pos)
  fly={A,B,a:target.clone(),b:new V().fromArray(to),f:camera.fov,fov,elapsed:0,duration,
   arc:Math.max(0,A.distanceTo(B)-4)*.24}
 }
 function view(id,instant=false){
  const v=views()[id]
  if(!v)throw Error('Vista desconocida: '+id)
  mode=id;walk=id==='paseo';keys.clear()
  if(instant)set(new V(...v[0]),new V(...v[1]),v[2])
  else{animate(...v);changed()}
 }
 function zoom(mult,immediate=false){
  if(walk){advance(0,(1-mult)*2);return}
  const offset=p.clone().sub(target)
  const to=target.clone().add(offset.setLength(clamp(offset.length()*mult,1.45,46)))
  to.y=Math.max(.31,to.y);fly=null;mode='libre'
  if(immediate)set(to,target,camera.fov)
  else animate(to.toArray(),target.toArray(),camera.fov,.29)
 }
 function advance(side,forward){
  const dir=target.clone().sub(p);dir.y=0;dir.normalize()
  const delta=new V(-dir.z,0,dir.x).multiplyScalar(side).addScaledVector(dir,forward)
  const nx=clamp(p.x+delta.x,-10,10),nz=clamp(p.z+delta.z,-4.95,10.96)
  delta.set(nx-p.x,1.62-p.y,nz-p.z)
  p.add(delta);target.add(delta);camera.lookAt(target)
 }
 function pan(dx,dy){
  if(walk)return advance(-dx*.014,dy*.014)
  const k=2*p.distanceTo(target)*Math.tan(camera.fov*Math.PI/360)/innerHeight
  const forward=target.clone().sub(p);forward.y=0;forward.normalize()
  const delta=new V(-forward.z,0,forward.x).multiplyScalar(-dx*k).addScaledVector(forward,dy*k)
  p.add(delta);target.add(delta)
 }
 function rotate(dx,dy){
  const s=new T.Spherical().setFromVector3(walk?target.clone().sub(p):p.clone().sub(target))
  s.theta-=dx*.006
  s.phi=clamp(s.phi+(walk?1:-1)*dy*.005,.065,walk?Math.PI-.17:Math.acos(clamp((.29-target.y)/s.radius,-.97,.97)))
  if(walk)target.setFromSpherical(s).add(p)
  else p.setFromSpherical(s).add(target)
  camera.lookAt(target)
 }
 function gesture(){
  const [a,b]=[...points.values()]
  if(a&&b)return {x:(a.x+b.x)*.5,y:(a.y+b.y)*.5,dist:Math.hypot(b.x-a.x,b.y-a.y)}
  return a
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  lastGesture=gesture();tap=points.size===1&&e.button===0?lastGesture:null;moving=false
 }
 canvas.onpointermove=e=>{
  if(!points.has(e.pointerId))return
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  const g=gesture(),dx=g.x-lastGesture.x,dy=g.y-lastGesture.y
  if(tap&&Math.hypot(g.x-tap.x,g.y-tap.y)<5)return
  tap=null;moving=true;fly=null;if(!walk)mode='libre'
  if(g.dist&&lastGesture.dist){pan(dx,dy);zoom(lastGesture.dist/g.dist,true)}
  else if(e.buttons===2||e.buttons===4||e.shiftKey)pan(dx,dy)
  else rotate(dx,dy)
  lastGesture=g
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
  if(!points.has(e.pointerId))return
  points.delete(e.pointerId)
  if(tap&&!moving&&e.type==='pointerup')pick(e.clientX,e.clientY)
  tap=null;lastGesture=gesture()
 }
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*.0015,-.4,.4)),true)}
 const dirs={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'}
 function key(e,on){
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const k=dirs[e.key]||e.key.toLowerCase()
  if(['w','a','s','d'].includes(k)){e.preventDefault();if(on)keys.add(k);else keys.delete(k)}
 }
 addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false))
 addEventListener('blur',()=>keys.clear())
 function update(dt){
  if(fly){
   const f=fly,x=Math.min(1,(f.elapsed+=dt)/f.duration),v=x*x*(3-2*x)
   const pos=f.A.clone().lerp(f.B,v)
   pos.y+=f.arc*Math.sin(Math.PI*v)
   set(pos,f.a.clone().lerp(f.b,v),f.f+(f.fov-f.f)*v)
   if(x===1)fly=null
  }else if(keys.size){
   const dx=Number(keys.has('d'))-Number(keys.has('a')),dy=Number(keys.has('w'))-Number(keys.has('s'))
   if(walk)advance(dx*dt*3,dy*dt*3)
   else pan(-dx*dt*260,dy*dt*260)
  }
 }
 view('general',true)
 return {view,zoom,manual,update,keys,target,get walk(){return walk},get mode(){return mode},
  resize(){if(views()[mode])view(mode)}}
}
