// Productos que giran al bajar, piezas que flotan y olas. No guarda ni envía nada.
'use strict';(()=>{
const N=60,VUELTA={'m-lata':1,'m-perfume':1.1,'m-zapatilla':1},lim=(x,a,b)=>Math.max(a,Math.min(b,x)),sua=x=>1-Math.pow(1-lim(x,0,1),4);
let H=innerHeight,W=innerWidth;
const mundos=[...document.querySelectorAll('.mundo')].map(E=>{
 const id=E.id.slice(2),cv=E.querySelector('.prod'),x=cv.getContext('2d'),F=Array(N),pz=[...E.querySelectorAll('.pz')].map((e,i)=>{const d=e.dataset;e.style.setProperty('--w',d.w);return{e,x:+d.x,y:+d.y,z:+d.z,s:i*1.7,g:(i%2?1:-1)*(12+7*i)}});
 const l1=[...E.querySelectorAll('.g1 i')],l2=[...E.querySelectorAll('.g2 i')];let visto=-1,pide=false,ps=null,t0=0;
 const carga=i=>new Promise(r=>{const m=new Image;m.onload=()=>{F[i]=m;visto=-1;r()};m.onerror=r;m.src=`s/${id}/${String(i).padStart(2,'0')}.webp`});
 const tanda=async k=>{const l=[];for(let i=0;i<N;i+=k)if(!F[i])l.push(i);while(l.length)await Promise.all(l.splice(0,8).map(carga))};
 const prepara=async()=>{if(pide)return;pide=true;await carga(0);await tanda(6);await tanda(2);await tanda(1);E.dataset.listo=1};
 new IntersectionObserver(l=>{if(l[0].isIntersecting)prepara()},{rootMargin:'120% 0px'}).observe(E);
 const primero=id==='lata';
 return t=>{const r=E.getBoundingClientRect();if(r.bottom<0||r.top>H*1.2)return;if(!t0)t0=t;
  const q=-r.top/Math.max(1,r.height-H);ps=ps===null||quieto?q:ps+(q-ps)*.16;const p=ps,ent=primero?sua((t-t0)/1100):sua((H-r.top)/H*1.15-.15),ti=quieto?0:t/1000;
  // producto
  const k=((Math.round((p*VUELTA[E.id]+ti*.045+(quieto?0:(1-ent)*.7))*N)%N)+N)%N;let c=-1;for(let d=0;d<=N/2&&c<0;d++)c=F[(k+d)%N]?(k+d)%N:F[(k-d+N)%N]?(k-d+N)%N:-1;
  if(c>=0&&c!==visto){x.clearRect(0,0,cv.width,cv.height);x.drawImage(F[c],0,0,cv.width,cv.height);visto=c}
  const pp=lim(p,0,1.6),sc=(.55+.45*ent)*(1+pp*.32),yy=(1-ent)*(primero?-70:46)-pp*(primero?4:2)+(quieto?0:Math.sin(ti*1.3)*.9);
  cv.style.transform=`translate(-50%,-50%) translateY(${yy*H/100}px) rotate(${(1-ent)*(primero?-38:24)+pp*(primero?10:-8)}deg) scale(${sc})`;
  // piezas: salen disparadas hacia fuera al bajar
  for(const o of pz){const e=1+pp*o.z*.45,bo=quieto?0:Math.sin(ti*(.7+o.z*.2)+o.s);o.e.style.transform=`translate(-50%,-50%) translate(${o.x*ent*e*W/100}px,${(o.y*ent*e-pp*o.z*15+bo*1.4)*H/100}px) rotate(${o.g+p*o.z*90+bo*5}deg) scale(${ent*(1+pp*o.z*.3)})`}
  // letras
  const L=(l,s)=>l.forEach((e,i)=>{const u=quieto?1:primero?sua((t-t0-120-i*45-s*160)/900):sua((H-r.top)/H*2.2-.9-i*.06-s*.25);e.style.transform=`translateY(${(1-u)*125}%) rotate(${(1-u)*(i%2?9:-9)}deg)`;e.style.opacity=u>.02?1:0});L(l1,0);L(l2,1)}});
const olas=[...document.querySelectorAll('.ola path')];
const ola=t=>{olas.forEach((o,k)=>{const r=o.ownerSVGElement.getBoundingClientRect();if(r.bottom<-50||r.top>H+50)return;const ti=quieto?0:t/1000,f=(H-r.top)/H;let d='M0 21';for(let i=0;i<=24;i++){const u=i/24;d+=`L${(u*100).toFixed(1)} ${(11+5*Math.sin(u*6.6+ti*1.1+f*4+k)+2.6*Math.sin(u*13-ti*1.7+k*2)).toFixed(2)}`}o.setAttribute('d',d+'L100 21Z')})};
const fr=[...document.querySelectorAll('.fr span')],FO=document.getElementById('formatos');
const franjas=()=>{const r=FO.getBoundingClientRect();if(r.bottom<0||r.top>H)return;const f=(H-r.top)/(H+r.height);fr.forEach((e,i)=>e.style.transform=`translateX(${i%2?-70+f*50:-10-f*50}vw)`)};
addEventListener('resize',()=>{H=innerHeight;W=innerWidth});
(function sigue(t){for(const m of mundos)m(t||0);ola(t||0);franjas();requestAnimationFrame(sigue)})(performance.now());
const co=document.getElementById('copia');co.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('demosala.es');co.textContent='Copiado'}catch{co.textContent='demosala.es'}});
})();
