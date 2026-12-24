import * as T from './vendor/three.js'
import {block} from './ruta.js'
const V=T.Vector3,pi=Math.PI
export async function build(scene,progress,mobile){
 const tx={},models={},loader=new T.TextureLoader(),gltf=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder)
 const files='costa roble roble-n roble-arm cal-n lino-n nogal nogal-n piedra piedra-n piedra-arm deck deck-n'.split(' ')
 const items='sofa pachira planta cojines butaca jarra vaso silla auxiliar'.split(' ')
 let done=0
 await Promise.all([...files.map(async key=>{
  const t=tx[key]=await loader.loadAsync('./assets/'+key+'.webp')
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
  if(!key.includes('-'))t.colorSpace=T.SRGBColorSpace
 }),...items.map(async key=>{
  const root=models[key]=(await gltf.loadAsync('./assets/'+key+'.glb')).scene
  root.traverse(o=>{if(o.isMesh){
   o.castShadow=o.receiveShadow=true
   if(o.material.transparent){o.material.transparent=false;o.material.alphaTest=.42}
  }})
 }),fetch('./assets/costa.bin').then(r=>r.arrayBuffer()).then(buf=>{
  const env=new T.DataTexture(new Uint16Array(buf),512,256,T.RGBAFormat,T.HalfFloatType)
  env.mapping=T.EquirectangularReflectionMapping;env.flipY=true;env.needsUpdate=true
  scene.environment=env
 })].map(p=>p.then(()=>progress(++done/(files.length+items.length+1)))))
 const plinth=new T.Mesh(new T.PlaneGeometry(190,190),new T.MeshBasicMaterial({color:0xe0ded6}))
 plinth.rotation.x=-pi/2;plinth.position.y=-.203;scene.add(plinth)
 const sky=new T.Mesh(new T.SphereGeometry(85,60,32),new T.MeshBasicMaterial({map:tx.costa,side:T.BackSide}))
 sky.rotation.y=-1.04;scene.add(sky)
 // El fondo de estudio rodea la maqueta. En el interior, la costa queda
 // visible a través de los ventanales mientras se levanta la cubierta.
 const studio={value:0}
 sky.material.onBeforeCompile=shader=>{
  shader.uniforms.studio=studio
  shader.fragmentShader='uniform float studio; '+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(.745,.73,.673),studio);
   #include <opaque_fragment>
  `)
 }
 const world=new T.Group();scene.add(world)
 const fixed=new T.Group();world.add(fixed)
 const mat=(color,roughness=.76,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra})
 function repeat(name,u,v){
  let t=tx[name].clone();t.repeat.set(u,v);return t
 }
 function finish(name,color,u=1,v=1,rough=.72,scale=.48){
  const m=mat(color,rough)
  if(tx[name])m.map=repeat(name,u,v)
  m.normalMap=repeat(name+'-n',u,v);m.normalScale.setScalar(scale)
  if(tx[name+'-arm'])m.roughnessMap=m.aoMap=repeat(name+'-arm',u,v)
  return m
 }
 // Trama de algodón con variación de hilo, repetible y sin ruido entre fotogramas.
 tx.lino=canvas(512,512,c=>{
  const data=c.createImageData(512,512)
  let seed=873
  for(let i=0;i<512*512;i++){
   seed=16807*seed%2147483647
   const x=i%512,y=i>>9
   const v=228+(seed%38)-((y%6===0||x%4===0)?24:0)-12*Math.sin(x*1.57+y*1.57)
   data.data.set([v,v,v,255],i*4)
  }
  c.putImageData(data,0,0)
 })
 tx.lino.wrapS=tx.lino.wrapT=T.RepeatWrapping
 const paper=finish('cal',0xfff9ec,3,2),paint=finish('cal',0xfff5e6,4,2),
 wood=finish('nogal',0xd3c2b5,1,1,.56),oak=finish('nogal',0xf3e7d0),slat=finish('nogal',0xe0c4a9,1,2),stone=finish('piedra',0xfff7eb,.43,.43,.46),
 bronze=mat(0xb68b53,.32,.82),iron=mat(0x28251f,.37,.45),dark=mat(0x141818,.3),
 fabric=finish('lino',0xe8dbc4,4,3),rust=finish('lino',0xae4c27,2,2),sage=finish('lino',0x697263,2,2),
 floor=finish('roble',0xffefd7,3.8,3.88,.54,.68),kitchen=finish('nogal',0xc0ad9b,1,1,.57),
 glass=mat(0xb2d9d9,.44,.17,{transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide}),
 rug=finish('lino',0xdac6a7,2.4,1.9,.98,1.3),porcelain=mat(0xfdfaf3,.22),terra=mat(0xa85130),
 tile=finish('piedra',0xdfd5c6,2.4,2.4,.52)
 function add(g,m,x,y,z,act,parent=fixed){
  let o=new T.Mesh(g,m);o.position.set(x,y,z);parent.add(o);o.userData.act=act
  o.castShadow=!m.transparent;o.receiveShadow=true;return o
 }
 function box(x,y,z,w,h,d,m,r=0,a,p){
  return add(r?new T.RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,a,p)
 }
 function cyl(x,y,z,r,h,m,a,p,bot=r){
  return add(new T.CylinderGeometry(r,bot,h,40),m,x,y,z,a,p)
 }
 function oval(x,y,z,w,h,d,m,a,p){
  let o=add(new T.SphereGeometry(1,36,22),m,x,y,z,a,p);o.scale.set(w,h,d);return o
 }
 function group(x,y,z,parent=world,act){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);g.userData.act=act;return g
 }
 function model(key,x,y,z,w,ang=0,p=world,act){
  const o=models[key].clone(),g=group(x,y,z,p,act);g.add(o)
  const bounds=new T.Box3().setFromObject(o),s=bounds.getSize(new V()),c=bounds.getCenter(new V())
  o.position.set(-c.x,-bounds.min.y,-c.z);g.scale.setScalar(w/s.x);g.rotation.y=ang
  g.userData.h=w*s.y/s.x;return g
 }
 function canvas(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const contact=canvas(128,128,(c,w,h)=>{
  const grad=c.createRadialGradient(64,64,2,64,64,64)
  for(const [p,a] of [[0,.78],[.45,.53],[.76,.18],[1,0]])grad.addColorStop(p,'rgba(30,18,8,'+a+')')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 })
 const shade=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,opacity:.78})
 function shadow(x,z,w,d,y=.006){
  let o=add(new T.PlaneGeometry(w,d),shade,x,y,z);o.rotation.x=-pi/2;o.userData.pass=true
 }
 function solid(x,z,w,d,y){block(x,z,w,d);shadow(x,z,w*1.6+.3,d*1.65+.32,y)}
 // Luz indirecta de proximidad en las juntas y bajo el mobiliario.
 const edge=canvas(16,128,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h)
  for(let i=0;i<16;i++)grad.addColorStop(i/15,'rgba(45,28,12,'+(.34*(1-i/15)**3)+')')
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 })
 const ao=new T.MeshBasicMaterial({map:edge,transparent:true,depthWrite:false,side:T.DoubleSide})
 function wall(x,z,w,d){
  box(x,1.43,z,w,2.86,d,paint,0,'pared')
  box(x,.052,z,w+.032,.104,d+.032,paper,0,'pared')
  block(x,z,w,d)
  const along=w>d, l=Math.max(w,d)
  for(const sign of [-1,1]){
   const g=group(x,0,z,fixed);g.rotation.y=(along?0:pi/2)+(sign>0?0:pi)
   if(z===2.8&&sign>0||z===-6.85&&sign<0||x===4.7&&sign>0||x===-4.7&&sign<0)continue
   const f=Math.min(w,d)/2
   add(new T.PlaneGeometry(l,.56),ao,0,.002,f+.28,null,g).rotation.x=pi/2
   add(new T.PlaneGeometry(l,.5),ao,0,2.56,f+.003,null,g)
   add(new T.PlaneGeometry(l,.28),ao,0,.245,f+.003,null,g).rotation.z=pi
  }
 }
 box(0,-.099,-2.025,9.54,.19,9.79,floor,0,'suelo')
 box(2.91,-.007,-4.825,3.58,.015,4.05,tile,0,'suelo')
 box(-5.975,-.099,0,2.55,.19,5.6,finish('deck',0xd8b18d,1.2,2.4),0,'suelo')
 const roof=box(0,2.9,-2.025,9.54,.18,9.79,paper,0,'pared',world)
 wall(0,-6.85,9.54,.14);wall(0,2.8,9.54,.14);wall(4.7,-2.025,.14,9.65)
 wall(1.12,-4.825,.14,4.05)
 for(const [a,b] of [[-4.7,-.56],[.56,1.6],[2.7,4.7]])wall((a+b)/2,-2.8,b-a,.14)
 for(const [a,b] of [[-6.85,-6.38],[-3.39,-2.28],[2.28,2.8]])wall(-4.7,(a+b)/2,.14,b-a)
 const doors=[],curtains=[]
 function slider(name,x,z,width,direction,outer=false){
  const g=group(x,0,z,world,name);if(outer)g.rotation.y=pi/2
  const leaf=group(0,0,0,g)
  const h=outer?2.59:2.37,l=width/2
  box(0,(2.86+h)/2,0,width,2.86-h,.14,paint,0,'pared',g)
  for(const i of [-1,1])box(i*l,h/2,0,.048,h,.19,outer?iron:oak,0,name,g)
  box(0,h,0,width,.048,.19,outer?iron:oak,0,name,g)
  box(0,h/2,0,width,h-.03,.048,outer?glass:oak,.008,name,leaf)
  box(-direction*(l-.09),1.08,0,.036,.31,.078,iron,.008,name,leaf)
  if(!outer)box(direction*(l-.033),1.08,.088,.055,.285,.044,iron,.008,name,g)
  if(outer)for(const i of [-1,1])box(i*l,h/2,0,.044,h,.055,iron,0,name,leaf)
  doors.push({name,x,z,l,leaf,outer,direction,open:outer?1:0,target:outer?1:0})
 }
 slider('dormitorio',0,-2.8,1.12,-1);slider('bano',2.15,-2.8,1.1,1);slider('terraza',-4.7,0,1.5,1,true)
 for(const sign of [-1,1]){
  const z=sign*1.515
  box(-4.75,1.29,z,.012,2.58,1.53,glass,0,'terraza')
  box(-4.75,1.29,sign*2.26,.09,2.58,.058,iron)
  box(-4.7,2.725,z,.14,.27,1.53,paint,0,'pared')
  block(-4.7,z,.14,1.53)
 }
 block(-4.7,-4.89,.14,3.01)
 box(-4.7,.32,-4.89,.14,.64,3.01,paint,0,'pared')
 box(-4.7,2.72,-4.89,.14,.28,3.01,paint,0,'pared')
 box(-4.7,1.6,-4.89,.01,1.94,3.01,glass)
 for(const z of [-6.36,-4.89,-3.42])box(-4.7,1.61,z,.08,1.94,.04,iron)
 for(const y of [.65,2.57])box(-4.7,y,-4.89,.19,.06,3.01,iron)
 for(const [name,z,w] of [['cortinas',0,4.56],['visillos',-4.89,3.01]]){
  const parts=[]
  for(const side of [-1,1]){
   const geo=new T.PlaneGeometry(1,2.74,140,12),pos=geo.attributes.position
   for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)+.5,v=pos.getY(i)
    pos.setXYZ(i,.081*Math.sin(u*19*pi+v*.16)+.014*Math.cos(u*39*pi),v+.009*Math.sin(u*44),side*u)
   }
   geo.computeVertexNormals()
   const linen=finish('lino',0xfff7e6,2,4);linen.side=T.DoubleSide
   const o=add(geo,linen,-4.48,1.405,z-side*w/2,name,world);parts.push(o)
  }
  curtains.push({name,parts,w,open:1,target:1})
 }
 // Terraza y barandilla.
 for(const side of [-1,1]){
  const z=side*2.76
  box(-5.98,.49,z,2.56,.98,.12,paper);block(-5.98,z,2.56,.12)
  box(-5.98,1,z,2.56,.045,.16,stone)
 }
 block(-7.23,0,.08,5.6)
 box(-7.23,.54,0,.028,1.08,5.55,glass)
 box(-7.23,1.085,0,.048,.032,5.55,iron)
 for(let z=-2.7;z<2.8;z+=1.35)box(-7.23,.54,z,.04,1.08,.04,iron)
 function tree(x,z,size){
  cyl(x,.21*size,z,.235*size,.42*size,stone,null,fixed,.19*size)
  cyl(x,.42*size,z,.216*size,.012,mat(0x39271a))
  model('pachira',x,.36*size,z,1.19*size)
  solid(x,z,.44*size,.44*size)
 }
 tree(-4.02,-1.84,.93);tree(-6.62,-2.08,1.22);tree(-5.29,2.15,.88)
 model('silla',-6.48,.01,1.81,.81,pi-.32);solid(-6.48,1.81,.84,.96)
 model('auxiliar',-6.35,0,.64,.5);solid(-6.35,.64,.5,.5)
 model('jarra',-6.35,.501,.64,.16)
 function art(x,y,z,w,h,accent=false){
  box(x,y,z,w+.05,h+.05,.052,wood,.008)
  const map=canvas(1100,900,(c,W,H)=>{
   c.fillStyle='#efe4d0';c.fillRect(0,0,W,H)
   function disc(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
   disc(740,223,142,accent?'#b18d5c':'#bc5127')
   c.fillStyle=accent?'#996349':'#c89668';c.beginPath();c.moveTo(0,155);c.bezierCurveTo(560,210,310,687,1100,500);c.lineTo(1100,900);c.lineTo(0,900);c.fill()
   c.fillStyle=accent?'#2f504e':'#262e28';c.beginPath();c.moveTo(1100,362);c.bezierCurveTo(550,340,805,825,0,654);c.lineTo(0,900);c.lineTo(1100,900);c.fill()
   c.strokeStyle='#ffedcd';c.lineWidth=2
   for(let i=0;i<16;i++){c.beginPath();c.moveTo(0,410+i*10);c.bezierCurveTo(500,350,380,1020,1100,640+i*10);c.stroke()}
   let s=17
   for(let i=0;i<90000;i++){s=s*16807%2147483647;c.fillStyle=i%2?'#ffffff1a':'#180a0414';c.fillRect(s%W,(s>>10)%H,2,2)}
  })
  add(new T.PlaneGeometry(w,h),mat(0xffffff,.85,0,{map}),x,y,z+.028)
 }
 art(-2.27,1.76,-2.689,1.63,1.2)
 box(-.97,1.4,-2.702,.74,2.8,.047,wood)
 for(let i=0;i<15;i++)box(-1.32+i*.05,1.4,-2.664,.032,2.8,.051,slat,.003)
 function carpet(x,z,w,d){
  box(x,.006,z,w,.017,d,rug,.008,'suelo')
  for(const s of [-1,1])for(const offset of [.055,.08,.134])box(x,.015,z+s*(d/2-offset),w,.001,.009,wood,0,'suelo')
 }
 carpet(-2.17,-.71,3.32,2.69)
 // Dos paños cosidos. El relleno se comprime en los bordes y los pliegues
 // nacen en la costura, con ligeras variaciones según la posición.
 function cushion(x,y,z,w,h,d,m,parent=fixed){
  const g=group(x,y,z,parent),count=mobile?24:36
  const corner=(u,v)=>new V(u*w*(.451+.049*v*v),v*h*(.448+.052*u*u),
   .017*Math.cos(4*u+x)*v+.011*Math.sin(6*v+2*x)*u+.028*u*v)
  for(const s of [-1,1]){
   const plane=new T.PlaneGeometry(2,2,count,count),pos=plane.attributes.position
   for(let i=0;i<pos.count;i++){
    let u=s*pos.getX(i),v=pos.getY(i)
    const p=corner(u,v),k=Math.max(0,(1-u*u)*(1-v*v))
    const fold=Math.sin(u*19-v*5+x)*Math.cos(31*u+v*7)+Math.sin(26*v+x*3+u*4)*Math.cos(19*v)
    p.z+=s*d*.5*k**.39*(1+.122*fold*(1-k))
    pos.setXYZ(i,p.x,p.y,p.z)
   }
   plane.computeVertexNormals()
   add(plane,m,0,0,0,null,g)
  }
  const points=[]
  for(const s of [1,-1]){
   for(let i=0;i<12;i++)points.push(corner(s*(i/6-1),-s))
   for(let i=0;i<12;i++)points.push(corner(s,s*(i/6-1)))
  }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(points,true),64,.003,5,true),m,0,0,0,null,g)
  return g
 }
 const sofas=[],covers=[]
 for(let k=0;k<3;k++){
  const g=group(-2.25,.017,-2.075,world,'sofa')
  sofas.push(g)
  const cover=finish('lino',0xe7d9bb,3,2,.94,.85)
  covers.push(cover)
  if(k===2){
   const o=model('sofa',0,0,0,2.68,0,g)
   o.traverse(child=>{if(child.isMesh)child.material=cover})
  }else{
   const curved=k===1,n=curved?3:2
   box(0,.122,0,2.5,.165,.876,wood,.045,null,g)
   box(0,.253,0,2.65,.235,.985,cover,.105,null,g)
   for(let i=0;i<n;i++){
    const width=2.21/n,cx=(i-(n-1)/2)*width
    box(cx,.418,0,width-.006,.25,.978,cover,.102,null,g)
    let o=box(cx,.705,-.326,width-.006,.606,.35,cover,.155,null,g);o.rotation.x=-.14
   }
   for(let s of [-1,1]){
    box(s*1.226,.46,0,.265,.59,1,cover,.13,null,g)
    if(curved)for(let i=0;i<4;i++)box(s*(.19+i*.29),.72,-.188,.288,.55,.207,cover,.115,null,g)
   }
   if(curved)box(-.74,.346,.81,.94,.394,.84,cover,.14,null,g)
   for(const [x,m,ang] of [[-.87,rust,-.27],[.86,sage,.28],[-.56,fabric,.15]]){
    const pillow=cushion(x,.727,x===-.56?.19:.055,.513,.507,.255,m,g)
    pillow.rotation.set(-.31,-ang,ang)
   }
  }
  g.visible=!k
 }
 solid(-2.25,-2.075,2.68,1.02,.022)
 block(-2.99,-1.13,.97,.72)
 // Mesa baja de travertino, libros y cerámica.
 function books(x,y,z){
  for(let i=0;i<3;i++)box(x,y+.019+i*.036,z,.293,.036,.205,[dark,terra,paper][i],.004).rotation.y=i*.14
  const cover=canvas(512,348,(c,w,h)=>{c.fillStyle="#ede5d7";c.fillRect(0,0,w,h);c.fillStyle="#222821";c.font="76px Georgia";c.fillText("Materia",27,88);c.fillStyle="#ab532c";c.fillRect(28,114,456,210);c.fillStyle="#e0b98e";c.beginPath();c.arc(254,218,87,0,2*pi);c.fill()})
  add(new T.PlaneGeometry(.288,.201),mat(0xffffff,.8,0,{map:cover}),x,y+.11,z).rotation.set(-pi/2,.28,0,"YXZ")
 }
 const cx=-1.98,cz=-.313
 cyl(cx,.205,cz,.304,.38,wood,null,fixed,.395)
 cyl(cx,.421,cz,.562,.076,stone)
 cyl(cx,.381,cz,.545,.015,bronze)
 solid(cx,cz,1.08,1.08,.021);books(cx+.195,.46,cz+.045)
 model('vaso',cx-.19,.46,cz-.13,.149)
 for(let i=0;i<5;i++){
  const a=i*2.39,k=.16+.03*(i%3)
  const p=new V(cx-.19,.738,cz-.13),v=new V(k*Math.sin(a),.35+.09*Math.sin(i),k*Math.cos(a))
  const center=p.clone().addScaledVector(v,.5)
  const stem=cyl(center.x,center.y,center.z,.0058,v.length(),iron)
  stem.quaternion.setFromUnitVectors(new V(0,1,0),v.clone().normalize())
  for(let j=0;j<5;j++){
   const q=p.clone().addScaledVector(v,.31+j*.17)
   const leaf=oval(q.x,q.y,q.z,.023,.041,.008,sage)
   leaf.rotation.set(.39,a,(j%2?1:-1)*.86)
  }
 }
 cyl(cx-.158,.502,cz+.114,.088,.084,terra,null,fixed,.048)
 shadow(cx+.19,cz,.59,.48,.462);shadow(cx-.19,cz-.13,.29,.26,.462)
 model('butaca',-3.57,.018,.92,.797,pi*.74);solid(-3.57,.92,.86,.89,.022)
 cyl(-.626,.267,-1.94,.223,.534,wood,null,fixed,.17)
 cyl(-.626,.548,-1.94,.29,.04,oak);solid(-.626,-1.94,.48,.48)
 const screen=tx.costa.clone();screen.repeat.set(.251,.28);screen.offset.set(.12,.344)
 const tv=mat(0x141618,.16,.48)
 box(-2.16,1.346,2.65,1.935,1.112,.061,iron,.019,'tv')
 box(-2.16,1.346,2.614,1.9,1.073,.017,tv,.008,'tv')
 box(-2.16,.33,2.47,2.96,.4,.479,wood,.018);solid(-2.16,2.47,2.96,.48)
 for(let i=0;i<4;i++)box(-3.261+i*.736,.33,2.217,.727,.38,.032,oak,.008)
 books(-1.08,.53,2.43);model('planta',-3.32,.53,2.44,.48)

 // Cocina
 const led=mat(0xffe6bf,.4,0,{emissive:0xffd09a,emissiveIntensity:1.55})
 const cook=(x,y,z,w,h,d,m=kitchen,r=.005)=>box(x,y,z,w,h,d,m,r,'cocina')
 solid(4.294,0,.68,5.46);cook(4.33,.46,0,.56,.91,5.44,iron)
 for(let i=0;i<8;i++){
  const z=-2.38+i*.68
  if(i===0||i===7){
   cook(4.311,1.365,z,.638,2.724,.673)
   cook(3.975,1.25,z,.033,.82,.018,bronze)
   if(!i)for(let y of [1.32,1.96]){
    cook(3.971,y,z,.04,.62,.635,dark)
    cook(3.942,y+.17,z,.05,.024,.5,bronze)
    for(const s of [-1,1])cook(3.94,y+.244,z+.19*s,.021,.034,.034,bronze)
   }
  }else{
   for(let j=0;j<3;j++)cook(4.018,.224+j*.265,z,.071,.256,.671)
   cook(4.433,2.197,z,.39,1.105,.671)
   box(4.413,1.632,z,.243,.027,.67,led,0,"encimera")
  }
 }
 cook(4.291,.907,0,.687,.068,4.08,stone)
 cook(4.62,1.3,0,.028,.76,4.08,stone)
 cook(4.269,.945,.84,.425,.012,.738,iron)
 function tap(x,y,z){
  cyl(x,y+.144,z,.018,.288,bronze);cyl(x-.091,y+.281,z,.018,.209,bronze).rotation.z=pi/2
  cyl(x-.183,y+.247,z,.018,.087,bronze)
 }
 tap(4.54,.945,.85)
 model('jarra',4.26,.945,-1.62,.24);model('planta',4.31,.945,1.63,.43)
 for(let i=0;i<3;i++)cyl(4.38,1.061,-.946+i*.21,.076,.24,porcelain,'cocina')
 solid(2.44,-.163,1.004,2.215)
 cook(2.44,.465,-.163,.922,.879,2.125)
 for(let i=0;i<39;i++)cook(1.967,.493,-1.162+i*.0525,.032,.783,.038)
 cook(2.44,.929,-.163,1.065,.09,2.255,stone)
 for(let s of [-1,1])cook(2.44,.462,-.163+s*1.092,1.063,.923,.073,stone)
 cook(2.52,.977,-.574,.55,.013,.838,dark)
 cyl(2.415,1.05,.49,.213,.141,oak,'cocina',fixed,.082)
 for(const [x,z] of [[2.4,.56],[2.46,.414],[2.324,.46],[2.42,.49]])oval(x,z===.49?1.241:1.133,z,.078,.073,.078,mat(0xe59731),'cocina')
 for(let z of [-.737,.376]){
  solid(1.623,z,.4,.4)
  cyl(1.623,.642,z,.216,.073,wood)
  for(const s of [-1,1])for(const t of [-1,1])cyl(1.623+s*.119,.31,z+t*.119,.017,.62,iron)
 }
 box(1.88,1.38,2.64,4.98,2.76,.18,oak)
 block(1.88,2.64,4.98,.18)
 for(let i=0;i<8;i++)box(-.566+i*.69,1.38,2.539,.012,2.76,.012,wood)
 // Dormitorio
 carpet(-2.234,-5.17,3.151,2.572)
 box(-2.25,.737,-6.635,4.363,1.474,.214,wood,.023)
 box(-2.25,.791,-6.479,2.123,1.189,.177,fabric,.075)
 art(-2.25,2.031,-6.738,1.19,.832,true)
 box(-2.25,.221,-5.383,1.946,.377,2.214,wood,.065)
 box(-2.25,.503,-5.383,1.952,.35,2.208,paper,.127)
 solid(-2.25,-5.42,2.054,2.472,.022)
 box(-2.25,.654,-5.059,2.047,.232,1.712,fabric,.11)
 box(-2.25,.779,-5.728,2.04,.138,.34,paper,.064)
 box(-2.25,.769,-4.58,2.09,.109,.673,sage,.053)
 for(let i=0;i<19;i++)box(-3.195+i*.105,.78,-4.24,.018,.02,.08,sage,.008)
 for(const s of [-1,1]){
  const x=-2.25+s*1.491
  box(x,.365,-6.18,.715,.38,.555,oak,.016)
  box(x,.367,-5.896,.665,.31,.023,wood,.008)
  cyl(x,.39,-5.862,.027,.059,bronze).rotation.x=pi/2
  solid(x,-6.18,.71,.55,.022)
  box(-2.25+s*.47,.762,-6.136,.915,.285,.515,paper,.132).rotation.x=.26
  cushion(-2.25+s*.414,.93,-5.959,.799,.472,.279,s===1?fabric:rust).rotation.x=-.41
 }
 model('cojines',-2.27,.802,-5.873,.806,pi)
 for(let i=0;i<4;i++){
  const z=-6.325+i*.651
  box(.784,1.39,z,.52,2.78,.642,oak,.006)
  box(.498,1.19,z-.23,.037,.794,.02,bronze)
 }
 block(.784,-5.35,.52,2.63)
 model('planta',-4.075,.017,-3.513,.846);solid(-4.075,-3.513,.38,.41)
 // Baño con espejo plano y ducha de cristal
 for(let i=0;i<5;i++)for(let j=0;j<4;j++)box(1.536+i*.688,.35+j*.703,-6.766,.684,.699,.026,tile,0,'pared')
 box(4.607,1.399,-4.78,.039,2.8,3.84,tile,0,'pared')
 box(4.25,.552,-4.68,.64,.501,1.881,oak,.022)
 box(4.25,.829,-4.68,.709,.073,1.92,stone,.022)
 solid(4.25,-4.68,.72,1.915)
 for(let i=0;i<31;i++)box(3.925,.556,-5.582+i*.06,.039,.452,.044,wood,.007)
 cyl(4.218,.951,-4.798,.283,.18,porcelain,null,fixed,.207)
 cyl(4.218,1.042,-4.798,.239,.002,stone)
 tap(4.46,.862,-4.967)
 model('planta',4.258,.87,-4.042,.403);model('vaso',4.215,.87,-5.433,.128)
 cyl(4.537,1.711,-4.8,.584,.059,bronze).rotation.z=pi/2
 const mirror=new T.Reflector(new T.CircleGeometry(.554,64),{textureWidth:mobile?384:768,textureHeight:mobile?384:768,color:0xdfdfdf,clipBias:.001})
 mirror.position.set(4.504,1.711,-4.8);mirror.rotation.y=-pi/2;world.add(mirror)
 box(2.887,.052,-6.299,3.377,.108,.889,stone,.029);block(2.89,-6.291,3.39,.9)
 box(3.382,1.115,-5.826,2.351,2.229,.028,mat(0xacc4c4,.44,.14,{transparent:true,opacity:.088,depthWrite:false}))
 for(let x of [2.208,4.557])box(x,1.115,-5.827,.026,2.23,.045,bronze)
 box(3.382,2.224,-5.826,2.351,.026,.045,bronze)
 cyl(3.43,1.627,-6.68,.018,1.218,bronze)
 cyl(3.43,2.223,-6.468,.018,.449,bronze).rotation.x=pi/2
 cyl(3.43,2.164,-6.284,.181,.076,bronze)
 cyl(3.43,1.04,-6.63,.051,.365,bronze).rotation.z=pi/2
 box(1.297,.539,-4.944,.207,1.074,.796,stone,.013)
 oval(1.636,.309,-4.944,.371,.181,.223,porcelain)
 oval(1.636,.471,-4.944,.376,.046,.224,porcelain)
 box(1.72,.181,-4.944,.331,.312,.311,porcelain,.113);solid(1.636,-4.944,.884,.563)
 box(1.408,.868,-4.944,.02,.121,.238,bronze)
 box(2.89,.008,-4.65,.719,.02,1.35,rug,.01,'suelo')
 // Luminarias. Un grupo por interruptor y una esfera de luz por punto.
 const strip=new T.PointLight(0xffd9aa,0,2.16,1.54)
 strip.position.set(4.253,1.42,0);scene.add(strip)
 const lamps=[{id:"encimera",m:led,light:strip,power:1.62,manual:null}]
 function lamp(id,x,y,z,r,power,kind='globo'){
  const m=mat(0xfff4da,.82,0,{emissive:0xffc583})
  const light=new T.PointLight(0xffc182,0,4.85,1.65)
  light.position.set(x,y-.05,z);scene.add(light)
  const l={id,m,light,power,manual:null,level:0};lamps.push(l)
  if(kind==='mesa'){
   cyl(x,y-.224,z,.022,.434,bronze,id);cyl(x,y-.423,z,.111,.038,bronze,id)
   cyl(x,y,z,r*.65,.23,m,id,fixed,r)
  }else if(kind==='aplique'){
   oval(x,y,z,r,r,r,m,id);cyl(x+.104,y,z,.057,.224,bronze,id).rotation.z=pi/2
  }else{
   cyl(x,(2.81+y)/2,z,.008,2.81-y,iron,id)
   cyl(x,2.796,z,.084,.047,iron,id)
   cyl(x,y+r*.71,z,r*.187,.081,bronze,id)
   oval(x,y,z,r,r*.75,r,m,id)
   if(kind==='papel'){
    for(let i=-9;i<=9;i++){
     const a=i/10
     add(new T.TorusGeometry(r*Math.sqrt(1-a*a)+.001,.0021,5,52),oak,x,y+r*.75*a,z,id).rotation.x=pi/2
    }
   }
  }
 }
 lamp('salon',-2.12,2.233,-.553,.394,4.4,'papel')
 lamp('lectura',-.626,1.01,-1.94,.199,1.93,'mesa')
 lamp('isla1',2.44,1.924,-.716,.199,2.7)
 lamp('isla2',2.44,1.924,.377,.199,2.7)
 lamp('mesilla1',-3.74,1.008,-6.18,.187,2.54,'mesa')
 lamp('mesilla2',-.76,1.008,-6.18,.187,2.54,'mesa')
 lamp('espejo',4.312,1.787,-4.04,.113,2.7,'aplique')
 lamp('exterior',-4.91,1.913,2.52,.133,2.7,'aplique')
 // Agrupación estática por material y acción para reducir llamadas a WebGL.
 fixed.updateMatrixWorld(true)
 const batches=new Map()
 fixed.traverse(o=>{
  if(!o.isMesh)return
  const key=o.material.uuid+':'+(o.userData.act||'')
  if(!batches.has(key))batches.set(key,{m:o.material,a:o.userData.act,gs:[]})
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry
  g.applyMatrix4(o.matrixWorld);batches.get(key).gs.push(g)
 })
 fixed.clear()
 for(const {m,a,gs} of batches.values()){
  const o=add(T.mergeGeometries(gs),m,0,0,0,a)
  if(m===ao||m===shade)o.userData.pass=true
  if(m.transparent)o.receiveShadow=false
 }
 const hemi=new T.HemisphereLight(0xfff6e8,0xffeddb,1.25),sun=new T.DirectionalLight(0xffe5bf,4)
 scene.add(hemi,sun,sun.target)
 sun.target.position.set(-1.3,.22,-1.9);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-5.5,top:5.5,near:.1,far:32})
 sun.shadow.mapSize.setScalar(mobile?1024:2048);sun.shadow.bias=-.00016;sun.shadow.normalBias=.012;sun.shadow.radius=mobile?2.2:3.2
 const colors=['#ddd1bd','#9aad98','#c9774e','#626c7c','#ded0b6']
 const state={sofa:0,tela:0,pared:0,suelo:0,cocina:0,tv:false}
 function style(id,i){
  if(id==='sofa')sofas.forEach((g,j)=>g.visible=j===i)
  if(id==='tela')covers.forEach(m=>{m.color.set(colors[i]);m.normalScale.setScalar([.65,1.28,1.9,.45,1.55][i]);m.map.repeat.setScalar([1.2,.89,.64,2,1.4][i]);m.normalMap.repeat.setScalar([4,2,2.6,4.5,1.7][i])})
  if(id==='pared')paint.color.set(['#fff5e6','#bcc5ac','#c68c71','#a2b3bb'][i])
  if(id==='suelo'){
   floor.color.set(['#ffefd7','#997251','#fff8ef'][i])
   const name=i===2?'piedra':'roble'
   for(let [k,s] of [['map',''],['normalMap','-n'],['roughnessMap','-arm']]){
    floor[k].source=tx[name+s].source;floor[k].needsUpdate=true
   }
  }
  if(id==='cocina')kitchen.color.set(['#c0ad9b','#c2d6ad','#fff6df','#393f44'][i])
  if(id==='tv'){
   tv.emissive.set(i?0xffffff:0);tv.emissiveMap=i?screen:null;tv.needsUpdate=true
  }
  state[id]=i
 }
 style('tela',0)
 const color=(out,a,b,c,t)=>out.set(t<1?a:b).lerp(new T.Color(t<1?b:c),t%1||Number(t===2))
 const lerp=(a,b,c,t)=>t<1?a+(b-a)*t:b+(c-b)*(t-1)
 function lighting(t,orbit,renderer){
  const at=(a,b,c)=>lerp(a,b,c,t)
  studio.value=T.MathUtils.smoothstep(orbit,.015,.142)
  plinth.visible=orbit>.15
  roof.visible=orbit<.45
  roof.position.y=2.9+Math.max(0,orbit-.045)**2*160
  mirror.visible=orbit<.01
  color(sky.material.color,0xffffff,0xffb682,0x405895,t).multiplyScalar(at(2.32,1.62,.41))
  color(hemi.color,0xfff8ec,0xffd8bb,0xb8ceff,t)
  hemi.intensity=at(.97,.74,.24)+orbit*.55
  scene.environmentIntensity=at(.54,.29,.098)
  renderer.toneMappingExposure=at(1.12,1.06,1.04)
  sun.position.set(-12,at(5.75,2.39,6),at(4.56,1.34,-3))
  color(sun.color,0xffe5b7,0xff9d50,0x90b0ff,t)
  sun.intensity=at(3.83,4.52,.34)
  for(const l of lamps){
   const f=l.manual??at(l.id==='lectura'?.46:l.id==='encimera'||l.id==='espejo'?.69:.06,.65,1)
   l.light.intensity=f*l.power;l.m.emissiveIntensity=f*1.83
  }
 }
 return {state,style,lamps,doors,curtains,lighting,world,mirror,roof}
}
