import * as T from './vendor/three.js'

// Un reflejo compartido para los paños paralelos de fachada. Su actualización se
// espacia al bajar de calidad, sin volver a dibujar ni el interior ni la cubierta.
export function facade(renderer,scene,camera,hidden,night){
 const buffer=new T.WebGLRenderTarget(512,320,{type:T.HalfFloatType})
 const reflected=new T.PerspectiveCamera(),projection=new T.Matrix4(),dir=new T.Vector3()
 const glass=new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{image:{value:buffer.texture},projection:{value:projection},night},
  vertexShader:`varying vec4 projected;varying vec3 world;uniform mat4 projection;
   void main(){
    vec4 p=modelMatrix*vec4(position,1.);world=p.xyz;projected=projection*p;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec4 projected;varying vec3 world;
   uniform sampler2D image;uniform float night;
   void main(){
    vec2 uv=projected.xy/projected.w*.5+.5;
    float valid=step(0.,projected.w)*step(.0,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
    vec3 env=texture2D(image,clamp(uv,.001,.999)).rgb;
    float angle=1.-abs(normalize(cameraPosition-world).z);
    vec3 c=mix(vec3(.032,.067,.088),env*vec3(.39,.5,.56),.81*valid);
    gl_FragColor=vec4(c,(.47+.4*angle*angle)*(1.-night*.66));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 let prev=-10
 function update(t,quality,manual){
  if(!hidden[0].visible||camera.position.z< -5.86||!manual&&t-prev<(quality<.85?.17:.067))return
  prev=t
  const z=-6.38
  reflected.copy(camera);reflected.position.z=2*z-camera.position.z
  camera.getWorldDirection(dir);dir.z*=-1
  reflected.lookAt(dir.add(reflected.position));reflected.updateMatrixWorld()
  projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
  const was=hidden.map(o=>o.visible)
  hidden.forEach(o=>o.visible=false)
  const dirty=renderer.shadowMap.needsUpdate;renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(buffer);renderer.render(scene,reflected);renderer.setRenderTarget(null)
  renderer.shadowMap.needsUpdate=dirty
  hidden.forEach((o,i)=>o.visible=was[i])
 }
 return {glass,update}
}
