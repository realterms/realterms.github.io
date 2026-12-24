import * as T from './vendor/three.js'
const V=T.Vector3,pi=Math.PI
export function landscape({scene,group,stage,mesh,box,cylinder,standard,clock,opts,plants,textures,ao,wood,stone,plaster,batch}){
 let seed=134
 function rand(){return (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296}
 const outside=group(scene),boundary=stage(.12,.45),beds=stage(.46,.79),trees=stage(.31,.72)
 const mats={},stock=new Map(),tmp=new T.Object3D()
 function wind(m){
  m.onBeforeCompile=s=>{
   s.uniforms.clock=clock
   s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 anchor=vec3(modelMatrix[3]);
   #ifdef USE_INSTANCING
   anchor+=vec3(instanceMatrix[3]);
   #endif
   transformed.x+=.016*max(position.y,0.)*(sin(clock*1.41+anchor.x+position.z)+.49*cos(clock*2.7+anchor.z*2.+position.x*2.));`)
  }
  return m
 }
 for(const n in plants){
  mats[n]=wind(new T.MeshLambertMaterial({map:textures[n],side:T.DoubleSide,alphaTest:.215,color:n==='seto'?0x9ca86f:0xd9e6a3}))
 }
 function instance(g,id,x,y,z,s,sy=s,sz=s,a=rand()*6.28,brightness=.76+.47*rand()){
  const key=g.id+id+(g===outside?Math.floor(Math.atan2(z,x)*1.25):'')
  if(!stock.has(key))stock.set(key,{g,id,arr:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(0,a,0);tmp.scale.set(s,sy,sz);tmp.updateMatrix()
  stock.get(key).arr.push([tmp.matrix.clone(),new T.Color(brightness,brightness,brightness)])
 }
 // Cuerpo de copa con racimos de hojas en planos cruzados.
 const c=document.createElement('canvas');c.width=c.height=256
 const ctx=c.getContext('2d')
 for(let i=0;i<290;i++){
  const a=rand()*6.28,r=Math.sqrt(rand())*114,l=rand()*8+5
  ctx.fillStyle='hsl('+(70+rand()*29)+' 38% '+(24+rand()*39)+'%)'
  ctx.beginPath();ctx.ellipse(128+r*Math.sin(a),128+r*Math.cos(a),l,l*.43,rand()*3,0,6.29);ctx.fill()
 }
 const leaves=new T.CanvasTexture(c);leaves.colorSpace=T.SRGBColorSpace
 mats.copa=wind(new T.MeshLambertMaterial({map:leaves,side:T.DoubleSide,alphaTest:.44,vertexColors:true}))
 mats.tronco=standard(0x65503a)
 function geo(v,n,u,col,indices){
  const g=new T.BufferGeometry()
  for(let [key,data,w] of [['position',v,3],['normal',n,3],['uv',u,2],['color',col,3]])if(data.length)g.setAttribute(key,new T.Float32BufferAttribute(data,w))
  g.setIndex(indices);if(!n.length)g.computeVertexNormals();return g
 }
 function canopy(){
  const v=[],n=[],u=[],col=[],idx=[]
  for(let i=0;i<233;i++){
   let a=rand()*pi*2,h=2*rand()-1,r=Math.sqrt(1-h*h)*(.36+.64*rand()**.34)
   const o=new V(Math.cos(a)*r,h,Math.sin(a)*r)
   const norm=o.clone().normalize(),q=new T.Quaternion().setFromEuler(new T.Euler(rand()*pi,rand()*pi,rand()*pi))
   const b=v.length/3,scale=.35+rand()*.34
   for(let [x,y] of [[0,0],[1,0],[1,1],[0,1]]){
    const p=new V(x-.5,y-.5,0).multiplyScalar(scale).applyQuaternion(q).add(o)
    v.push(p.x,p.y+1,p.z);n.push(norm.x,norm.y,norm.z);u.push(x,y)
    const value=(.64+.34*h)*(.46+r*.66)
    col.push(value,value,value*.95)
   }
   idx.push(b,b+1,b+2,b,b+2,b+3)
  }
  return geo(v,n,u,col,idx)
 }
 plants.copa=canopy();plants.tronco=new T.CylinderGeometry(.078,.19,1,8).translate(0,.5,0)
 // Hojas pinnadas arqueadas, con foliolos individuales.
 function palm(){
  const v=[],u=[],col=[],idx=[]
  for(let i=0;i<24;i++){
   const a=i*2.4,s=Math.sin(a),c=Math.cos(a),H=i/24,len=2.3-H*1.54
   function point(t,l,drop){
    return [(len*t)*c-l*s,.18+t*(2.4+H)-t*t*(3.74-2.44*H)-drop,len*t*s+l*c]
   }
   function quad(points,k){
    const b=v.length/3
    for(const p of points){v.push(...p);col.push(.56*k,.7*k,.26*k)}
    idx.push(b,b+1,b+2,b,b+2,b+3)
   }
   for(let j=0;j<27;j++){
    const t=j/27,d=.039,w=(.13+.25*Math.sin(t*pi))*(1-.44*H)
    quad([point(t,-.024,0),point(t,.024,0),point(t+d,.02,0),point(t+d,-.02,0)],.41)
    for(let side of [-1,1]){
     const l=w*side*(.8+.28*rand())
     quad([point(t,0,0),point(t+d,0,0),point(t+.182,l,.21),point(t+.17,l,.22)],(.14+.34*rand())*(.76+H*.54))
    }
   }
  }
  return geo(v,[],u,col,idx)
 }
 plants.palma=palm();mats.palma=wind(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 function tree(g,x,z,s,style){
  if(style===0){
   instance(g,'tronco',x,0,z,s,3.8*s,s)
   instance(g,'palma',x,3.61*s,z,1.33*s,1.46*s,1.33*s)
  }else if(style===1){
   instance(g,'tronco',x,0,z,.71*s,1.1*s,.71*s)
   instance(g,'copa',x,.26*s,z,.77*s,3.03*s,.77*s,rand()*6,.59)
  }else{
   instance(g,'tronco',x,0,z,s,3.45*s,s)
   for(let j=0;j<4;j++)instance(g,'copa',x+s*Math.cos(j*2.1),s*(1.93+rand()*.99),z+s*Math.sin(j*2.1),1.69*s,1.65*s,1.84*s)
  }
 }
 for(let i=0;i<34;i++){
  const a=i*2.4,r=18+rand()*9
  tree(outside,r*Math.sin(a),r*Math.cos(a),.75+rand()*.48,2)
 }
 for(let s of [-1,1]){
  box(boundary,plaster,s*11.7,.93,0,.26,1.86,23.7)
  for(let j=0;j<18;j++){
   const z=j*1.24-10.61
   instance(boundary,'seto',s*10.88,0,z,1.48,1.55,1.52)
   instance(boundary,'copa',s*10.77,-.32,z,1.01,1.44,1.28,rand(),.72)
   if(j%3===0)tree(trees,s*10.15,z,.76+.34*rand(),1)
  }
  for(let j=0;j<56;j++){
   const z=j*.354-8.8
   const x=s*(9.86+rand()*.47)
   instance(beds,'helecho',x,0,z,1.44+rand()*1.69)
   instance(beds,'matojo',x-.39*s,0,z,1.34+rand()*1.37)
   if(j%2===0)instance(beds,'mata',x-.33*s,0,z,1.6+rand())
   if(j%4===0)ao(beds,x,z,3.3,3.2,.018)
  }
 }
 box(boundary,plaster,0,.9,11.87,23.62,1.8,.22)
 for(let i=0;i<17;i++)instance(boundary,'copa',i*1.37-11,-.28,11.74,1.14,1.3,.52,rand(),.69)
 for(let i=0;i<17;i++)instance(boundary,'seto',i*1.37-11,0,11.69,1.46,1.51,.71)
 for(let [x,z,s,k] of [[8.34,-2.14,1.51,0],[8.93,2.1,1.15,0],[-9.14,3.56,1.27,0],[-8.75,-4.7,1.58,0],[10.37,8,.77,2],[-8.84,8,1.11,2],[-2.63,11.4,.63,1],[6.4,10.8,.8,1]]){
  tree(trees,x,z,s,k);ao(trees,x,z,3.4,3.4,.026)
 }
 // Bancales variados, con estratos de distintas alturas.
 for(const [x,z,w,d,num] of [[7.71,1.1,2.34,7.44,62],[-7.99,5.25,2.3,2.3,27],[4.5,8.48,6.6,2.8,53],[-1.95,9.68,1.09,2.4,14],[.2,11,6.4,.55,17]]){
  for(let i=0;i<num;i++){
   const X=x+(rand()-.5)*w,Z=z+(rand()-.5)*d
   instance(beds,'matojo',X,0,Z,1.48+rand()*1.69)
   if(i%5===0){instance(beds,'helecho',X,0,Z,1.64+rand()*1.4);ao(beds,X,Z,1.83,1.77,.018)}
   if(i%3===0)instance(beds,'flor',X,.18,Z,.41+rand()*.35)
   if(i%8===0)instance(beds,'copa',X,.037,Z,.5,.49,.5)
  }
 }
 // Espigas de lavanda alrededor de las pasaderas y de las zonas de estar.
 mats.lavanda=wind(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 {
  let v=[],col=[],idx=[]
  for(let i=0;i<37;i++){
   const h=.29+rand()*.4,a=i*2.4,r=.31*rand(),x=r*Math.sin(a),z=r*Math.cos(a)
   for(let j=0;j<2;j++){
    const b=v.length/3,h0=j?h-.136:0,d=j?.012:.006
    v.push(x*h0/h-d,h0,z*h0/h,x*h0/h+d,h0,z*h0/h,x+d*.38,h,z+d*.52,x-d*.38,h,z-d*.52)
    for(let k=0;k<4;k++)col.push(...(j?[.37*rand()+.13,.098+rand()*.13,.47]:[.089,.168,.044]))
    idx.push(b,b+1,b+2,b,b+2,b+3)
   }
  }
  plants.lavanda=geo(v,[],[],col,idx)
 }
 for(const [x,z,n,dx,dz] of [[6.51,-3,27,0,.285],[-8.2,4.35,9,.31,0],[1.82,7.27,19,.28,.044],[-2.17,8,11,0,.29]]){
  for(let i=0;i<n;i++)instance(beds,'lavanda',x+i*dx+rand()*.39,0,z+i*dz+rand()*.38,.86+rand()*.41)
 }
 // Separar los lotes grandes permite descartar los sectores fuera de cámara.
 const made=[]
 for(const {g,id,arr} of stock.values()){
  const obj=new T.InstancedMesh(plants[id],mats[id],arr.length)
  arr.forEach(([m,color],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,color)})
  obj.castShadow=g!==outside&&id!=='matojo'&&id!=='flor';obj.receiveShadow=g!==outside
  obj.userData.id=id;g.add(obj);if(g===beds)made.push(obj)
 }
 function pot(g,kind){
  const key=kind==='palmera'?'palma':'helecho',p=mesh(g,plants[key],mats[key],0,kind==='palmera'?1.3:.52,0)
  p.scale.setScalar(kind==='palmera'?.49:2.41)
  if(kind==='palmera')cylinder(g,wood,0,.91,0,.062,.81,.132)
 }
 function setOptions(){
  for(const o of made){
   const id=o.userData.id
   o.visible=opts.plantas==='exuberante'||(opts.plantas==='verde'&&id!=='flor'&&id!=='lavanda')||(opts.plantas==='seco'&&['matojo','copa'].includes(id))
  }
  mats.matojo.color.set(opts.plantas==='seco'?0xffc267:0xd3e199)
 }
 let level=0
 function detail(quality){
  const next=quality<.74?2:(quality<.94||innerWidth<740?1:0)
  if(level===next)return
  level=next
  for(const g of [beds,trees,boundary,outside])for(const o of g.children){
   if(!o.isInstancedMesh)continue
   const id=o.userData.id
   const ratio=id==='seto'?[1,.5,.18][level]:['matojo','flor','mata'].includes(id)?[1,.74,.45][level]:1
   o.count=Math.ceil(o.instanceMatrix.count*ratio)
  }
  plants.copa.setDrawRange(0,[233,176,129][level]*6)
 }
 return {pot,setOptions,beds,trees,boundary,detail}
}