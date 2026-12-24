import * as T from './vendor/three.js'
import {makeScene} from './scene.js'
import {controls} from './camera.js'
const $=s=>document.querySelector(s),clamp=T.MathUtils.clamp
const paths={
 dia:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 atardecer:'M3 16h18M6 20h12M7 16a5 5 0 0 1 10 0M12 3v4M3 8l2.5 2M21 8l-2.5 2',
 noche:'M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11ZM17 3v5m-2.5-2.5h5',
 piscina:'M3 15q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0M3 20q2.25-2 4.5 0t4.5 0 4.5 0 4.5 0M7 13V5a2 2 0 0 1 4 0M15 13V5a2 2 0 0 1 4 0M7 8h8M7 11h8',
 suelo:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 pergola:'M2 5h20M3 8h18M5 8v13M19 8v13M8 5V3m8 2V3M5 13l5-5m9 5-5-5',
 plantas:'M20 3C14 6 4 3 4 13a7 7 0 0 0 7 7c9 0 10-9 9-17ZM3 21l12-11',
 muebles:'M5 12V8q0-3 3-3h8q3 0 3 3v4M6 19v2m12-2v2M6 15h12v-2a2 2 0 1 1 4 0v4q0 2-2 2H4q-2 0-2-2v-4a2 2 0 1 1 4 0Z',
 ambiente:'M9 17c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9ZM10 21h4',
 vistas:'M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 paseo:'M15 4a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM6 13l1-4 5-1 3 4 4 1m-7-5-2 6 4 3 1 5M10 14l-2 5-3 2',
 mas:'M5 12h14M12 5v14',menos:'M5 12h14',cerrar:'M5 5l14 14M19 5 5 19',
 resumen:'M9 5H5v16h14V5h-4M9 3h6v4H9ZM9 12h6m-6 4h6',
 salir:'M6 18 18 6M6 6h12v12',mover:'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3m4 10 3 3 3-3m4-10 3 3-3 3',
 girar:'M3 11a9 9 0 1 1 2.6 7M3 4v7h7',quitar:'M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7',
 orbita:'M8 8a6 6 0 1 1 5 10M6 8C-1 12 0 18 11 15s14-10 7-10M3 7l4 1-2 4',
 w:'M6 14l6-6 6 6',s:'M6 10l6 6 6-6',a:'M14 6l-6 6 6 6',d:'M10 6l6 6-6 6'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const btn=(action,text,id='',active=null,cls='',only=false)=>'<button data-do="'+action+'" class="'+cls+'" aria-label="'+text+'"'+(active===null?'':' aria-pressed="'+active+'"')+'>'+(id?icon(id):'')+(only?'':text)+'</button>'
const opts={forma:'recta',tamano:'media',agua:'laguna',vaso:'blanco',pavimento:'arena',pergola:'madera',plantas:'exuberante',muebles:'lino',fuego:true,cascada:true,luces:true,cubierta:false}
const labels={
 forma:['Forma',{recta:'Rectangular',romana:'Redondeada',oval:'Ovalada'}],
 tamano:['Tamaño',{compacta:'3 × 6 m',media:'3,8 × 7,4 m',grande:'4,6 × 8,6 m'}],
 agua:['Agua',{laguna:'Turquesa',mar:'Azul',jade:'Jade'},['#209bad','#2b6094','#339583']],
 vaso:['Revestimiento',{blanco:'Nácar',arena:'Arena',grafito:'Grafito'},['#d8ebe9','#d9c89b','#41525b']],
 pavimento:['Pavimento',{arena:'Caliza',teca:'Teca',pizarra:'Pizarra'},['#d6c6b0','#a37147','#616769']],
 pergola:['Estructura',{madera:'Madera',grafito:'Grafito',sin:'Sin pérgola'},['#ad805b','#38413e','transparent']],
 plantas:['Vegetación',{exuberante:'En flor',verde:'Frondosa',seco:'Secano'},['#a38cb8','#3e6e3c','#beae6f']],
 muebles:['Tapicería',{lino:'Lino',marino:'Marino',arcilla:'Arcilla'},['#e3dac2','#354b68','#af6246']],
 fuego:['Brasero'],cascada:['Cascada'],luces:['Luces de jardín y piscina'],cubierta:['Cubierta de piscina']
}
const tabs={piscina:'Piscina',suelo:'Suelo',pergola:'Pérgola',plantas:'Plantas',muebles:'Muebles',ambiente:'Ambiente'}
const times={dia:'Día',atardecer:'Atardecer',noche:'Noche'},views={general:'Vista general',piscina:'A ras del agua',terraza:'Pérgola y barbacoa',fuego:'Zona de fuego',aerea:'Vista aérea'}
const names={sofa:'Sofá',tumbona:'Tumbona',mesa:'Mesa',maceta:'Helecho',palmera:'Palmera'}
const garden=$('#garden'),panel=$('#panel'),hint=$('#hint')
const params=new URLSearchParams(location.search)
let tab='',selection=null,placement=null,day=0,time='dia',clock=0,progress=1,construction=null,sunFlight=null,firstStep=true
let manual=params.get('manual')==='1',quality=1,dpr=1
const s=await makeScene(garden,opts,v=>$('progress').value=.04+v*.93).catch(e=>{
 $('#load span').textContent='No se pudo cargar el jardín. Comprueba WebGL 2 y vuelve a intentarlo.';throw e
})
const cam=controls(s.camera,garden,pick,refresh)
const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),0)
const ring=new T.Mesh(new T.RingGeometry(.88,.937,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe9ffd4,transparent:true,opacity:.94,depthTest:false}))
ring.renderOrder=30;ring.visible=false;s.scene.add(ring)
const cta=$('.cta');cta.innerHTML+=icon('salir')
$('#summary').dataset.do='tab:resumen';$('#summary').innerHTML=icon('resumen')+'Resumen'
$('#pad').innerHTML=['w','a','s','d'].map((k,i)=>btn('key:'+k,['Avanzar','Izquierda','Retroceder','Derecha'][i],k,null,'paper',true)).join('')
for(const b of $('#pad').children){
 const k=b.dataset.do.at(-1)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);cam.keys.add(k)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>cam.keys.delete(k)
}
function size(){
 const w=innerWidth,h=innerHeight
 dpr=Math.min(devicePixelRatio,w<720?1.65:1.5,Math.sqrt(2764800/(w*h)))
 s.renderer.setPixelRatio(quality*dpr);s.renderer.setSize(w,h,false);s.camera.aspect=w/h;s.camera.updateProjectionMatrix()
}
size()
addEventListener('resize',()=>{size();cam.resize();refresh()})
function flash(text){hint.innerHTML=text}
function refresh(){
 document.body.classList.toggle('walk',cam.walk)
 document.body.classList.toggle('panel',!!tab)
 document.body.classList.toggle('place',!!placement)
 $('#times').innerHTML=Object.entries(times).map(([k,v])=>btn('time:'+k,v,k,k===time)).join('')
 $('#dock').innerHTML=Object.entries(tabs).map(([k,v])=>btn('tab:'+k,v,k,tab===k)).join('')
 $('#compare').innerHTML=btn('build:0','Antes','',(construction?.to??progress)<.5)+btn('build:1','Después','',(construction?.to??progress)>=.5)
 $('#cam').innerHTML=btn('tab:vistas','Vistas','vistas',tab==='vistas','tool',true)+
 btn('walk',cam.walk?'Salir del paseo':'Pasear','paseo',cam.walk,'tool',true)+
 '<div class="paper">'+btn('zoom:in','Acercar','mas',null,'tool',true)+btn('zoom:out','Alejar','menos',null,'tool',true)+'</div>'
 $('#pad').hidden=!cam.walk||!!tab
 ring.visible=!!selection&&progress===1&&!document.documentElement.classList.contains('clean')
 if(selection){
  ring.position.copy(selection.position);ring.position.y+=.022
  ring.scale.setScalar(({sofa:1.34,tumbona:1.24,mesa:.63})[selection.userData.kind]||.51)
 }
 panel.hidden=!tab
 if(!tab){
  flash(placement?'Toca el suelo para colocar · Cancelar':cam.walk?'Arrastra para mirar · Flechas para caminar':
   progress===0&&!construction?'Pulsa Después para construir el jardín':cam.mode!=='general'?'':icon('orbita')+(innerWidth<740?'Arrastra para girar · Toca para editar':'Arrastra para girar · Toca un elemento para editarlo'))
  if(placement){hint.style.pointerEvents='auto';hint.style.cursor='pointer';hint.dataset.do='cancel'}
  else{hint.style.pointerEvents='';hint.style.cursor='';delete hint.dataset.do}
  return
 }
 const row=k=>{
  const [title,values,colors]=labels[k]
  if(!values)return '<button class="toggle" aria-pressed="'+opts[k]+'" data-do="toggle:'+k+'">'+title+'<i></i></button>'
  return '<h3>'+title+'</h3><div class="row">'+Object.entries(values).map(([id,label],i)=>
   '<button aria-pressed="'+(opts[k]===id)+'" data-do="set:'+k+':'+id+'">'+(colors?'<i style="background:'+colors[i]+'"></i>':'')+label+'</button>').join('')+'</div>'
 }
 const titles={...tabs,ambiente:'Ambiente',suelo:'Terraza',vistas:'Vistas',resumen:'Tu jardín',pieza:names[selection?.userData.kind]}
 let html='<h2>'+titles[tab]+btn('close','Cerrar','cerrar',null,'close',true)+'</h2>'
 if(tab==='vistas'){
  html+=Object.entries(views).map(([k,v])=>btn('view:'+k,v,'',cam.mode===k,'wide')).join('')+
   '<p>Arrastra para girar. Desplázate con el botón derecho o con dos dedos. Usa la rueda o pellizca para acercarte.</p>'
 }else if(tab==='resumen'){
  html+='<dl><dt>Momento</dt><dd>'+times[time]+'</dd>'
  for(const [k,[label,values]] of Object.entries(labels)){
   html+='<dt>'+label+'</dt><dd>'+(values?values[opts[k]]:opts[k]?'Sí':'No')+'</dd>'
  }
  html+='</dl><p>'+Object.entries(names).map(([k,name])=>[name,s.items.filter(a=>a.userData.kind===k).length]).filter(a=>a[1]).map(([name,n])=>name+' × '+n).join(' · ')+'</p>'+cta.outerHTML
 }else if(tab==='pieza'){
  html+='<p>Elige «Mover» y toca el nuevo sitio en el jardín.</p><div class="row">'+btn('move','Mover','mover')+btn('rotate','Girar','girar')+btn('remove','Quitar','quitar',null,'remove')+'</div>'
 }else{
  html+={piscina:['forma','tamano','agua','vaso','cascada','cubierta'],suelo:['pavimento'],pergola:['pergola'],ambiente:['luces','fuego','cascada','cubierta'],plantas:['plantas'],muebles:['muebles']}[tab].map(row).join('')
  if(['muebles','plantas'].includes(tab)){
   const list=tab==='plantas'?['maceta','palmera']:['tumbona','mesa','sofa']
   html+='<h3>Añadir al jardín</h3><div class="row">'+list.map(k=>btn('add:'+k,names[k],'mas')).join('')+'</div><p>Toca una pieza del jardín para moverla, girarla o quitarla.</p>'
  }
 }
 const scroll=panel.scrollTop;panel.innerHTML=html;panel.scrollTop=scroll
 panel.dataset.tab=tab
}
function open(id='',obj=null){
 if(id!==tab)panel.scrollTop=0
 tab=id;selection=obj;placement=null;refresh()
}
function option(k,value){
 if(!Object.hasOwn(labels,k)||(labels[k][1]?!Object.hasOwn(labels[k][1],value):typeof value!=='boolean'))throw Error('Opción no válida: '+k)
 opts[k]=value
 if(k==='cubierta'&&value)opts.cascada=false
 if(k==='cascada'&&value)opts.cubierta=false
 s.setOptions(k);refresh()
}
function setTime(id,duration=1.5){
 if(!Object.hasOwn(times,id))throw Error('Hora desconocida: '+id)
 time=id;sunFlight={start:day,to:Object.keys(times).indexOf(id),elapsed:0,duration:Math.max(.001,duration)};refresh()
}
function build(v){
 construction=null;progress=clamp(v,0,1);s.build(progress);open()
}
function construct(to){
 construction={start:progress,to,elapsed:0,duration:Math.max(.15,Math.abs(to-progress)*(to?3.15:1.88))}
 open()
}
function pick(x,y){
 if(construction||progress<1)return
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},s.camera)
 if(placement){
  const pt=ray.ray.intersectPlane(ground,new T.Vector3())
  if(!pt||Math.abs(pt.x)>9.7||pt.z< -4.85||pt.z>10.9||Math.abs(pt.x)<2.78&&Math.abs(pt.z-1.15)<4.87){
   flash('Busca un hueco fuera del agua · Cancelar');return
  }
  const obj=selection||s.add(placement,pt.x,pt.z)
  obj.position.set(pt.x,Math.hypot(pt.x+4.4,pt.z-9.3)<2.4?.073:.025,pt.z)
  s.renderer.shadowMap.needsUpdate=true;open('pieza',obj);return
 }
 const targets=[...s.items,s.pool.surface,s.pool.accessories,s.pool.foundation,s.perg,s.flame.parent,s.kitchen,s.lounge,s.deck,s.lights,s.nature.beds,s.nature.trees,s.nature.boundary]
 const hits=ray.intersectObjects(targets.filter(o=>o.visible),true)
 for(const hit of hits){
  let obj=hit.object,ok=true
  if(obj.material?.transparent&&obj.material.depthWrite===false&&obj.parent!==s.pool.accessories)continue
  while(obj&&!targets.includes(obj)){if(!obj.visible)ok=false;obj=obj.parent}
  if(!obj||!ok||!obj.visible)continue
  if(s.items.includes(obj))return open('pieza',obj)
  if(obj===s.pool.surface){s.pool.ripple(hit.point);return open('piscina')}
  if([s.pool.accessories,s.pool.foundation].includes(obj))return open('piscina')
  if(obj===s.perg||obj===s.kitchen)return open('pergola')
  if(obj===s.deck)return open('suelo')
  if(obj===s.lights||obj===s.flame.parent)return open('ambiente')
  if(obj===s.lounge)return open('muebles')
  return open('plantas')
 }
 open()
}
document.addEventListener('click',e=>{
 const action=e.target.closest('[data-do]')?.dataset.do
 if(!action)return
 const [cmd,k,v]=action.split(':')
 if(cmd==='tab'){
  if(k!=='resumen'&&k!=='vistas'&&progress<1)construct(1)
  open(tab===k?'':k)
 }else if(cmd==='close'||cmd==='cancel')open()
 else if(cmd==='set')option(k,v)
 else if(cmd==='toggle')option(k,!opts[k])
 else if(cmd==='time')setTime(k)
 else if(cmd==='build')construct(+k)
 else if(cmd==='zoom')cam.zoom(k==='in'?.78:1.28)
 else if(cmd==='view'||cmd==='walk'){open();cam.view(k||(cam.walk?'general':'paseo'))}
 else if(cmd==='add'||cmd==='move'){
  if(cmd==='add')selection=null
  placement=k||selection.userData.kind;tab='';refresh()
 }else if(cmd==='rotate'){selection.rotation.y+=Math.PI/4;s.renderer.shadowMap.needsUpdate=true}
 else if(cmd==='remove'){
  selection.removeFromParent();s.items.splice(s.items.indexOf(selection),1)
  selection.traverse(o=>{if(o.geometry&&o.material.isMeshStandardMaterial)o.geometry.dispose()})
  s.renderer.shadowMap.needsUpdate=true;open()
 }
})
addEventListener('keydown',e=>{if(e.key==='Escape'){if(cam.walk&&!tab&&!placement)cam.view('general');open()}})
let shiftX=0,shiftY=0
function reframe(dt){
 const mobile=innerWidth<=740
 const visible=!!tab&&!document.documentElement.classList.contains('clean')
 const y=visible&&mobile?Math.min(innerHeight*.25,panel.offsetHeight*.57):0
 const x=visible&&!mobile?-Math.min(innerWidth*.18,panel.offsetWidth*.49):0
 const k=1-Math.exp(-dt*12)
 shiftX+=(x-shiftX)*k;shiftY+=(y-shiftY)*k
 if(Math.abs(x-shiftX)<.2)shiftX=x
 if(Math.abs(y-shiftY)<.2)shiftY=y
 if(shiftX||shiftY)s.camera.setViewOffset(innerWidth,innerHeight,shiftX,shiftY,innerWidth,innerHeight)
 else if(s.camera.view?.enabled)s.camera.clearViewOffset()
}
function tick(dt){
 clock+=dt;cam.update(dt);reframe(dt)
 if(sunFlight){
  const f=sunFlight,t=Math.min(1,(f.elapsed+=dt)/f.duration)
  day=f.start+(f.to-f.start)*t*t*(3-2*t)
  if(t===1)sunFlight=null
 }
 if(construction){
  const f=construction,t=Math.min(1,(f.elapsed+=dt)/f.duration)
  progress=f.start+(f.to-f.start)*t;s.build(progress)
  if(t===1){construction=null;refresh()}
 }
 s.draw(clock,day,quality,manual)
}
let then=0,frames=0,sample=0,fps=0
function frame(ms){
 if(manual)return
 const dt=Math.max(0,(ms-then)/1000);then=ms
 tick(Math.min(dt,.1))
 if(dt>0&&dt<.25){
  frames++;sample+=dt
  if(sample>1.3){
   fps=frames/sample;frames=sample=0
   const goal=innerWidth<720?30:60
   const next=clamp(quality+(fps<goal*.82?-.12:fps>goal*.96?.06:0),.55,1)
   if(quality!==next){quality=next;size()}
  }
 }
 requestAnimationFrame(frame)
}
function step(dt=0){
 if(!Number.isFinite(dt)||dt<0)throw Error('dt debe ser un número de segundos positivo o cero')
 if(firstStep){manual=true;clock=0;quality=1;size();firstStep=false}
 tick(dt)
}
refresh();tick(0)
window.demoAPI={setView:id=>cam.view(id),setOption:option,setTime,setCamera:(pos,target)=>cam.manual(pos,target),build,step,
 setCurve:t=>s.pool.setCurve(clamp(t,0,1)),ripple:(x,z)=>s.pool.ripple({x,z}),
 getState:()=>({options:{...opts},time,day,progress,seconds:clock,position:s.camera.position.toArray(),target:cam.target.toArray(),view:cam.mode,quality,fps,
 items:s.items.map(o=>({kind:o.userData.kind,position:o.position.toArray(),angle:o.rotation.y}))})}
$('#load').hidden=true
if(!manual)requestAnimationFrame(ms=>{then=ms;frame(ms)})
