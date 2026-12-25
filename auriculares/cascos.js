// Secuencia de fotogramas propia ligada al desplazamiento. No guarda ni envía nada.
'use strict';(()=>{const N=120,$=i=>document.getElementById(i),q=s=>document.querySelector(s),cv=$('lienzo'),cx=cv.getContext('2d'),F=Array(N),E=$('escena'),P=$('pista');let v=0,ult=-1,W=0,H=0;
const nom=i=>'f/'+String(i).padStart(3,'0')+'.webp';
function carga(i){return new Promise(r=>{const m=new Image;m.onload=()=>{F[i]=m;if(ult<0||Math.abs(i-ult)<4)ult=-1;r()};m.onerror=r;m.src=nom(i)})}
(async()=>{await carga(0);for(const p of[8,4,2,1]){const l=[];for(let i=0;i<N;i+=p)if(!F[i])l.push(i);while(l.length)await Promise.all(l.splice(0,6).map(carga))}document.documentElement.dataset.listo='1'})();
const cl=(a,b,x)=>Math.max(0,Math.min(1,(x-a)/(b-a))),sm=t=>t*t*(3-2*t),mez=(a,b,t)=>a.map((x,i)=>Math.round(x+(b[i]-x)*t));
const COL=[[0,[243,217,184]],[.2,[243,217,184]],[.33,[14,84,80]],[.70,[14,84,80]],[.86,[255,194,46]],[1,[255,194,46]]];
function mide(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=E.clientHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);ult=-1}
function pinta(t){const f=Math.round(t*(N-1));let i=f;while(i>0&&!F[i])i--;if(F[i]&&ult!==f){const m=F[i],r=W/H,k=r<.95?Math.min(W/m.width*1.42,H/m.height):Math.min(W/m.width*1.05,H/m.height*1.02),ab=sm(cl(.2,.42,t))*(1-sm(cl(.72,.9,t))),z=k*(r<.95?1-ab*.27:1),w=m.width*z,h=m.height*z;cx.clearRect(0,0,W,H);cx.imageSmoothingQuality='high';cx.drawImage(m,(W-w)/2,(H-h)/2-(r<.95?H*.04:0),w,h);ult=F[f]?f:-1}
 let j=0;while(j<COL.length-2&&t>COL[j+1][0])j++;E.style.background=`rgb(${mez(COL[j][1],COL[j+1][1],sm(cl(COL[j][0],COL[j+1][0],t)))})`;
 const g=(s,o,x)=>{const e=q(s);e.style.opacity=o;e.firstChild.style.transform=`translateX(${x}vw)`};g('.a',1-cl(.18,.28,t),-t*60);g('.b',Math.min(cl(.30,.38,t),1-cl(.70,.77,t)),30-(t-.3)*150);g('.c',cl(.80,.88,t),(1-t)*60);
 q('.n1').style.opacity=1-cl(.05,.12,t);q('header').style.color=t>.26&&t<.80?'#fff6e8':'';document.querySelectorAll('#piezas li').forEach((l,i)=>l.classList.toggle('si',t>.36+i*.025&&t<.74));q('.final').classList.toggle('si',t>.93);}
let t0=0;function sigue(){const m=P.offsetHeight-H,d=Math.max(0,Math.min(1,scrollY/m));v+=(d-v)*(matchMedia('(prefers-reduced-motion:reduce)').matches?1:.16);if(Math.abs(d-v)<.0004)v=d;pinta(v);requestAnimationFrame(sigue)}
addEventListener('resize',mide);mide();sigue()})();
