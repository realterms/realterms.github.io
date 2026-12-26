// Demo de Demosala. No guarda ni envía nada.
'use strict';window.CORTES={lata:{a:0.900,b:6.900},perfume:{a:1.567,b:7.567},zapatilla:{a:0.900,b:6.900}};/*C*/
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches;
const actos=[...document.querySelectorAll('.acto')].map(E=>{
 const id=E.id,n=+E.dataset.n,q=s=>E.querySelector(s),v=q('video'),g=q('.giro'),x=g.getContext('2d'),h=q('.halo').getContext('2d'),F=Array(n),foto=q('.foto');
 let ang=0,vel=0,modo='espera',cargado=false,arr=null,visto=-1,visible=false,reloj=0;
 const ruta=i=>`${id}/g/${String(i).padStart(2,'0')}.webp`,carga=i=>new Promise(r=>{const m=new Image;m.onload=()=>{F[i]=m;visto=-1;r()};m.onerror=r;m.src=ruta(i)});
 const prepara=async()=>{if(cargado)return;cargado=true;if(v.dataset.src){v.preload='auto';v.src=v.dataset.src}await carga(0);await tanda(15);await tanda(5);E.dataset.listo=1};
 const tanda=async p=>{const l=[];for(let i=0;i<n;i+=p)if(!F[i])l.push(i);while(l.length)await Promise.all(l.splice(0,8).map(carga))};let todas=false;const resto=async()=>{if(todas)return;todas=true;await tanda(2);await tanda(1);E.dataset.todo=1};
 const cerca=i=>{for(let d=0;d<=n/2;d++)for(const k of[(i+d)%n,(i-d+n)%n])if(F[k])return k;return-1};
 const pinta=()=>{const i=cerca(((Math.round(ang/360*n)%n)+n)%n);if(i<0||i===visto)return;const m=F[i];if(g.width!==m.width){g.width=m.width;g.height=m.height}x.drawImage(m,0,0);orla(m,m.width,m.height);visto=i;g.setAttribute('aria-valuenow',((Math.round(ang)%360)+360)%360)};
 const orla=(m,w,H)=>{h.drawImage(m,0,0,w*.07,H,0,0,18,64);h.drawImage(m,w*.93,0,w*.07,H,18,0,18,64)};
 const tc=()=>window.CORTES[id];
 const empieza=()=>{clearTimeout(reloj);E.classList.add('vivo');E.classList.remove('toca','mira');modo='pelicula';vel=0;v.currentTime=0;v.play().catch(()=>coge(0))};
 const coge=a=>{if(modo==='mano')return;const c=tc();if(a===undefined){const t=v.currentTime;a=t>c.a&&t<c.b?(t-c.a)/(c.b-c.a)*360:0}ang=a;modo='mano';v.pause();visto=-1;pinta();E.classList.add('vivo','toca')};
 v.addEventListener('ended',()=>{if(modo==='pelicula'){v.currentTime=0;v.play().catch(()=>coge(0))}});
 E.addEventListener('pointerdown',e=>{if(e.button||e.target.closest('button'))return;resto();arr={x:e.clientX,y:e.clientY,a:null,t:e.timeStamp};vel=0});
 E.addEventListener('pointermove',e=>{if(!arr)return;if(arr.a===null){if(Math.abs(e.clientX-arr.x)<6)return;coge();arr.a=ang;arr.x=e.clientX;arr.u=e.clientX;try{E.setPointerCapture(e.pointerId)}catch{}}const k=300/Math.min(innerWidth,620);const na=arr.a-(e.clientX-arr.x)*k,dt=Math.max(8,e.timeStamp-arr.t);vel=.6*vel+.4*(na-ang)/dt*16;ang=na;arr.t=e.timeStamp});
 const fin=()=>{arr=null};E.addEventListener('pointerup',fin);E.addEventListener('pointercancel',fin);
 g.addEventListener('keydown',e=>{const d={ArrowLeft:-8,ArrowRight:8}[e.key];if(d){e.preventDefault();resto();coge();ang+=d}});
 const su=q('.suelta');if(quieto)su.textContent='Ver el anuncio';su.addEventListener('click',()=>{su.textContent='Repetir';empieza()});
 foto.addEventListener('click',()=>{if(!E.classList.contains('vivo'))return empieza();if(E.classList.toggle('mira'))v.pause();else if(modo==='pelicula')v.play().catch(()=>coge(0))});
 new IntersectionObserver(l=>{if(l[0].isIntersecting)prepara()},{rootMargin:'110% 0px'}).observe(E);
 new IntersectionObserver(l=>{visible=l[0].intersectionRatio>.55;if(visible&&modo==='espera'){modo='foto';const va=()=>quieto?coge(0):empieza();reloj=setTimeout(()=>v.readyState>2?va():(v.addEventListener('canplay',va,{once:true}),setTimeout(()=>modo==='foto'&&coge(0),6000)),1150)}else if(modo==='pelicula'&&!E.classList.contains('mira'))visible?v.play().catch(()=>coge(0)):v.pause()},{threshold:[0,.55,.6]}).observe(E);
 let c=0;return()=>{if(!visible)return;if(modo==='mano'){if(!arr){ang+=vel;vel*=.95;if(Math.abs(vel)<.02)vel=0}pinta()}else if(++c%4===0&&v.readyState>1)orla(v,v.videoWidth,v.videoHeight)}});
(function sigue(){for(const a of actos)a();requestAnimationFrame(sigue)})();
const mo=document.getElementById('movil'),pa=document.getElementById('pase');
document.getElementById('fmt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;mo.dataset.f=b.dataset.f;for(const o of b.parentNode.children)o.setAttribute('aria-pressed',o===b)});
new IntersectionObserver(l=>{if(l[0].isIntersecting){if(!pa.src){if(quieto){pa.preload='auto';pa.controls=true;pa.addEventListener('loadedmetadata',()=>pa.currentTime=1.5,{once:true})}pa.src=pa.dataset.src}if(!quieto)pa.play().catch(()=>{})}else pa.pause()},{threshold:.2}).observe(mo);
