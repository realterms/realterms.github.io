import * as T from './vendor/three.js'
import {HDRLoader} from './vendor/HDRLoader.js'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
import {mergeGeometries} from './vendor/BufferGeometryUtils.js'
import {makeWater} from './water.js'
import {facade} from './glass.js'
import {embers} from './fire.js'
import {landscape} from './plants.js'
const V=T.Vector3, PI=Math.PI, clamp=T.MathUtils.clamp
export async function makeScene(canvas,opts,progress){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.045,240)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.toneMapping=T.ACESFilmicToneMapping
 const textures={},plants={},loader=new T.TextureLoader()
 let done=0
 const loaded=()=>progress(++done/24)
 const jobs=[]
 for(const n of ['cesped','piedra','teca','losa','grava']){
  for(const k of n==='grava'?['diff']:['diff','nor_gl','arm']){
   jobs.push(loader.loadAsync('./assets/'+n+'-'+k+'.webp').then(t=>{
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
    if(k==='diff')t.colorSpace=T.SRGBColorSpace
    textures[n+k]=t;loaded()
   }))
  }
 }
 for(const n of ['seto','helecho','flor','matojo','mata']){
  jobs.push(loader.loadAsync('./assets/'+n+'.webp').then(t=>{
   t.flipY=false;t.colorSpace=T.SRGBColorSpace;textures[n]=t;loaded()
  }))
  jobs.push(fetch('./assets/'+n+'.bin').then(r=>r.arrayBuffer()).then(buf=>{
   const geo=new T.BufferGeometry(),len=new Uint32Array(buf,0,1)[0]
   let offset=4
   for(const [a,w] of [['position',3],['normal',3],['uv',2]]){
    geo.setAttribute(a,new T.BufferAttribute(new Float32Array(buf,offset,len*w),w));offset+=len*w*4
   }
   geo.setIndex(new T.BufferAttribute(new Uint16Array(buf,offset),1))
   if(n==='seto')geo.applyQuaternion(new T.Quaternion(.08359,-.74663,.26228,.60561).normalize())
   if(n==='flor')geo.applyQuaternion(new T.Quaternion(-.15081,.44641,.03452,.88135).normalize())
   geo.computeBoundingBox();const c=geo.boundingBox.getCenter(new V())
   geo.translate(-c.x,-geo.boundingBox.min.y,-c.z);plants[n]=geo;loaded()
  }))
 }
 jobs.push(new HDRLoader().loadAsync('./assets/cielo.hdr').then(t=>{
  t.mapping=T.EquirectangularReflectionMapping;scene.environment=t;loaded()
 }))
 await Promise.all(jobs)
 const sun=new T.DirectionalLight(0xffebce,3),skyLight=new T.HemisphereLight(0xdbedff,0xd1ae87,.55)
 scene.add(sun,skyLight);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:15,bottom:-15,near:.5,far:78})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(innerWidth<680?1536:3072,innerWidth<680?1536:3072)
 sun.shadow.bias=-.00015;sun.shadow.normalBias=.018;sun.shadow.radius=3
 const clock={value:0},night={value:0},dusk={value:0}
 const sky=new T.Mesh(new T.SphereGeometry(160,48,20),new T.ShaderMaterial({
  uniforms:{hdr:{value:scene.environment},night,dusk},side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D hdr;uniform float night,dusk;varying vec3 dir;
  void main(){vec3 v=normalize(dir);float h=max(0.,v.y);
  vec2 uv=vec2(atan(v.z,v.x)*.159155+.5,asin(h)*.31831+.5);
  vec3 clouds=texture2D(hdr,uv).rgb;
  vec3 c=mix(vec3(1.,1.15,1.32),vec3(.11,.47,.9),smoothstep(.0,.48,h))*.64+clouds*.42;
  vec3 eve=mix(vec3(2.,.68,.22),vec3(.11,.16,.34),smoothstep(0.,.42,h))+clouds*.12;
  c=mix(c,eve,dusk);
  c=mix(c,mix(vec3(.051,.092,.19),vec3(.002,.006,.029),smoothstep(0.,.48,h))+clouds*.012,night);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
 }))
 scene.add(sky)
 scene.fog=new T.FogExp2(0xe1ecf5,.013)
 const stages=[]
 function group(parent,x=0,y=0,z=0,rot=0){
  const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;parent.add(g);return g
 }
 function stage(start,end){
  const g=group(scene);stages.push({g,start,end});return g
 }
 function standard(color,opt={}){return new T.MeshStandardMaterial({color,roughness:.78,...opt})}
 function pbr(n,tint,normal=.45){
  const m=standard(tint,{map:textures[n+'diff']})
  if(n!=='grava')Object.assign(m,{normalMap:textures[n+'nor_gl'],normalScale:new T.Vector2(normal,normal),aoMap:textures[n+'arm'],roughnessMap:textures[n+'arm'],roughness:1})
  return m
 }
 const white=standard(0xfaf5e9),black=standard(0x282e2d,{metalness:.42,roughness:.39}),
 bronze=standard(0x71503a),wood=pbr('teca',0xffca91),stone=pbr('piedra',0xead8be),
 plaster=standard(0xdacdb9),linen=standard(0xfff2d9),cloth=standard(0xb2b09a),accent=standard(0xa56638),
 lamp=standard(0xfff4dd,{emissive:0xffae51}),metal=standard(0xa7a7a5,{metalness:.83,roughness:.26}),
 
 pane=standard(0x292f2d,{emissive:0xffad5a}),soil=pbr('grava',0xd1aa83)
 const pavement=[pbr('losa',0xfff3e5,.25),pbr('teca',0xffd5a3),pbr('losa',0x777e81)]
 const greens=pbr('cesped',0x76bd55,.3)
 function mesh(g,geo,m,x=0,y=0,z=0,shadow=true){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=true;g.add(o);return o
 }
 function box(g,m,x,y,z,w,h,d,r=0,scale=0){
  const geo=r?new RoundedBoxGeometry(w,h,d,2,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d)
  if(scale){
   const {uv,position:p,normal:n}=geo.attributes
   for(let i=0;i<uv.count;i++){
    const u=Math.abs(n.getX(i))>.7?p.getZ(i):p.getX(i),v=Math.abs(n.getY(i))>.7?-p.getZ(i):p.getY(i)
    if(m===wood&&h>w&&h>d)uv.setXY(i,(v+y)/scale,(u+x)/scale)
    else uv.setXY(i,(u+x)/scale,(v+(Math.abs(n.getY(i))>.7?-z:y))/scale)
   }
  }
  return mesh(g,geo,m,x,y,z)
 }
 function cylinder(g,m,x,y,z,r,h,b=r,steps=24){return mesh(g,new T.CylinderGeometry(r,b,h,steps),m,x,y,z)}
 function slab(g,m,x,y,z,w,d,scale=3){
  const geo=new T.PlaneGeometry(w,d).rotateX(-PI/2)
  const {uv}=geo.attributes
  for(let i=0;i<4;i++)uv.setXY(i,((uv.getX(i)-.5)*w+x)/scale,((uv.getY(i)-.5)*d-z)/scale)
  return mesh(g,geo,m,x,y,z,false)
 }
 // Consolidar los elementos fijos por material en coordenadas locales.
 function batch(g){
  g.updateWorldMatrix(true,true)
  const inv=g.matrixWorld.clone().invert(),byMat=new Map()
  g.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.material.transparent)return
   if(!byMat.has(o.material))byMat.set(o.material,[])
   byMat.get(o.material).push(o)
  })
  for(const [m,objects] of byMat){
   if(objects.length<2)continue
   const geos=objects.map(o=>{
    const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
    a.applyMatrix4(inv.clone().multiply(o.matrixWorld));o.removeFromParent();o.geometry.dispose();return a
   })
   mesh(g,mergeGeometries(geos),m)
   geos.forEach(a=>a.dispose())
  }
 }
 function radial(stops){
  const c=document.createElement('canvas');c.width=c.height=128
  const ctx=c.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
  for(const [v,col] of stops)grad.addColorStop(v,col)
  ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
 }
 const shade=new T.MeshBasicMaterial({map:radial([[0,'#000b'],[.47,'#0007'],[1,'#0000']]),transparent:true,depthWrite:false,opacity:.7})
 const halo=new T.MeshBasicMaterial({map:radial([[0,'#fff'],[.21,'#fffa'],[1,'#fff0']]),transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:0xffa43f})
 function ao(g,x,z,w,d,y=.023){return mesh(g,new T.PlaneGeometry(w,d).rotateX(-PI/2),shade,x,y,z,false)}
 function glow(g,x,y,z,w,d){return mesh(g,new T.PlaneGeometry(w,d).rotateX(-PI/2),halo,x,y,z,false)}
 function glowWall(g,x,y,z,w,h){mesh(g,new T.PlaneGeometry(w,h),halo,x,y,z,false)}
 const base=group(scene),yard=stage(.02,.23),house=stage(.09,.43),upper=stage(.28,.55),deck=stage(.17,.39),
 perg=stage(.47,.75),kitchen=stage(.49,.72),lounge=stage(.58,.85),lights=stage(.78,1)
 slab(base,soil,0,-.055,0,180,180,4)
 // Replanteo temporal. La cal y el cordel coinciden con la piscina de la propuesta.
 const plot=group(base,0,-.054,1.15),red=standard(0xff4412),line=standard(0xffe682,{emissive:0x704108})
 const mark=document.createElement('canvas');mark.width=mark.height=1536
 const ctx=mark.getContext('2d')
 ctx.translate(768,768);ctx.scale(64,64)
 let seed=381
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<430;i++){
  const x=rnd()*24-12,z=rnd()*24-12,r=.32+rnd()*2.9
  const grad=ctx.createRadialGradient(x,z,0,x,z,r)
  grad.addColorStop(0,rnd()<.6?'#50260932':'#ffd89c27');grad.addColorStop(1,'#56371b00')
  ctx.fillStyle=grad;ctx.fillRect(x-r,z-r,r*2,r*2)
 }
 ctx.save();ctx.translate(-3.85,0);ctx.rotate(.12)
 for(let i=-54;i<43;i++)for(const side of [-1,1]){
  ctx.save();ctx.translate(.87*side,i*.18);ctx.rotate(-.31)
  ctx.fillStyle='#42231040';ctx.fillRect(-.18,0,.36,.078);ctx.restore()
 }
 ctx.restore()
 const marks=new T.CanvasTexture(mark);marks.colorSpace=T.SRGBColorSpace;marks.anisotropy=8
 mesh(plot,new T.PlaneGeometry(24,24).rotateX(-PI/2),new T.MeshBasicMaterial({map:marks,transparent:true,depthWrite:false}),0,.003,0,false)
 const outline=group(plot),chalk=standard(0xfff9da)
 for(const side of [-1,1]){
  for(const end of [-1,1]){
   const x=side*1.9,z=end*3.7
   box(outline,wood,x,.31,z,.092,.62,.092,0,.75)
   box(outline,red,x,.62,z,.096,.16,.096)
   box(outline,white,x,.54,z,.098,.047,.098)
   ao(outline,x,z,.64,.59,.009)
  }
  box(outline,line,side*1.9,.45,0,.022,.022,7.4)
  box(outline,line,0,.45,side*3.7,3.8,.022,.022)
  box(outline,chalk,side*1.9,.01,0,.082,.01,8.35)
  box(outline,chalk,0,.01,side*3.7,4.78,.01,.082)
 }
 const stock=group(plot,4.43,0,-1.31,-.23)
 for(const z of [-1,1])box(stock,wood,0,.07,z,1.67,.14,.15,0,1.2)
 for(let i=0;i<5;i++)for(let j=0;j<6;j++)box(stock,wood,(j-2.5)*.24,.19+.104*i,rnd()*.16,.23,.099,3.45,.009,1.8)
 for(const z of [-1.23,1.23])box(stock,black,0,.394,z,1.44,.535,.045)
 ao(stock,0,0,3.3,5.75,.008)
 const blocks=group(plot,-3.36,0,-4.58,.22)
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++)
  box(blocks,plaster,(k-1)*.52,.11+i*.224,(j-2)*.24,.51,.22,.231,.009)
 ao(blocks,0,0,3.2,2.7,.008)
 const rocks=group(plot)
 for(let i=0;i<360;i++){
  const x=(rnd()>.5?1:-1)*(2.65+rnd()*6.5),z=rnd()*16-8
  const rock=mesh(rocks,i%2?new T.DodecahedronGeometry(1):new T.IcosahedronGeometry(1),i%3?bronze:plaster,x,0,z)
  rock.scale.setScalar(.02+rnd()**4*.107);rock.scale.y*=.55;rock.rotation.y=rnd()*PI
 }
 batch(stock);batch(blocks);batch(outline);batch(rocks)
 // Lomas y talud alrededor de los lindes de la parcela.
 const land=new T.PlaneGeometry(195,195,152,152).rotateX(-PI/2)
 const verts=land.attributes.position,cols=[]
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),z=verts.getZ(i),r=Math.hypot(x,z),a=Math.atan2(x,z)
  const ridge=.63+.19*Math.sin(7*a+r*.16)+.14*Math.sin(13*a-r*.34)+.05*Math.cos(23*a+z)
  let h=clamp((r-23)/42,0,1)*(ridge*15+Math.sin(.44*x)+.67*Math.cos(.82*z))
  h+=clamp((r-17)/10,0,1)*(.78+.46*Math.cos(z*.54)*Math.sin(x*.77))
  verts.setY(i,h-.046-.36*clamp((16.8-r)/2,0,1))
  const b=.43+ridge*.47+.06*Math.sin(z*x)
  const mix=clamp((r-16)/2.9,0,1);cols.push(.34*(1-mix)+.126*b*mix,.219*(1-mix)+.182*b*mix,.129*(1-mix)+.076*b*mix)
 }
 land.setAttribute('color',new T.Float32BufferAttribute(cols,3));land.computeVertexNormals()
 mesh(base,land,new T.MeshLambertMaterial({vertexColors:true}),0,0,0,false)
 slab(yard,greens,0,0,0,24,24,3.8)
 const windows=facade(renderer,scene,camera,[house,upper],night),glass=windows.glass
 // Villas modulares con voladizos, vidrio de suelo a techo, celosías e interior.
 function wing(g,x,y,z,w,d,balcony=false){
  const a=group(g,x,y,z)
  box(a,white,0,.14,-d/2,w,.28,d)
  box(a,white,0,3.28,-d/2+.24,w+.15,.45,d+.6)
  box(a,wood,0,3.03,-.49,w-.44,.055,2.01,0,2.4)
  box(a,black,0,3.53,-d/2+.24,w+.09,.07,d+.54)
  for(let s of [-1,1])box(a,white,s*(w/2-.17),1.64,-d/2,.34,3.22,d)
  box(a,pane,0,1.59,-d+.15,w-.36,2.86,.24)
  for(const X of [-w*.28,w*.17]){
   box(a,black,X,1.92,-d+.315,1.62,1.2,.09)
   box(a,plaster,X,1.92,-d+.368,1.54,1.12,.025)
   box(a,accent,X+.29,1.86,-d+.395,.69,.97,.025)
   cylinder(a,bronze,X-.27,2,-d+.413,.36,.038,.36,36).rotation.x=PI/2
  }
  box(a,wood,0,.286,-d/2,w-.66,.04,d-.47,0,3.8)
  for(let i=0;i<5;i++)box(a,plaster,w*.19*(i-2),1.69,-d+.4,.12,2.73,.27)
  const count=Math.floor(w/1.26),width=(w-.85)/count
  for(let i=0;i<count;i++){
   const X=-w/2+.425+width*(i+.5)
   if(i%4===2){box(a,bronze,X,1.59,-d+1.16,.114,2.88,2.39)}
   if(i%3===0){
    for(let j=0;j<12;j++)box(a,j%2?linen:cloth,X-width*.43+j*width*.075,1.64,-1.24,width*.085,2.64,.135+.063*Math.cos(j*2.7))
   }else{
    box(a,bronze,X,.57,-2.36,width*.98,.52,.89)
    box(a,linen,X,.895,-2.36,width*.98,.15,.89,.04);box(a,cloth,X,1.09,-2.64,width*.98,.35,.21,.045)
    if(i%2===0){
     cylinder(a,black,X,2.72,-.99,.012,.63)
     cylinder(a,lamp,X,2.38,-.99,.11,.21,.23)
    }
   }
   box(a,glass,X,1.64,-.91,width-.04,2.71,.016)
   box(a,black,X-width*.5,1.64,-.9,.055,2.75,.11)
  }
  for(const X of [-w*.32,0,w*.32])cylinder(a,lamp,X,2.99,.02,.073,.02)
  if(balcony){
   box(a,glass,0,.79,.023,w-.32,1.01,.028)
   box(a,black,0,1.31,.023,w-.3,.036,.048)
   for(let i=0;i<=6;i++)box(a,black,(w-.34)*(i/6-.5),.79,.02,.022,1,.035)
  }
 }
 wing(house,0,0,-5.45,17.4,6.35)
 wing(upper,-1.16,3.28,-6.76,10.7,5.08,true)
 box(house,stone,5.28,2.36,-6.7,2.28,4.72,3.68,0,2.55)
 for(let i=0;i<13;i++)box(upper,wood,-6.14+i*.148,4.96,-6.64,.083,2.91,.225,0,1.9)
 for(let i=0;i<11;i++)box(house,wood,1.94+i*.162,1.6,-5.5,.098,2.94,.37,0,2)
 for(let i=0;i<3;i++)box(house,white,-.65,.23-i*.08,-5.41+i*.31,4.79,.08,.64)
 for(let x of [-8.51,4.68,5.84,8.51]){
  const z=x>4&&x<6?-4.84:-5.41
  box(house,black,x,1.84,z,.146,.37,.11)
  for(let s of [-1,1])glowWall(house,x,1.84+s*.46,z+.02,.78,1.15)
 }
 ao(house,0,-5.55,24,3,.035)
 for(const x of [-4.62,2.76]){
  box(upper,plaster,x,3.77,-6.49,1.27,.45,.46,.04)
  for(let j=0;j<4;j++)mesh(upper,plants.helecho,new T.MeshLambertMaterial({map:textures.helecho,side:T.DoubleSide,alphaTest:.29}),x+.29*j-.42,3.96,-6.48).scale.setScalar(1.84)
 }
 batch(house);batch(upper)
 // Dos terrazas y sendero hacia el brasero.
 const terraces=[]
 function pave(x,z,w,d){terraces.push(slab(deck,pavement[0],x,.02,z,w,d,3.15))}
 pave(0,-4.75,18,3.5);pave(-6,.48,6,6.96);pave(4.58,1.08,3.16,8.16)
 for(let i=0;i<4;i++)box(deck,white,-4.37,.024,4.42+i*.79,1.52,.045,.58,.012)
 cylinder(deck,plaster,-4.4,.035,9.3,2.42,.07,2.42,64)
 ao(deck,-4.4,9.3,5.7,5.7,.009)
 ao(lounge,-4.4,9.3,2.7,2.7,.083)
 for(let i=0;i<2;i++)box(deck,wood,5.88,.08,1.04,.24,.14,8.08,0,1.5)
 const pergM=[]
 function beam(...args){pergM.push(box(perg,wood,...args))}
 for(const x of [-8.44,-3.69])for(const z of [-3.34,1.45]){
  beam(x,1.44,z,.18,2.88,.18,0,2)
  box(perg,black,x,.12,z,.215,.23,.215)
 }
 for(const x of [-8.44,-3.69])beam(x,2.89,-.95,.2,.29,5.28,0,2)
 for(const z of [-3.34,1.45])beam(-6.07,2.89,z,4.9,.29,.2,0,2)
 for(let i=0;i<24;i++)beam(-8.27+i*.19,2.99,-.95,.094,.145,5.26,0,1.4)
 for(let i=0;i<26;i++)beam(-8.39,1.42,-3.15+i*.17,.08,2.76,.073,0,2)
 for(let x of [-6.9,-6,-5.1]){
  cylinder(perg,black,x,2.64,-.5,.009,.63)
  cylinder(perg,lamp,x,2.27,-.5,.12,.19,.23)
 }
 batch(perg)
 // Cocina exterior y parrilla de acero
 box(kitchen,stone,-6.06,.48,-2.8,4.27,.94,.9,0,1.86)
 box(kitchen,black,-6.06,.97,-2.8,4.35,.105,1.02)
 box(kitchen,metal,-6.91,1.22,-2.8,1.39,.5,.81,.14)
 box(kitchen,black,-6.91,1.22,-2.31,1.19,.06,.12)
 box(kitchen,metal,-6.91,.9,-2.31,1.44,.25,.135)
 for(let i=0;i<5;i++)cylinder(kitchen,black,-7.42+i*.253,.92,-2.219,.059,.095).rotation.x=PI/2
 for(let i=0;i<4;i++)box(kitchen,wood,-6.1+i*.58,.44,-2.33,.565,.78,.08)
 box(kitchen,metal,-4.92,1.19,-3.06,.047,.36,.047)
 box(kitchen,metal,-4.92,1.35,-2.93,.047,.047,.28)
 box(kitchen,metal,-4.92,1.032,-2.71,.78,.025,.5)
 for(let j=0;j<3;j++){
  const x=-5.87+j*.193
  cylinder(kitchen,j===0?black:plaster,x,1.145,-2.91,.067,.25,.072)
  cylinder(kitchen,black,x,1.294,-2.91,.029,.054)
 }
 batch(kitchen)
 function sofa(g,x,z,r,w=2.2){
  const a=group(g,x,.024,z,r)
  box(a,wood,0,.21,0,w,.26,.88,.042,1.6)
  box(a,linen,0,.42,.045,w-.1,.22,.79,.074)
  box(a,wood,0,.54,-.411,w,.63,.084)
  for(let s of [-1,1]){
   box(a,linen,s*w*.24,.73,-.28,w*.47,.52,.24,.09).rotation.x=-.14
   box(a,s>0?accent:cloth,s*w*.33,.69,-.054,.41,.42,.17,.078).rotation.z=s*.21
  }
  ao(a,0,0,w*1.59,1.53,.014);batch(a);return a
 }
 const fireArea=group(lounge,-4.4,.073,9.3)
 cylinder(fireArea,black,0,.196,0,.72,.392,.42,48)
 ao(fireArea,0,0,1.64,1.64,.008)
 cylinder(fireArea,stone,0,.395,0,.75,.11,.75,48)
 cylinder(fireArea,black,0,.46,0,.6,.04,.6,48)
 for(let i=0;i<7;i++)cylinder(fireArea,bronze,.22*Math.sin(i),.54,.22*Math.cos(i),.06,.66,.09,7).rotation.set(1.47,0,i)
 const flame=group(fireArea,0,.5,0)
 mesh(flame,new T.BoxGeometry(1.2,1.1,1.2),embers(clock),0,.55,0,false)
 const doorLight=new T.PointLight(0xffbd70,0,8),grillLight=new T.PointLight(0xffb864,0,5),poolLight=new T.PointLight(0x61e7ff,0,5)
 doorLight.position.set(-.6,2.55,-6.8);grillLight.position.set(-6,2.1,-.77);poolLight.position.set(.9,.91,1.59)
 house.add(doorLight);kitchen.add(grillLight);lights.add(poolLight)
 const fireLight=new T.PointLight(0xff721d,4,4);fireLight.position.y=.6;flame.add(fireLight)
 glow(flame,0,-.48,0,4.3,4.3)
 const umbrella=group(lounge,5.42,.02,.57)
 cylinder(umbrella,wood,0,1.32,0,.044,2.64)
 cylinder(umbrella,stone,0,.06,0,.32,.12)
 cylinder(umbrella,linen,0,2.53,0,.04,.58,1.75,10).material.side=T.DoubleSide
 cylinder(umbrella,linen,0,2.206,0,1.75,.092,1.75,10)
 for(let i=0;i<10;i++){
  const a=group(umbrella,0,2.78,0,PI*i/5)
  box(a,wood,0,-.292,.86,.025,.025,1.81).rotation.x=.32
 }
 batch(umbrella)
 const cabana=group(lounge,-6.08,.025,-.27)
 box(cabana,wood,0,.76,0,2.58,.108,1.09,.025,2.8)
 for(let s of [-1,1]){
  box(cabana,black,s*1.04,.37,0,.075,.74,.87)
  for(let i=-1;i<2;i++){
   box(cabana,wood,i*.81,.38,s*.91,.52,.09,.49,.032)
   box(cabana,wood,i*.81,.62,s*1.13,.53,.57,.07,.027)
   for(let side of [-1,1])box(cabana,black,i*.81+side*.213,.2,s*.91,.048,.4,.4)
   cylinder(cabana,linen,i*.81,.832,.323*s,.168,.026)
  }
 }
 cylinder(cabana,plaster,0,.92,0,.074,.23,.115)
 mesh(cabana,plants.helecho,new T.MeshLambertMaterial({map:textures.helecho,side:T.DoubleSide,alphaTest:.25}),0,1.036,0).scale.setScalar(.91)
 ao(cabana,0,0,4.51,3.25,.013);batch(cabana)
 for(const x of [-9.55,7.23])for(const z of [-4,-.6,3,6.6,10]){
  box(lights,black,x,.32,z,.139,.64,.139)
  box(lights,lamp,x,.594,z,.146,.113,.146)
  box(lights,black,x,.68,z,.174,.055,.174)
  glow(lights,x,.015,z,2.87,2.87)
 }
 batch(lights)
 const pool=makeWater({scene,camera,renderer,group,stage,mesh,box,standard,clock,night,dusk,opts,white,black,wood,metal,batch})
 const nature=landscape({scene,group,stage,mesh,box,cylinder,standard,clock,opts,plants,textures,ao,wood,stone,plaster,batch})
 const items=[],pieces=stage(.6,.9)
 const matPot=standard(0xb9724d)
 function add(kind,x,z,r=0){
  const g=group(pieces,x,Math.hypot(x+4.4,z-9.3)<2.4?.073:.025,z,r)
  if(kind==='tumbona'){
   for(let s of [-1,1]){
    for(let a of [-1,1])box(g,wood,s*.33,.122,a*.83,.09,.244,.09)
    box(g,wood,s*.418,.237,0,.075,.116,2.12)
   }
   box(g,wood,0,.22,0,.83,.09,2.08)
   box(g,linen,0,.327,.4,.78,.144,1.32,.052)
   const top=group(g,0,.324,-.26);top.rotation.x=.44
   box(top,wood,0,-.043,-.446,.78,.08,.902)
   box(top,linen,0,.061,-.446,.78,.15,.907,.054)
   box(top,cloth,0,.19,-.738,.63,.131,.246,.059)
   box(g,cloth,0,.41,.71,.806,.026,.316,.012)
   for(let s of [-1,1])box(g,linen,0,.427,.71+s*.12,.807,.012,.016)
   ao(g,0,0,1.68,3.21,.012)
  }else if(kind==='sofa')sofa(g,0,0,0)
  else if(kind==='mesa'){
   cylinder(g,wood,0,.48,0,.47,.07,.47,36)
   cylinder(g,black,0,.227,0,.064,.454,.11)
   cylinder(g,black,0,.035,0,.29,.065)
   cylinder(g,linen,0,.591,0,.078,.152,.051)
   ao(g,0,0,1.42,1.42,.012)
  }else{
   cylinder(g,kind==='maceta'?matPot:plaster,0,.256,0,.337,.512,.225)
   cylinder(g,soil,0,.512,0,.306,.02)
   nature.pot(g,kind);ao(g,0,0,1.43,1.43,.012)
  }
  batch(g);g.userData.kind=kind;items.push(g);return g
 }
 add('tumbona',4.21,-.51,1.77);add('tumbona',4.23,1.91,1.45)
 add('mesa',3.76,.746);add('sofa',-6.02,9.34,PI/2);add('sofa',-4.39,10.69,PI)
 add('maceta',-2.95,-4.61);add('palmera',7.48,-4.52);add('maceta',6.32,-3.83)
 function setOptions(key){
  const [pw,ph]={compacta:[3,6],media:[3.8,7.4],grande:[4.6,8.6]}[opts.tamano]
  outline.scale.set(pw/3.8,1,ph/7.4)
  terraces.forEach(o=>o.material=pavement[['arena','teca','pizarra'].indexOf(opts.pavimento)])
  perg.visible=opts.pergola!=='sin'
  perg.traverse(o=>{if(o.isMesh&&(o.material===wood||o.material===black)) {
   if(!o.userData.original)o.userData.original=o.material
   o.material=opts.pergola==='grafito'?black:o.userData.original
  }})
  if(key==='muebles'){
   const palette={lino:[0xfff2d9,0xb2b09a,0xa56638],marino:[0xe6e7dc,0x325677,0x29465f],arcilla:[0xd6aa82,0x993f2b,0x8e573b]}[opts.muebles]
   ;[linen,cloth,accent].forEach((m,i)=>m.color.set(palette[i]))
  }
  flame.visible=opts.fuego
  nature.setOptions();pool.setOptions(key);renderer.shadowMap.needsUpdate=true
 }
 function build(v){
  plot.visible=v<.12;plot.scale.y=Math.max(.001,1-v/.12)
  for(const {g,start,end} of stages){
   let u=clamp((v-start)/(end-start),0,1)
   g.scale.y=Math.max(.00001,u*u*(3-2*u));g.visible=u>0
  }
  perg.visible=opts.pergola!=='sin'&&v>.47
  renderer.shadowMap.needsUpdate=true
 }
 const sunColor=new T.Color(),fogColor=new T.Color()
 let lastTime=-1
 function draw(t,day,quality,manual){
  nature.detail(quality);clock.value=t;night.value=Math.max(0,day-1);dusk.value=Math.min(day,1)
  const n=night.value,d=dusk.value,l=opts.luces?1:0
  if(day!==lastTime){
   sun.position.set(-15-9*d,14-7*d,11+2*d)
   sun.color.set(0xffecd3).lerp(sunColor.set(0xffa15c),d).lerp(sunColor.set(0x95baff),n)
   sun.intensity=3.48-1.31*d-1.76*n
   skyLight.intensity=.47-.19*d+.012*n
   scene.environmentIntensity=(.38-.14*d)*(1-.88*n)
   scene.fog.color.set(0xc9d8df).lerp(fogColor.set(0xffc798),d).lerp(fogColor.set(0x1d2c49),n)
   renderer.toneMappingExposure=1.02+.1*d+.18*n
   renderer.shadowMap.needsUpdate=true;lastTime=day
  }
  doorLight.intensity=l*(1+7*d+12*n);grillLight.intensity=l*(1+5*d+6*n);poolLight.intensity=l*(d+6*n)*Number(!opts.cubierta)
  lamp.emissiveIntensity=l*(1.9+3*d+2*n);pane.emissiveIntensity=l*(.11+.58*d+.56*n)
  halo.opacity=l*(.16+.44*d+.33*n)
  
  fireLight.intensity=6+Math.sin(t*9)*.95
  sky.position.copy(camera.position)
  camera.updateMatrixWorld()
  pool.reflect(t,quality,manual)
  windows.update(t,quality,manual)
  renderer.render(scene,camera)
 }
 setOptions();build(1)
 return {scene,renderer,camera,draw,build,setOptions,items,add,pool,perg,deck,lights,nature,flame,lounge,kitchen}
}
