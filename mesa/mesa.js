// Mesa interactiva: coger piezas de una vitrina y colocarlas. Todo el texto entra con textContent. No guarda ni envía nada.
'use strict';(()=>{const C=window.TIENDA,$=i=>document.getElementById(i),L=$('lienzo'),eur=n=>n+' €';
const el=(t,c,p,txt)=>{const e=document.createElement(t);if(c)e.className=c;if(txt!=null)e.textContent=txt;(p||L).append(e);return e};
const img=(n,p,w)=>{const i=el('img','',p);i.src='arte/'+n+'.webp';i.alt='';i.draggable=false;if(w)i.style.width=w+'px';return i};
const pon=(e,x,y,w)=>{e.style.left=x+'px';e.style.top=y+'px';if(w)e.style.width=w+'px';return e};
let D,K=1,OX=0,OY=0,puestas=[],llevo=null,ini=null,raton={x:-900,y:0},vista={x:-900,y:0,g:0},movido=false,cerrada=false;
const nodo={fondo:el('div','fondo',null,C.fondo),h1:el('h1','',null,C.nombre),paso:el('p','paso',null,C.pasos[0]),vit:el('div','base'),caja:el('div','base'),ticket:el('aside'),cta:el('button','cta',null,C.cerrar),demo:el('p','demo',null,C.aviso)};
nodo.ticket.id='ticket';nodo.cta.type='button';nodo.cta.disabled=true;img('vitrina',nodo.vit).style.width='100%';img('caja',nodo.caja).style.width='100%';
el('b','',nodo.ticket,C.ticket);const ul=el('ul','',nodo.ticket),tot=el('p','',nodo.ticket);el('span','',tot,'Total');const totn=el('span','',tot,'0 €');
const base=C.base?(()=>{const e=el('div','base');img(C.base,e).style.width='100%';return e})():null;
const huecos=C.huecos.map(()=>el('i','hueco')),piezas=C.piezas.map((p,i)=>{const b=el('button','pieza');b.type='button';b.setAttribute('aria-label',`Añadir ${p[1]}, ${eur(p[2])}`);img(p[0],b);el('span','et',b,eur(p[2]));b.addEventListener('pointerdown',e=>coge(e,i,b));b.addEventListener('click',e=>{if(e.detail===0)vuela(i,b)});return b});
const mano=el('div');mano.id='mano';const manoI=img(C.piezas[0][0],mano),tapa=el('div');tapa.id='tapa';img('tapa',tapa).style.width='100%';
const pinza=document.createElement('div');pinza.id='pinza';img('pinza',pinza);document.body.append(pinza);
// ---- encaje en pantalla: dos composiciones, ancha y vertical
function mide(){const v=innerWidth/innerHeight<.95;D=v?C.vertical:C.ancha;K=Math.min(innerWidth/D.w,innerHeight/D.h);OX=(innerWidth-D.w*K)/2;OY=(innerHeight-D.h*K)/2;L.style.width=D.w+'px';L.style.height=D.h+'px';L.style.transform=`translate(${OX}px,${OY}px) scale(${K})`;
 const r=document.documentElement.style;r.setProperty('--t',D.t+'px');r.setProperty('--t2',D.t2+'px');r.setProperty('--oy',C.oy);r.setProperty('--alto',D.lista+'px');
 pon(nodo.fondo,...D.fondo);nodo.fondo.style.fontSize=D.fondoT+'px';pon(nodo.h1,...D.h1);nodo.h1.style.fontSize=D.h1T+'px';pon(nodo.paso,...D.paso);pon(nodo.vit,...D.vit);pon(nodo.caja,...D.caja);pon(tapa,...D.tapa);if(base)pon(base,...D.base);pon(nodo.ticket,...D.ticket);pon(nodo.cta,...D.cta);pon(nodo.demo,...D.demo);
 piezas.forEach((b,i)=>pon(b,D.vit[0]+D.vit[2]*(.5+((i%5)-2)*C.px),D.vit[1]+D.vit[2]*C.cy+(i<5?-1:1)*D.vit[2]*C.py));
 huecos.forEach((h,i)=>{const q=sitio(i);pon(h,q.x,q.y)});puestas.forEach((p,i)=>{if(p){const q=sitio(i);pon(p.e,q.x,q.y)}})}
const sitio=i=>({x:D.caja[0]+D.caja[2]*C.huecos[i][0],y:D.caja[1]+D.caja[2]*C.huecos[i][1]});
const aL=e=>({x:(e.clientX-OX)/K,y:(e.clientY-OY)/K});
const libre=()=>{for(const i of C.orden)if(!puestas[i])return i;return -1};
function cerca(p){let m=-1,d=D.t*1.5;huecos.forEach((_,i)=>{if(puestas[i])return;const q=sitio(i),k=Math.hypot(q.x-p.x,q.y+D.t2*(.5-C.oy)*.6-p.y);if(k<d){d=k;m=i}});return m}
// ---- coger, llevar y soltar
function coge(e,i,b){if(cerrada||e.button>0)return;e.preventDefault();b.releasePointerCapture?.(e.pointerId);if(libre()<0){nodo.caja.classList.remove('bota');void nodo.caja.offsetWidth;nodo.caja.classList.add('bota');return}
 llevo=i;movido=false;ini={x:e.clientX,y:e.clientY,b};manoI.src='arte/'+C.piezas[i][0]+'.webp';mano.style.display='block';const p=aL(e);pon(mano,p.x,p.y);pinza.classList.add('coge');L.classList.add('llevo');clic(900,.05)}
addEventListener('pointermove',e=>{raton={x:e.clientX,y:e.clientY};if(e.pointerType==='mouse')document.body.classList.add('lista');if(llevo==null)return;if(Math.hypot(e.clientX-ini.x,e.clientY-ini.y)>10)movido=true;const p=aL(e);pon(mano,p.x,p.y);const c=cerca(p);huecos.forEach((h,i)=>h.classList.toggle('cerca',i===c))});
function suelta(e){if(llevo==null)return;const i=llevo,p=aL(e),c=cerca(p),b=ini.b;llevo=null;mano.style.display='none';pinza.classList.remove('coge');L.classList.remove('llevo');huecos.forEach(h=>h.classList.remove('cerca'));if(!movido)vuela(i,b);else if(c>=0)coloca(i,c)}
addEventListener('pointerup',suelta);addEventListener('pointercancel',()=>{llevo=null;mano.style.display='none';L.classList.remove('llevo');pinza.classList.remove('coge')});
let volando=0;function vuela(i,b){const s=libre();if(s<0||cerrada)return;puestas[s]={i,e:null};const q=sitio(s),f=el('div');f.id='';f.className='vuela';f.style.cssText=`width:${D.t}px;height:${D.t}px;margin:${-D.t/2}px;z-index:8;pointer-events:none`;img(C.piezas[i][0],f).style.width='100%';const x0=parseFloat(b.style.left),y0=parseFloat(b.style.top);pon(f,x0,y0);volando++;
 f.animate([{transform:'none'},{transform:`translate(${(q.x-x0)/2}px,${(q.y-y0)/2-110}px) scale(1.25) rotate(12deg)`,offset:.5},{transform:`translate(${q.x-x0}px,${q.y-y0+D.t2*(.5-C.oy)}px)`}],{duration:420,easing:'cubic-bezier(.4,0,.5,1)'}).finished.then(()=>{f.remove();volando--;puestas[s]=null;coloca(i,s)})}
function coloca(i,s){const q=sitio(s),e=el('button','puesta cae');e.type='button';e.setAttribute('aria-label','Quitar '+C.piezas[i][1]);img(C.piezas[i][0],e);pon(e,q.x,q.y);e.style.setProperty('--g',(C.huecos[s][2]||0)+'deg');e.style.setProperty('--v',(C.vaiven||0)+'deg');e.style.zIndex=4;puestas[s]={i,e};e.addEventListener('click',()=>{if(cerrada)return;e.remove();puestas[s]=null;clic(500,.05);cuenta()});
 const m=base||nodo.caja;m.classList.remove('bota');void m.offsetWidth;m.classList.add('bota');clic(C.tono,.16);cuenta(s)}
function cuenta(n){ul.replaceChildren();let t=C.precioBase||0;if(C.precioBase){const l=el('li','',ul);el('span','',l,C.lineaBase);el('span','',l,eur(C.precioBase))}puestas.forEach((p,s)=>{if(!p||!p.e)return;const l=el('li',s===n?'n':'',ul),d=C.piezas[p.i];el('span','',l,d[1]);el('span','',l,eur(d[2]));t+=d[2]});totn.textContent=eur(t);const k=puestas.filter(p=>p&&p.e).length;nodo.cta.disabled=k<1;nodo.paso.textContent=k===0?C.pasos[0]:k<C.huecos.length?C.pasos[1]:C.pasos[2];return t}
// ---- cerrar la caja y resumen
nodo.cta.addEventListener('click',()=>{if(cerrada||volando)return;cerrada=true;L.classList.add('cerrada');setTimeout(()=>{L.classList.add('golpe');clic(110,.5)},540);setTimeout(fin,1250)});
function fin(){const m=$('mini');m.replaceChildren();puestas.forEach(p=>{if(p&&p.e)img(C.piezas[p.i][0],m)});$('sumaT').textContent=totn.textContent;$('fin').classList.add('si');$('fin').inert=false}
$('otra').addEventListener('click',()=>{puestas.forEach(p=>p&&p.e&&p.e.remove());puestas=[];cerrada=false;L.classList.remove('cerrada','golpe');$('fin').classList.remove('si');$('fin').inert=true;cuenta()});
// ---- sonido corto, solo tras tocar
let au;function clic(f,v){try{au=au||new AudioContext();const t=au.currentTime;for(const[k,a]of f<200?[[1,1],[1.6,.4]]:[[1,1],[2.76,.45],[5.4,.2]]){const o=au.createOscillator(),g=au.createGain();o.frequency.value=f*k;g.gain.setValueAtTime(v*a*.35,t);g.gain.exponentialRampToValueAtTime(1e-4,t+(f<200?.16:.4)/k**.4);o.connect(g).connect(au.destination);o.start(t);o.stop(t+.5)}}catch{}}
// ---- pinza con inercia
(function sigue(){const dx=raton.x-vista.x;vista.x+=dx*.45;vista.y+=(raton.y-vista.y)*.45;vista.g+=(Math.max(-16,Math.min(16,dx*.35))-vista.g)*.2;const z=Math.max(.45,K)*(D?D.pinza:1);pinza.style.transform=`translate(${raton.x}px,${raton.y}px) rotate(${vista.g}deg) scale(${z})`;requestAnimationFrame(sigue)})();
addEventListener('resize',mide);mide();cuenta();document.addEventListener('contextmenu',e=>e.preventDefault())})();
