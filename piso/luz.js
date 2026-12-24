import * as T from './vendor/three.js'
// Oclusión ambiental a media resolución. Se reconstruye la posición en el
// espacio de la cámara a partir de la profundidad y se filtra sin cruzar aristas.
export function pipeline(r,camera,mobile){
 const full=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:mobile?0:4,depthTexture:new T.DepthTexture(1,1)})
 const half=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const plane=new T.PlaneGeometry(2,2),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const u={rgb:{value:full.texture},depth:{value:full.depthTexture},occlusion:{value:half.texture},
  pixel:{value:new T.Vector2()},inv:{value:camera.projectionMatrixInverse},size:{value:1},samples:{value:mobile?12:24}}
 function pass(code){
  const m=new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
    varying vec2 v;
    uniform sampler2D rgb,depth,occlusion;
    uniform mat4 inv;
    uniform vec2 pixel;
    uniform float size;
    uniform int samples;
    vec3 point(vec2 st){
      vec4 p=inv*vec4(st*2.-1.,texture2D(depth,st).r*2.-1.,1.);
      return p.xyz/p.w;
    }
    void main(){
     ${code}
    }`})
  return new T.Mesh(plane,m)
 }
 const ao=pass(`
  vec3 p=point(v),a=dFdx(p),b=dFdy(p);
  vec3 n=normalize(cross(a,b));
  float shade=0.;
  float phi=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 dir=vec2(cos(phi),sin(phi));
  vec2 radius=pixel*min(size*.39/max(-p.z,.4),190.);
  for(int i=0;i<24;i++){
   if(i>=samples)break;
   vec2 st=clamp(v+dir*radius*(float(i)+1.)/float(samples),pixel,1.-pixel);
   vec3 d=point(st)-p;
   float l=length(d);
   shade+=max(0.,dot(n,d)/max(.001,l)-.073)*max(0.,1.-l*2.35);
   dir=mat2(-.7374,.6755,-.6755,-.7374)*dir;
  }
  gl_FragColor=vec4(max(.22,1.-shade*3.85/float(samples)),0.,0.,1.);
 `)
 const final=pass(`
  float z=point(v).z,A=0.,W=.001;
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
    vec2 k=v+vec2(float(x),float(y))*pixel*2.;
    float w=1./(1.+abs(z-point(k).z)*40.);
    A+=texture2D(occlusion,k).r*w; W+=w;
  }
  vec2 q=v-.5;
  vec3 col=texture2D(rgb,v).rgb*pow(vec3(A/W),vec3(1.,1.06,1.12));
  gl_FragColor=vec4(col*(1.-dot(q,q)*.54),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 `)
 return {resize(w,h,low){
   full.setSize(w,h);half.setSize(Math.ceil(w/2),Math.ceil(h/2));u.pixel.value.set(1/w,1/h);u.samples.value=low?8:mobile?12:24
  },
  render(scene){
   u.size.value=full.height*.5*camera.projectionMatrix.elements[5]
   r.setRenderTarget(full);r.render(scene,camera)
   r.setRenderTarget(half);r.render(ao,ortho)
   r.setRenderTarget(null);r.render(final,ortho)
  }}
}
