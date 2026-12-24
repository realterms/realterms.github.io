import * as T from './vendor/three.js'
import {build} from './escena.js'
import {pipeline} from './luz.js'
import {rooms,zone,free,clear,route,sample,dist,mix,obstacles} from './ruta.js'
const $=q=>document.querySelector(q),V=T.Vector3,pi=Math.PI,clamp=T.MathUtils.clamp
const canvas=$('#vista'),params=new URLSearchParams(location.search),clean=params.get('clean')==='1'
let manual=params.get('manual')==='1'
const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
const names={salon:'Salón',cocina:'Cocina',dormitorio:'Dormitorio',bano:'Baño',terraza:'Terraza'}
const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path+'</svg>'
const times=['Día','Atardecer','Noche'],symbols=[
 '<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
 '<path d="M2 16h20M5 20h14M6 16a6 6 0 1 1 12 0M12 4v3m-9 2 2 2M19 11l2-2"/>',
 '<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>']
$('#times').innerHTML=times.map((label,i)=>'<button data-time="'+i+'" title="'+label+'" aria-label="'+label+'">'+icon(symbols[i])+label+'</button>').join('')
$('#rooms').innerHTML=Object.entries(names).map(([id,name])=>'<button data-room="'+id+'">'+name+'</button>').join('')
const panel=$('#panel'),notice=$('#notice')
let noticeUntil=0,clock=0
function say(msg){notice.textContent=msg;noticeUntil=clock+2.6}
function progress(f){const n=Math.round(f*95);$('#load b').textContent=n+'%';$('progress').value=n}
async function start(){
 const r=new T.WebGLRenderer({canvas,powerPreference:'high-performance',preserveDrawingBuffer:manual})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.shadowMap.autoUpdate=false
 r.toneMapping=T.ACESFilmicToneMapping
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1,.031,120)
 const h=await build(scene,progress,mobile),post=pipeline(r,camera,mobile)
 const aim=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])
 const shortest=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
 const smooth=v=>v*v*(3-2*v)
 const eye=1.42
 let pos=rooms.salon.slice(0,2),angle=aim(pos,rooms.salon.slice(2)),pitch=-.093,height=eye
 let time=0,targetTime=0,travel=null,orbit=0,view=0,rotation=-.37,elevation=.894,zoom=1
 let changing=true,dirtyShadow=true,dirtyLight=true,scale=1,keys=new Set(),stick=[0,0],chosen=null
 let dragged=false,held=null,moving=false
 const lookFor=room=>{
  const [x,z,u,v,y]=rooms[room]
  return [aim([x,z],[u,v]),Math.atan2(y-eye,Math.hypot(u-x,v-z))]
 }
 ;[angle,pitch]=lookFor('salon')
 function invalidate(s=false){changing=true;if(s)dirtyShadow=true}
 function resize(){
  const ratio=Math.min(mobile?Math.max(1.32,devicePixelRatio):devicePixelRatio,mobile?1.55:1.35)*scale
  const w=Math.round(innerWidth*ratio),hh=Math.round(innerHeight*ratio)
  r.setSize(w,hh,false);post.resize(w,hh,scale<.88)
  camera.aspect=innerWidth/innerHeight;invalidate()
 }
 resize()
 addEventListener('resize',resize)
 let lens=null,cutaway=0
 function cameraPose(){
  const o=smooth(orbit),portrait=camera.aspect<.82
  const baseFov=portrait?86:Math.max(47,Math.min(68,96/camera.aspect))
  camera.fov=lens??T.MathUtils.lerp(baseFov,portrait?52:39,o)
  camera.updateProjectionMatrix()
  const yaw=angle+shortest(angle,-rotation)*o
  const tilt=T.MathUtils.lerp(pitch,-elevation,o)-.74*Math.sin(pi*Math.pow(o,.56))*(1-o)
  camera.rotation.set(clamp(tilt,-1.49,1.24),-yaw,0,'YXZ')
  const center=new V(-1.22,.84,-2.015)
  const radius=(portrait?18.6/camera.aspect:23/Math.min(1,camera.aspect/1.26))*zoom
  const end=center.add(new V(Math.sin(rotation)*Math.cos(elevation),Math.sin(elevation),Math.cos(rotation)*Math.cos(elevation)).multiplyScalar(radius))
  const spread=smooth(clamp((o-.18)/.82,0,1))
  camera.position.set(T.MathUtils.lerp(pos[0],end.x,spread),T.MathUtils.lerp(height,end.y,o),T.MathUtils.lerp(pos[1],end.z,spread))
  camera.updateMatrixWorld()
 }
 function toggleMap(value){
  panel.hidden=true;view=value?1:0;travel=null;chosen=null;invalidate(true)
  say(value?'Arrastra para girar · Toca una estancia para entrar':'')
 }
 function walk(dest,room,finish=false){
  const path=route(pos,dest)
  if(!path.length){say('Elige un punto libre del suelo');return false}
  const length=path.reduce((sum,p,i)=>i?sum+dist(p,path[i-1]):0,0)
  travel={path,length,s:0,turn:0,room,finish,from:height}
  dragged=false;chosen=room;invalidate()
  return true
 }
 function goTo(id){
  const key=normalize(id)
  if(key==='maqueta'||key==='map'){toggleMap(1);return true}
  if(!rooms[key])throw Error('Estancia desconocida')
  panel.hidden=true;say('')
  if(view||orbit>0)toggleMap(0)
  return walk(rooms[key].slice(0,2),key)
 }
 function setTime(value){
  const n=typeof value==='number'?value:times.map(normalize).indexOf(normalize(value))
  if(!Number.isFinite(n)||n<0||n>2)throw Error('Hora desconocida')
  targetTime=n;dirtyLight=true;invalidate(true)
 }
 function setLight(id,value){
  let l=h.lamps.find(l=>l.id===id)
  if(!l)throw Error('Lámpara desconocida')
  l.manual=value==null?null:Number(Boolean(value));dirtyLight=true;invalidate()
 }
 function choose(id,i){
  if(!options[id]?.[i])throw Error('Acabado desconocido')
  h.style(id,i);invalidate(true)
 }
 function setSofa(model,fabric=h.state.tela){choose('sofa',model);choose('tela',fabric)}
 function setCamera(p,t,film={}){
  if(manual){
   lens=film.fov==null?null:clamp(film.fov,36,100)
   cutaway=clamp(film.maqueta??0,0,1)
   if(film.hora!=null)time=targetTime=clamp(film.hora,0,2)
  }
  const vec=v=>Array.isArray(v)?new V(...v):new V(v.x,v.y,v.z)
  const a=vec(p),b=vec(t)
  travel=null;chosen=null;orbit=view=0;dirtyLight=true
  height=a.y;pos=[a.x,a.z];angle=aim(pos,[b.x,b.z]);pitch=Math.atan2(b.y-height,dist(pos,[b.x,b.z]))
  invalidate(true);cameraPose()
 }
 const doorNear=(d,p)=>Math.abs((d.outer?p[0]-d.x:p[1]-d.z))<.37&&Math.abs(d.outer?p[1]-d.z:p[0]-d.x)<d.l+.12
 function can(p,auto){
  if(!clear(pos,p)||!free(p))return false
  for(const d of h.doors){
   if(!doorNear(d,p))continue
   if(auto)d.target=1
   if(d.open<.97)return false
   if(d.outer){h.curtains[0].target=1;if(h.curtains[0].open<.78)return false}
  }
  return true
 }
 function slide(dx,dz){
  for(const p of [[pos[0]+dx,pos[1]],[null,pos[1]+dz]]){
   if(p[0]===null)p[0]=pos[0]
   if(can(p,true))pos=p
  }
 }
 function update(dt){
  clock+=dt
  if(clock>=noticeUntil&&notice.textContent)notice.textContent=''
  if(time!==targetTime){
   time+=clamp(targetTime-time,-dt*.84,dt*.84);dirtyLight=true;invalidate(true)
  }
  if(orbit!==view){
   orbit+=clamp(view-orbit,-dt*.46,dt*.46);dirtyLight=true;invalidate(true)
  }
  for(const d of [...h.doors,...h.curtains]){
   if(d.open!==d.target){d.open+=clamp(d.target-d.open,-dt*1.36,dt*1.36);invalidate(true)}
   if(d.leaf)d.leaf.position.x=d.direction*d.l*1.935*smooth(d.open)
   else for(const o of d.parts)o.scale.z=T.MathUtils.lerp(d.w*.501,.52,smooth(d.open))
  }
  if(orbit||view)return
  const heldKey=k=>Number(keys.has(k))
  const dx=heldKey('d')-heldKey('a')+stick[0],dz=heldKey('w')-heldKey('s')-stick[1]
  const norm=Math.hypot(dx,dz)
  moving=norm>.04
  if(moving){
   travel=null;chosen=null
   const speed=dt*1.85/Math.max(1,norm)
   slide((dx*Math.cos(angle)+dz*Math.sin(angle))*speed,(dx*Math.sin(angle)-dz*Math.cos(angle))*speed)
   height=eye+.014*Math.sin(clock*10);invalidate()
  }else if(travel){
   const tr=travel,{path,length,room}=tr
   const left=length-tr.s
   for(const d of h.doors){
    if([1.54,1.07,.59,.22].some(a=>doorNear(d,sample(path,tr.s+a)))){
     d.target=1
     if(d.outer)h.curtains[0].target=1
    }
   }
   const turn=left>.1?Math.abs(shortest(angle,aim(pos,sample(path,tr.s+1.08)))):0
   const speed=Math.min(1.96,Math.sqrt(Math.min(left,tr.s)*6.7+.05))*
    (tr.s<.09&&left>.65&&!dragged?clamp((1.7-turn)*1.6,0,1):1)
   const next=Math.min(length,tr.s+speed*dt),q=sample(path,next)
   if(can(q,true)){pos=q;tr.s=next}
   if(!dragged){
    const future=sample(path,tr.s+1.08)
    let yaw=dist(pos,future)>.03?aim(pos,future):angle,tilt=-.092
    if(room&&left<1.46&&(tr.s>.12||length<=.3)){
     const [goal,level]=lookFor(room),t=smooth(clamp(1-left/1.46,0,1))
     yaw+=shortest(yaw,goal)*t;tilt=T.MathUtils.lerp(tilt,level,t)
    }
    const alpha=1-Math.exp(-dt*5.25)
    angle+=clamp(shortest(angle,yaw)*alpha,-dt*2.7,dt*2.7);pitch+=(tilt-pitch)*alpha
   }
   height=T.MathUtils.lerp(tr.from,eye,smooth(Math.min(1,tr.s/.56)))+.012*Math.sin(tr.s*7)*Math.min(1,left*3)
   if(tr.s>=length){
    tr.turn+=dt
    if(!room||dragged||tr.turn>1.8||Math.abs(shortest(angle,lookFor(room)[0]))<.002&&Math.abs(pitch-lookFor(room)[1])<.002){
     travel=null;chosen=null;height=eye
     if(tr.finish)openPanel('suelo')
    }
   }
   invalidate()
  }else if(Math.abs(height-eye)<.016&&height!==eye){height=eye;invalidate()}
 }
 const options={
  sofa:['Módulos','Chaise longue','Clásico'],tela:['Lino','Salvia','Arcilla','Pizarra','Arena'],
  pared:['Cal','Olivo','Terracota','Bruma'],suelo:['Roble','Ahumado','Piedra'],cocina:['Nogal','Olivo','Marfil','Grafito']
 }
 const palette={tela:['#ddd1bd','#9aad98','#c9774e','#626c7c','#b9a789'],pared:['#fff5e6','#bcc5ac','#c68c71','#a2b3bb'],suelo:['#c09975','#704c36','#dad1bd'],cocina:['#936646','#929f83','#ede4d3','#393f44']}
 const titles={sofa:'Sofá',suelo:'Suelo',pared:'Paredes',cocina:'Cocina',all:'Acabados',help:'Cómo explorar'}
 function openPanel(id){
  say('');panel.hidden=false;panel.dataset.show=id
  const row=key=>'<div class="row">'+options[key].map((s,i)=>'<button data-set="'+key+'" data-i="'+i+'" aria-pressed="'+(i===h.state[key])+'" title="'+s+'" aria-label="'+s+'" '+(palette[key]?'class="swatch" style="background:'+palette[key][i]+'"':'')+'>'+(palette[key]?'':s)+'</button>').join('')+'</div>'
  const help='<p>Arrastra para mirar. Para caminar, toca el suelo, elige una estancia o usa '+(mobile?'el mando circular.':'las teclas W, A, S y D.')+'</p><p>Toca el sofá, las paredes o la cocina para probar acabados. Toca una puerta, una cortina, la tele o una lámpara para accionarla.</p><p>En la maqueta, arrastra para girar y toca donde quieras entrar.</p>'
  panel.innerHTML='<button class="close" aria-label="Cerrar">×</button><h2>'+titles[id]+'</h2>'+(id==='help'?help:id==='all'?'<div class="row">'+['sofa','pared','suelo','cocina'].map(k=>'<button data-show="'+k+'">'+titles[k]+'</button>').join('')+'</div>':(id==='sofa'?row(id):'')+'<p class="label">'+(id==='sofa'?'Tapizado · ':'')+options[id==='sofa'?'tela':id][h.state[id==='sofa'?'tela':id]]+'</p>'+row(id==='sofa'?'tela':id))
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return
  const {set,i,show}=b.dataset
  if(set){choose(set,+i);openPanel(panel.dataset.show)}
  else if(show)openPanel(show)
  else panel.hidden=true
 }
 function action(id){
  const lamp=h.lamps.find(l=>l.id===id)
  const door=h.doors.find(d=>d.name===id),curtain=h.curtains.find(d=>d.name===id)
  panel.hidden=true
  if(lamp){
   const on=lamp.light.intensity<lamp.power*.34
   setLight(id,on);say(on?'Luz encendida':'Luz apagada')
  }else if(door||curtain){
   const item=door||curtain
   if((door&&doorNear(door,pos)&&door.target)||(curtain===h.curtains[0]&&curtain.target&&doorNear(h.doors[2],pos))){say('Aléjate un paso de la puerta');return}
   item.target=1-item.target
   say(door?(item.target?'Puerta abierta':'Puerta cerrada'):(item.target?'Cortinas abiertas':'Cortinas cerradas'))
  }else if(id==='tv'){h.style('tv',!h.state.tv);say(h.state.tv?'Televisión encendida':'Televisión apagada')}
  else if(titles[id])openPanel(id)
  invalidate(true)
 }
 const ray=new T.Raycaster()
 function pick(x,y){
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),camera)
  const hits=ray.intersectObject(h.world)
  for(const hit of hits){
   let id,ignore=false
   for(let o=hit.object;o;o=o.parent){
    if(!o.visible||o.userData.pass)ignore=true
    id=id||o.userData.act
   }
   if(!ignore)return {id,p:[hit.point.x,hit.point.z]}
  }
 }
 function tap(x,y){
  if(!panel.hidden){panel.hidden=true;return}
  if(orbit!==view)return
  const hit=pick(x,y)
  if(!hit)return
  if(view){goTo(zone(hit.p));return}
  if(hit.id==='suelo'){say('');walk(hit.p,null,true)}
  else if(hit.id)action(hit.id)
 }
 const pins=[]
 function pin(id,title,x,y,z,kind){
  const button=document.createElement('button');button.className='pin'
  button.setAttribute('aria-label',title);button.dataset.pin=id
  button.innerHTML=icon(['<path d="M5 12h14M12 5v14"/>','<path d="M9 17c0-3-4-4-4-9a7 7 0 0 1 14 0c0 5-4 6-4 9ZM10 21h4"/>','<path d="M5 12h14m-6-6 6 6-6 6"/>'][kind])
  button.onclick=()=>action(id);$('#pins').append(button);pins.push({button,p:new V(x,y,z),id})
 }
 if(!clean){
  pin('sofa','Cambiar sofá',-2.27,.708,-1.69,0);pin('lectura','Luz de lectura',-.626,1.08,-1.94,1)
  pin('cortinas','Abrir o cerrar cortinas',-4.418,2.1,-2.015,2)
  pin('cocina','Acabado de cocina',1.936,.72,-.18,0);pin('tv','Televisión',-2.16,1.35,2.594,0)
  pin('mesilla2','Luz de mesilla',-.76,1.008,-6.18,1);pin('espejo','Luz del baño',4.312,1.787,-4.04,1)
 }
 function ui(){
  if(clean)return
  document.body.classList.toggle('orbit',!!view)
  const current=chosen||zone(pos)
  document.querySelectorAll('[data-room]').forEach(b=>b.setAttribute('aria-pressed',!view&&current===b.dataset.room))
  document.querySelectorAll('[data-time]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.time===targetTime))
  $('#map').setAttribute('aria-pressed',!!view)
  $('#map span').textContent=view?'Entrar':'Maqueta'
  $('#map').setAttribute('aria-label',view?'Entrar':'Maqueta')
  for(const {p,button,id} of pins){
   const n=p.clone().project(camera),x=(1+n.x)*innerWidth/2,y=(1-n.y)*innerHeight/2
   button.hidden=!!(view||orbit||travel||moving||held||n.z>1||n.z<0||x<35||x>innerWidth-35||y<95||y>innerHeight-120||
    (zone([p.x,p.z])!==zone(pos)&&dist(pos,[p.x,p.z])>3)||camera.position.distanceTo(p)>6)
   if(!button.hidden&&id!=='cortinas'&&zone([p.x,p.z])!==zone(pos)){
    button.hidden=pick(x,y)?.id!==id
   }
   if(!button.hidden){button.style.left=x+'px';button.style.top=y+'px'}
  }
 }
 $('#map').onclick=()=>toggleMap(!view)
 $('#help').onclick=()=>openPanel('help')
 $('#design').onclick=()=>openPanel('all')
 $('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('Pantalla completa no disponible')}}
 $('#rooms').onclick=e=>{const b=e.target.closest('button');if(b)goTo(b.dataset.room)}
 $('#times').onclick=e=>{const b=e.target.closest('button');if(b){setTime(+b.dataset.time);say(times[targetTime])}}
 function resetInput(){keys.clear();held=null;stick=[0,0];$('#joystick i').style.transform='';invalidate()}
 addEventListener('blur',resetInput)
 addEventListener('keydown',e=>{if(e.key==='Escape'){panel.hidden=true;if(view)toggleMap(0)}
 if(!e.ctrlKey&&!e.metaKey&&'wasd'.includes(e.key.toLowerCase())){keys.add(e.key.toLowerCase());panel.hidden=true;invalidate()}})
 addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());invalidate()})
 canvas.onpointerdown=e=>{
  if(held)return
  canvas.setPointerCapture(e.pointerId);held={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
 }
 canvas.onpointermove=e=>{
  if(held?.id!==e.pointerId)return
  let dx=e.clientX-held.x,dy=e.clientY-held.y
  if(!held.moved&&Math.hypot(dx,dy)<4)return
  held.x=e.clientX;held.y=e.clientY;held.moved=true
  if(view){rotation-=dx*.007;elevation=clamp(elevation+dy*.005,.42,1.46)}
  else{angle-=dx*(mobile?.0053:.0038);pitch=clamp(pitch+dy*.0037,-1.29,1.24);dragged=!!travel}
  invalidate()
 }
 canvas.onpointerup=e=>{
  if(held?.id!==e.pointerId)return
  if(!held.moved)tap(e.clientX,e.clientY)
  held=null;invalidate()
 }
 canvas.onpointercancel=()=>{held=null;invalidate()}
 canvas.onwheel=e=>{if(view){zoom=clamp(zoom+e.deltaY*.0006,.67,1.64);invalidate()}}
 const joy=$('#joystick')
 joy.onpointerdown=e=>{joy.setPointerCapture(e.pointerId);joy.onpointermove(e)}
 joy.onpointermove=e=>{
  if(!joy.hasPointerCapture(e.pointerId))return
  const rect=joy.getBoundingClientRect(),x=e.clientX-rect.x-rect.width/2,y=e.clientY-rect.y-rect.height/2
  const d=Math.max(32,Math.hypot(x,y))
  stick=[x/d,y/d];joy.firstChild.style.transform='translate('+stick[0]*29+'px,'+stick[1]*29+'px)';invalidate()
 }
 joy.onlostpointercapture=()=>{stick=[0,0];joy.firstChild.style.transform='';invalidate()}
 function render(){
  cameraPose()
  if(dirtyLight){h.lighting(time,cutaway||orbit,r);dirtyLight=false}
  if(dirtyShadow){r.shadowMap.needsUpdate=true;dirtyShadow=false}
  h.mirror.visible=orbit<.01&&pos[0]>1.1&&pos[1]<-2.8
  post.render(scene);ui();changing=false
 }
 function advance(dt,draw=true){
  if(!Number.isFinite(dt)||dt<0)throw Error('Se esperan segundos positivos')
  const count=Math.ceil(dt*120)
  for(let i=0;i<count;i++)update(dt/count)
  if(!travel)dragged=false
  if(draw&&changing)render()
 }
 const status=()=>({pos:camera.position.toArray(),target:camera.getWorldDirection(new V()).add(camera.position).toArray(),
  room:zone(pos),walking:!!travel,orbit,time,style:{...h.state},doors:h.doors.map(d=>d.open),curtains:h.curtains.map(d=>d.open),
  lights:Object.fromEntries(h.lamps.map(l=>[l.id,l.light.intensity])),scale})
 let last=0,frames=0,total=0
 function loop(now){
  if(!manual){
   const dt=last?(now-last)/1000:0
   if((moving||travel||orbit!==view||time!==targetTime)&&dt>0&&dt<.25){
    total+=dt;frames++
    if(frames>=45){
     const fps=frames/total,goal=mobile?30:60
     const next=clamp(scale+(fps<goal*.9?-.13:fps>=goal*.99?.06:0),.61,1)
     if(Math.abs(scale-next)>.01){scale=next;resize()}
     total=frames=0
    }
   }
   advance(Math.min(.08,dt))
  }
  last=now;requestAnimationFrame(loop)
 }
 render()
 window.demoAPI={goTo,setSofa,setTime,setCamera,setLight,status,
  step(dt){manual=true;advance(dt);return status()},play(){manual=false;last=0;lens=null;cutaway=0;dirtyLight=true;invalidate(true)},pause(){manual=true},
  setFinish:choose,toggle:action}
 if(params.has('qa'))window.qa={pick,route,obstacles,free,clear,rooms,advance,renderer:r,inspect:()=>({pos,walking:!!travel,doors:h.doors.map(d=>d.open)}),project:p=>new V(...p).project(camera).toArray()}
 $('#load').hidden=true
 requestAnimationFrame(loop)
}
start().catch(e=>{console.error(e);$('#load').textContent='No se ha podido abrir la visita. Comprueba WebGL 2 y vuelve a cargar la página.'})
