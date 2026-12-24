// Coordenadas en metros. Se expande cada obstáculo por el radio del visitante.
export const rooms={
 salon:[-.96,1.98,-2.43,-1.52,1.09],
 cocina:[.15,1.68,3.54,-.27,1.21],
 dormitorio:[.02,-3.49,-2.35,-5.73,1.15],
 bano:[1.75,-3.23,3.69,-5.36,1.22],
 terraza:[-5.23,-1.32,-6.81,.65,1.11]
}
export const obstacles=[]
export function block(x,z,w,d){
 obstacles.push([x-w/2-.2,z-d/2-.2,x+w/2+.2,z+d/2+.2])
}
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export function free([x,z]){
 return !obstacles.some(([l,t,r,b])=>x>l&&z>t&&x<r&&z<b)
}
// Intersección segmento-caja exacta, también para los atajos y curvas de la ruta.
export function clear(a,b){
 return !obstacles.some(rect=>{
  let start=0,end=1
  for(let i=0;i<2;i++){
   const d=b[i]-a[i]
   if(Math.abs(d)<1e-8){
    if(a[i]<=rect[i]||a[i]>=rect[i+2])return false
   }else{
    let l=(rect[i]-a[i])/d,h=(rect[i+2]-a[i])/d
    start=Math.max(start,Math.min(l,h));end=Math.min(end,Math.max(l,h))
   }
  }
  return end>start
 })
}
const inside=([x,z])=>x>-7.25&&x<4.7&&z>-6.85&&z<2.8&&(x>=-4.7||z>=-2.8)
export function nearest(p){
 if(inside(p)&&free(p))return p
 for(let r=.04;r<3;r+=.04)for(let i=0;i<64;i++){
  const q=[p[0]+r*Math.cos(i*.098175),p[1]+r*Math.sin(i*.098175)]
  if(inside(q)&&free(q))return q
 }
}
let nodes,links
function graph(){
 nodes=[]
 for(const [l,t,r,b] of obstacles)for(const x of [l-.125,r+.125])for(const z of [t-.125,b+.125])
 if(inside([x,z])&&free([x,z]))nodes.push([x,z])
 for(const x of [0,2.15])for(const z of [-3.32,-2.8,-2.28])nodes.push([x,z])
 nodes.push([-4.7,0],[-4.22,0],[-5.22,0])
 links=nodes.map(a=>nodes.map(b=>clear(a,b)?dist(a,b):Infinity))
}
export function route(a,target){
 const b=nearest(target)
 if(!b||!free(a))return []
 if(clear(a,b))return [a,b]
 if(!nodes)graph()
 const pts=[...nodes,b],len=pts.map(p=>clear(a,p)?dist(a,p):Infinity),prev=[],seen=new Set()
 const toEnd=nodes.map(p=>clear(p,b)?dist(p,b):Infinity)
 while(true){
  let j=-1,cost=Infinity
  len.forEach((v,i)=>{if(!seen.has(i)&&v<cost){cost=v;j=i}})
  if(j<0)return []
  if(j===nodes.length)break
  seen.add(j)
  ;[...links[j],toEnd[j]].forEach((w,i)=>{
   if(cost+w<len[i]){len[i]=cost+w;prev[i]=j}
  })
 }
 let path=[]
 for(let i=nodes.length;i!==undefined;i=prev[i])path.unshift(pts[i])
 path.unshift(a)
 const out=[a]
 for(let i=1;i<path.length-1;i++){
  const p=path[i],u=path[i-1],v=path[i+1]
  for(let r=.54;r>.001;r/=2){
   const f=mix(p,u,Math.min(.48,r/dist(p,u))),g=mix(p,v,Math.min(.48,r/dist(p,v)))
   const arc=Array.from({length:13},(_,k)=>{const t=k/12;return mix(mix(f,p,t),mix(p,g,t),t)})
   if(arc.every((q,k)=>clear(k?arc[k-1]:out.at(-1),q))){out.push(...arc);break}
  }
 }
 out.push(b)
 return out.every((p,i)=>!i||clear(out[i-1],p))?out:path
}
export function sample(path,s){
 for(let i=1;i<path.length;i++){
  const len=dist(path[i-1],path[i])
  if(s<len)return mix(path[i-1],path[i],Math.max(0,s)/len)
  s-=len
 }
 return path.at(-1)
}
export const zone=([x,z])=>x< -4.7?'terraza':z< -2.8?(x<1.12?'dormitorio':'bano'):x>.1?'cocina':'salon'
