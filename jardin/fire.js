import * as T from './vendor/three.js'

// Volumen de llama integrado a lo largo de cada rayo dentro de la cámara del brasero.
export function embers(clock){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.FrontSide,uniforms:{clock},
  vertexShader:`varying vec3 localPos,localEye;
  void main(){
   localPos=position;localEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec3 localPos,localEye;uniform float clock;
  float hash(vec3 p){
   p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);
  }
  float noise(vec3 p){
   vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   vec3 s=vec3(1.,0.,0.);
   return mix(mix(mix(hash(i),hash(i+s.xyy),f.x),mix(hash(i+s.yxy),hash(i+s.xxy),f.x),f.y),
    mix(mix(hash(i+s.yyx),hash(i+s.xyx),f.x),mix(hash(i+s.yxx),hash(i+1.),f.x),f.y),f.z);
  }
  void main(){
   vec3 ray=normalize(localPos-localEye);
   float value=0.;
   for(int i=0;i<27;i++){
    vec3 p=localPos+ray*(float(i)*.055);
    p.y+=.55;
    if(p.y<0.||p.y>1.1||length(p.xz)>.59)continue;
    vec3 q=p*vec3(6.,3.3,6.)-vec3(.3,4.2,-.12)*clock;
    float f=noise(q)*.65+noise(q*2.7)*.24+noise(q*6.2)*.11;
    float shape=length(p.xz)*1.32+.54*p.y+.4*p.y*p.y;
    value+=max(0.,f*1.67-shape-.37)*.32;
   }
   vec3 c=mix(vec3(1.,.11,.005),vec3(1.,.73,.12),smoothstep(.0,.39,value));
   c=mix(c,vec3(1.,.95,.7),smoothstep(.36,.9,value));
   gl_FragColor=vec4(c,smoothstep(.001,.165,value));
  }`
 })
}