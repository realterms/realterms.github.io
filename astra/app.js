const $=q=>document.querySelector(q), services=[
['WEB','Páginas web profesionales','Enseña tus trabajos, explica qué haces y recibe solicitudes de presupuesto.','Reformas'],
['TIENDA','Tiendas online','Tus clientes eligen, pagan y te dicen dónde recibir el pedido.','Tienda'],
['PISO','Visita 3D para inmobiliarias','Recorre las estancias, cambia la luz y reserva una visita sin salir del plano.','Visita 3D'],
['LANDING','Landing pages para captar clientes','Convierte las visitas de un anuncio en solicitudes de una primera consulta.','Clínicas'],
['CITAS','Reservas y citas online','Tus clientes ven los huecos libres y reservan sin llamarte.','Reservas'],
['RESPUESTA','Respuesta automática en WhatsApp e Instagram','Resuelve dudas sobre precios, horarios y citas aunque estés atendiendo.','Chat'],
['AGENDA','Recordatorios de citas y lista de espera','Si alguien cancela, ofrece el hueco a quien está esperando.'],
['GOOGLE','SEO local y ficha de Google','Facilita que te encuentren en tu barrio y lleguen a tu puerta.'],
['CARTA','Carta digital con QR para restaurantes','Enseña tus platos y recoge pedidos desde la mesa.','Carta QR'],
['PRESUPUESTO','Calculadora de presupuestos','Da una estimación al momento según las medidas y los acabados.'],
['CRM','CRM y seguimiento de clientes','Consulta quién espera respuesta y programa la próxima llamada.'],
['AUTO','Automatización de facturas, emails y tareas','Al cerrar un trabajo, prepara la factura, envíala y deja anotado el cobro pendiente.'],
['TELEFONO','Asistente telefónico 24/7','Atiende llamadas a cualquier hora y recoge encargos.'],
['DATOS','Paneles de datos e integraciones','Conecta tu tienda y tu caja para ver las ventas en un solo sitio.'],
['SOFTWARE','Software a medida y SaaS','Organiza tu negocio con una aplicación adaptada a tu forma de trabajar.']]
const arrow='<span aria-hidden="true">↗</span>',dm='https://ig.me/m/realterms.ia'
$('#list').innerHTML=services.map(([key,title,desc],i)=>`<article><div><h3>${title}</h3><p>${desc}</p></div><div class="links"><button class="btn" data-demo="${i}" aria-label="Ver demo de ${title}">Ver demo</button><a class="dm" data-key="${key}">Pide info ${arrow}</a></div></article>`).join('')
for(const a of document.querySelectorAll('.dm')){
 a.href=dm;a.target='_blank';a.rel='noopener'
 if(a.classList.contains('btn'))a.insertAdjacentHTML('beforeend',arrow)
 a.onclick=async()=>{let key=a.dataset.key,out=$('dialog[open] output')||$('body>output')
 try{await navigator.clipboard.writeText(key);out.textContent='Copiado · '+key}catch{out.textContent='Escribe en Instagram «'+key+'»'}
 setTimeout(()=>out.textContent='',4500)}
}
const fan=$('#fan'),reduce=matchMedia('(prefers-reduced-motion: reduce)')
const cards=[
 [4,'calendar','<b>Martes</b><em>16</em><i>10:30 · Corte</i>'],
 [2,'flat','<b>Casa Sol</b><img src="media/piso.webp" alt="">'],
 [1,'soda','<b>Zimo</b><img src="media/c0.svg" alt="">'],
 [0,'work','<video muted playsinline preload="none" poster="media/obra.webp" aria-hidden="true"></video>'],
 [5,'chat','<img src="media/clay_1260.webp" alt=""><i>¿Tenéis hueco?</i><i>¡Sí! A las 17:00</i>'],
 [8,'food','<b>La Mesa</b><img src="media/plato2.webp" alt="">'],
 [3,'clinic','<img src="media/clay_1150.webp" alt="">']]
fan.innerHTML=cards.map(([i,c,html])=>`<button data-demo="${i}" class="poster ${c}" aria-description="Ver demo de ${services[i][1]}">${html}<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4L21 12 7 20Z"/></svg>${services[i][3]}</span></button>`).join('')
let center=3,start=null,swiped=false
function position(){
 Array.from(fan.children).forEach((el,i)=>{
 const n=(i-center+10)%7-3
 el.style.transitionDuration=Math.abs(Number(el.style.getPropertyValue('--n'))-n)>1?'0s':'';el.style.setProperty('--n',n);el.style.setProperty('--s',n*n);el.tabIndex=n===0?0:-1
 })
}
position()
function move(dir){center=(center+dir+7)%7;position()}
$('#next').onclick=()=>move(1);$('#prev').onclick=()=>move(-1)
fan.onpointerdown=e=>{start=e.clientX;swiped=false;e.target.closest('button').setPointerCapture(e.pointerId)}
fan.onpointermove=e=>{if(start!==null){let d=e.clientX-start;fan.style.translate=d+'px';if(Math.abs(d)>8)swiped=true}}
fan.onlostpointercapture=e=>{if(start!==null&&swiped)move(e.clientX<start?1:-1);start=null;fan.style.translate=''}
fan.onkeydown=e=>{if(e.key.startsWith('Arrow')){move(e.key==='ArrowLeft'?-1:1);fan.children[center].focus({preventScroll:true})}}
const video=$('video')
video.parentElement.onmouseenter=()=>{if(!reduce.matches){video.src='media/obra.mp4';video.play().catch(()=>{});setTimeout(()=>video.pause(),4700)}}
const dialog=$('dialog'),device=$('#device')
let active,dispose,run=0
async function render(){
 const id=++run;dispose?.();device.innerHTML='<p>Cargando ejemplo…</p>'
 try{const demo=await import('./demo.js');if(run===id)dispose=demo.show(active,device)}
 catch(err){device.textContent='No se ha podido abrir. Pulsa Reiniciar para volver a intentarlo.';console.error(err)}
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-demo]')
 if(!button||swiped&&e.detail&&fan.contains(button))return
 active=Number(button.dataset.demo);const [key,title]=services[active]
 $('#dt').textContent='Ejemplo · '+title;$('#want').dataset.key=key;$('#hint').textContent='Al abrir Instagram se copia «'+key+'». Pégalo en el chat.'
 dialog.showModal();render()
})
$('#reset').onclick=render;$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{run++;dispose?.();device.replaceChildren()}
dialog.onclick=e=>{if(e.target===dialog&&e.clientX<dialog.getBoundingClientRect().left||e.clientX>dialog.getBoundingClientRect().right)dialog.close()}



