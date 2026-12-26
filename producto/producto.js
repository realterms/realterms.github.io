// Demo de Demosala. No guarda ni envía nada.
'use strict';window.CORTES={lata:{a:0.900,b:6.900},perfume:{a:1.567,b:7.567},zapatilla:{a:0.900,b:6.900}};/*C*/
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const actos=[...document.querySelectorAll('.acto')].map(E=>{
 const id=E.id,n=+E.dataset.n,q=s=>E.querySelector(s),v=q('video'),g=q('.giro'),x=g.getContext('2d'),h=q('.halo').getContext('2d'),F=Array(n),P=q('.plano'),B=q('.barra'),su=q('.suelta');
 let ang=0,vel=0,modo='espera',cargado=false,arr=null,visto=-1,visible=false,reloj=0,p=100,va=null,tocado=false;
 const ruta=i=>`${id}/g/${String(i).padStart(2,'0')}.webp`,carga=i=>new Promise(r=>{const m=new Image;m.onload=()=>{F[i]=m;visto=-1;r()};m.onerror=r;m.src=ruta(i)});
 const tanda=async k=>{const l=[];for(let i=0;i<n;i+=k)if(!F[i])l.push(i);while(l.length)await Promise.all(l.splice(0,8).map(carga))};let todas=false;
 const prepara=async()=>{if(cargado)return;cargado=true;if(v.dataset.src){v.preload='auto';v.src=v.dataset.src}await carga(0);await tanda(15);await tanda(5);E.dataset.listo=1};
 const resto=async()=>{if(todas)return;todas=true;await tanda(2);await tanda(1);E.dataset.todo=1};
 const cerca=i=>{for(let d=0;d<=n/2;d++)for(const k of[(i+d)%n,(i-d+n)%n])if(F[k])return k;return-1};
 const orla=(m,w,H)=>{h.drawImage(m,0,0,w*.07,H,0,0,18,64);h.drawImage(m,w*.93,0,w*.07,H,18,0,18,64)};
 const pinta=()=>{const i=cerca(((Math.round(ang/360*n)%n)+n)%n);if(i<0||i===visto)return;const m=F[i];if(g.width!==m.width){g.width=m.width;g.height=m.height}x.drawImage(m,0,0);orla(m,m.width,m.height);visto=i;g.setAttribute('aria-valuenow',((Math.round(ang)%360)+360)%360)};
 // barra: p es el tanto por ciento de foto que se ve
 const pon=k=>{p=Math.max(0,Math.min(100,k));E.style.setProperty('--p',p+'%');E.classList.toggle('vivo',p<62);E.classList.toggle('sin-a',p<20);E.classList.toggle('sin-d',p>80);B.setAttribute('aria-valuenow',Math.round(p))};
 const lleva=(k,ms)=>new Promise(r=>{const a=p,t=performance.now(),yo=va={};if(quieto||!ms){pon(k);return r(true)}(function f(z){if(va!==yo)return r(false);const u=Math.min(1,Math.max(0,(z-t)/ms));pon(a+(k-a)*(u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2));u<1?requestAnimationFrame(f):r(true)})(t)});
 const espera=ms=>new Promise(r=>reloj=setTimeout(r,ms));
 const anda=()=>{if(!quieto||tocado)v.play().catch(()=>{})};
 // presentación: foto entera, la barra descubre el anuncio y se queda en medio
 const presenta=async()=>{modo='pelicula';await espera(700);if(tocado)return;v.currentTime=0;anda();E.classList.add('barrida');if(!await lleva(quieto?50:4,1100))return;if(!quieto)await espera(2300);if(tocado||modo!=='pelicula')return;if(await lleva(50,1000)){E.classList.add('pide');E.dataset.fin=1}};
 const mano=()=>{tocado=true;va=null;clearTimeout(reloj);E.classList.add('barrida');E.classList.remove('pide')};
 const corta=()=>{const c=window.CORTES[id],t=v.currentTime;return t>c.a&&t<c.b?(t-c.a)/(c.b-c.a)*360:0};
 const gira=s=>{mano();vel=0;if(s){resto();ang=corta();modo='mano';v.pause();visto=-1;pinta();lleva(0,450)}else{modo='pelicula';anda();lleva(50,450)}E.classList.toggle('toca',s);su.textContent=s?'Ver antes y después':'Girar en 3D';su.setAttribute('aria-pressed',s)};
 su.addEventListener('click',()=>gira(modo!=='mano'));
 v.addEventListener('ended',()=>{if(modo==='pelicula'){v.currentTime=0;anda()}});
 const sitio=e=>{const c=P.getBoundingClientRect();return(e.clientX-c.left)/c.width*100};
 E.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;vel=0;const enB=!!e.target.closest('.barra');arr={x:e.clientX,a:null,t:e.timeStamp,d:p-sitio(e),enB};if(enB&&modo!=='mano'){mano();anda();arr.a=0;try{E.setPointerCapture(e.pointerId)}catch{}}});
 E.addEventListener('pointermove',e=>{if(!arr)return;if(arr.a===null){if(Math.abs(e.clientX-arr.x)<6)return;mano();if(modo!=='mano'){modo='pelicula';anda()}arr.a=ang;arr.x=e.clientX;arr.d=p-sitio(e);try{E.setPointerCapture(e.pointerId)}catch{}}
  if(modo!=='mano'){pon(sitio(e)+arr.d);return}
  const k=300/Math.min(innerWidth,620),na=arr.a-(e.clientX-arr.x)*k,dt=Math.max(8,e.timeStamp-arr.t);vel=.6*vel+.4*(na-ang)/dt*16;ang=na;arr.t=e.timeStamp});
 E.addEventListener('pointerup',e=>{if(arr&&arr.a===null&&modo!=='mano'&&Math.abs(e.clientX-arr.x)<6){mano();anda();lleva(sitio(e),350)}arr=null});E.addEventListener('pointercancel',()=>arr=null);
 B.addEventListener('keydown',e=>{const d={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,Home:-100,End:100}[e.key];if(d){e.preventDefault();mano();anda();pon(p+d)}});
 g.addEventListener('keydown',e=>{const d={ArrowLeft:-8,ArrowRight:8}[e.key];if(d){e.preventDefault();if(modo!=='mano')gira(true);ang+=d}});
 pon(100);
 new IntersectionObserver(l=>{if(l[0].isIntersecting)prepara()},{rootMargin:'110% 0px'}).observe(E);
 new IntersectionObserver(l=>{visible=l[0].intersectionRatio>.55;if(visible&&modo==='espera'){modo='foto';let ya=false;const va2=()=>{if(!ya){ya=true;if(!tocado)presenta()}};v.readyState>2?va2():(v.addEventListener('canplay',va2,{once:true}),setTimeout(va2,6000))}else if(modo==='pelicula')visible?anda():v.pause()},{threshold:[0,.55,.6]}).observe(E);
 let c=0;return()=>{if(!visible)return;if(modo==='mano'){if(!arr){ang+=vel;vel*=.95;if(Math.abs(vel)<.02)vel=0}pinta()}else if(++c%4===0&&v.readyState>1)orla(v,v.videoWidth,v.videoHeight)}});
(function sigue(){for(const a of actos)a();requestAnimationFrame(sigue)})();
const mo=document.getElementById('movil'),pa=document.getElementById('pase');
document.getElementById('fmt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mo.dataset.f=b.dataset.f;for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o===b)});
new IntersectionObserver(l=>{if(l[0].isIntersecting){if(!pa.src){if(quieto){pa.preload='auto';pa.controls=true;pa.addEventListener('loadedmetadata',()=>pa.currentTime=1.5,{once:true})}pa.src=pa.dataset.src}if(!quieto)pa.play().catch(()=>{})}else pa.pause()},{threshold:.2}).observe(mo);
