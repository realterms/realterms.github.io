// Secuencia de imágenes ligada al desplazamiento. No guarda ni envía nada.
'use strict';window.secuencia=({n,ruta,lienzo,pista,encaje,pinta})=>{const cv=document.getElementById(lienzo),cx=cv.getContext('2d'),P=document.getElementById(pista),E=P.firstElementChild,F=Array(n);let W=0,H=0,v=0,ult='',d=1;
const carga=i=>new Promise(r=>{const m=new Image;m.onload=()=>{F[i]=m;ult='';r()};m.onerror=r;m.src=ruta(i)});
(async()=>{await carga(0);for(const p of[8,4,2,1]){const l=[];for(let i=0;i<n;i+=p)if(!F[i])l.push(i);while(l.length)await Promise.all(l.splice(0,8).map(carga))}document.documentElement.dataset.listo='1'})();
function mide(){d=Math.min(2,devicePixelRatio||1);W=E.clientWidth;H=E.clientHeight;cv.width=W*d;cv.height=H*d;ult=''}
function dibuja(t){let i=Math.round(t*(n-1));const f=i;while(i>0&&!F[i])i--;const m=F[i];if(m){const q=encaje(t,W,H,m.width/m.height),k=i+'|'+q.map(x=>x.toFixed(1));if(k!==ult){cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);cx.imageSmoothingQuality='high';cx.drawImage(m,...q);ult=i===f?k:''}}pinta(t,W,H)}
function sigue(){const m=P.offsetHeight-H,o=Math.max(0,Math.min(1,(scrollY-P.offsetTop)/m));v+=(o-v)*(matchMedia('(prefers-reduced-motion:reduce)').matches?1:.16);if(Math.abs(o-v)<.0004)v=o;if(scrollY<P.offsetTop+P.offsetHeight+H)dibuja(v);requestAnimationFrame(sigue)}
addEventListener('resize',mide);mide();sigue()};
window.tramo=(t,a,b,c,e)=>Math.max(0,Math.min(1,(t-a)/(b-a),(e-t)/(e-c)));
// aparición al entrar en pantalla
addEventListener('DOMContentLoaded',()=>{const o=new IntersectionObserver(l=>l.forEach(x=>{if(x.isIntersecting){x.target.classList.add('visto');o.unobserve(x.target)}}),{threshold:.18});document.querySelectorAll('.entra').forEach(e=>o.observe(e))});
