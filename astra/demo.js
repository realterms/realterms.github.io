const fruit=['Naranja','Lima','Fresa'], paint=['#ffaf44','#c2e663','#ff94b3']
const sites=[
 ['Reformas','Tajo','Estrena cocina sin mudarte.','Medimos, diseñamos e instalamos en tu casa.','cocina','Pedir presupuesto','#ffba62'],
 ['Restaurante','La Mesa','Hoy comemos aquí.','Cocina de mercado en pleno barrio de las Letras.','plato3','Reservar mesa','#e4ec93'],
 ['Peluquería','Guau','Un corte de pelo y a pasear.','Baño y peluquería canina con cita previa.','clay_1260','Pedir cita','#f8b8da']
]
const rooms=['Plano','Salón','Cocina','Dormitorio','Baño']
const flows=[
 null,null,null,
 ['Centro Alba','Tu primera consulta','Elige qué te interesa. Usaremos el contacto de ejemplo para pedir una llamada.',['Fisioterapia','Podología','Nutrición'],['Espalda y cuello','Pisada y postura','Plan de alimentación'],'Solicitar llamada','Solicitud enviada','Te llamarán por la mañana.'],
 ['Estudio Vera','Reserva tu corte','Viernes · Corte y lavado · 35 min',['10:30','13:00','17:30'],['Con Eva','Con Ana','Con Luis'],'Confirmar cita','Cita reservada','Viernes · Estudio Vera'],
 null,
 ['Clínica Plaza','Recordatorio de mañana','Una persona cancela. Elige la cita que quieres ofrecer a la lista de espera.',['09:00','11:30','16:00'],['Avisa a Julia','Avisa a Martín','Avisa a Isabel'],'Ofrecer el hueco','Hueco cubierto','La primera persona de la lista ha aceptado. Agenda actualizada.'],
 ['Floristería Lila','Flores cerca de mí','Elige una búsqueda y comprueba cómo llegaría un cliente desde tu ficha local.',['Ramos','Plantas','Envíos'],['Ramos desde 18 €','Plantas de interior','Reparto en el barrio'],'Cómo llegar','Ruta preparada','Desde la plaza, gira a la derecha. Sigue por la calle Luna hasta el número 7.'],
 ['La Mesa · Mesa 4','La carta de hoy','Elige un plato para compartir.',['Tomate','Tortilla','Flan'],['Tomate aliñado · 6 €','Tortilla jugosa · 8 €','Flan de huevo · 4 €'],'Pedir a cocina','Pedido en cocina','Mesa 4 · Una ración'],
 ['Pinturas Sur','Pinta tu salón','Elige la superficie de pared y el acabado.',['15 m²','30 m²','45 m²'],['15','30','45'],'Solicitar presupuesto','Solicitud enviada','El pintor revisará las medidas antes de cerrar el precio.'],
 ['Clientes · Hoy','Llamadas pendientes','Elige una ficha para programar el seguimiento.',['Lucía','Carlos','Sara'],['Espera presupuesto de obra','Pidió una segunda visita','Pendiente de renovar el bono'],'Programar llamada','Llamada programada','Mañana a las 10:00 · Aviso 15 min antes'],
 ['Taller Norte','Cierra un trabajo','Al cerrar la orden se activan la facturación y el seguimiento.',['Aceite','Frenos','Revisión'],['F-041 · 65 €','F-042 · 140 €','F-043 · 85 €'],'Cerrar y facturar','Factura enviada','PDF generado y enviado por email. Tarea creada para revisar el cobro el viernes.'],
 ['Llamada entrante · 22:45','Panadería Sol','«Buenas noches. ¿Qué te guardo para mañana?»',['Dos barras','Una hogaza','Tres bollos'],['2 barras · 2,40 €','1 hogaza · 4 €','3 bollos · 4,50 €'],'Confirmar encargo','Encargo anotado','«Te lo guardamos hasta las 11. ¡Gracias por llamar!»'],
 ['Caja + tienda online','Ventas del día','Compara las ventas del local y de la web.',['Lunes','Martes','Miércoles'],[[210,85],[160,180],[340,120]],'Descargar CSV','Informe preparado','Incluye las dos fuentes y el total del día.'],
 ['Taller de bicis','Órdenes de reparación','Asigna un trabajo al equipo del taller.',['Frenos','Cadena','Rueda'],['Bici 12 · Ajuste','Bici 18 · Sustitución','Bici 24 · Pinchazo'],'Asignar trabajo','En reparación','Orden añadida a la cola del taller.']
]
const euro=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n)
const btn=(a,t,on)=>`<button data-a="${a}" ${on===undefined?'':'aria-pressed="'+on+'"'}>${t}</button>`
const tabs=(arr,i,k='pick')=>'<div class="tabs">'+arr.map((t,j)=>btn(k+j,t,j===i)).join('')+'</div>'
const done=t=>'<button class="action" data-a="done">'+t+'</button>'
export function show(id,el){
 let i=0,j=0,cart=false,night=false,plan,stopped=false,finish=false,qty=1
 const flow=flows[id],find=q=>el.querySelector(q)
 function draw(focus){
 let html=''
 el.className='screen d'+id
 if(id===0){
 let [type,name,title,desc,img,cta,color]=sites[i]
 html=tabs(sites.map(s=>s[0]),i)+tabs(['Color','Editorial','Noche'],j,'alt')+`<div class="site theme${j}" style="--tone:${color}"><img src="media/${img}.webp" alt=""><div><b>${name}</b><h3>${title}</h3><p>${desc}</p>${done(cta)}</div></div>`
 }else if(id===1){
 el.style.setProperty('--tone',paint[i])
 html=`<div class="shop"><strong>Zimo · Refresco con gas</strong><div class="can"><b>${fruit[i]}</b><i></i><i></i><i></i><img src="media/c${i}.svg" alt="Lata de ${fruit[i]}"></div>
 ${cart?`<p>Carrito · ${fruit[i]} · Pack de 6</p><div class="tabs">${btn('less','−')}<strong>${qty}</strong>${btn('more','+')}${btn('back','Cambiar sabor')}</div><label>Entrega <select aria-label="Entrega"><option>Calle Sol, 8</option><option>Recoger en tienda</option></select></label>${done('Pagar '+euro(qty*12))}`:
 tabs(fruit,i)+done('Añadir al carrito · 12 €')+'<small>6 latas de 33 cl · Pago de ejemplo</small>'}</div>`
 }else if(id===2){
 html=`<div class="house"><strong>Casa Sol · 2 habitaciones</strong><div class="model" aria-label="Maqueta interactiva del piso"><img src="media/piso.webp" alt="Plano de Casa Sol"></div>
 ${tabs(rooms,i)}<div class="tabs">${btn('left','Girar ↶')}${btn('night','Ver de noche')}${btn('right','Girar ↷')}</div>
 <label>Visita <select aria-label="Hora de visita"><option>Martes 17:00</option><option>Jueves 11:30</option></select></label>${done('Reservar visita')}</div>`
 }else if(id===5){
 html=`<div class="messenger"><div><img src="media/clay_1260.webp" alt="">Guau · Peluquería canina</div><div class="thread" role="log"><p class="mine">¡Hola! Tengo un perro de pelo largo.</p><p>¡Buenas! Le podemos dar un baño y sanear las puntas. ¿Qué te gustaría saber?</p></div><div class="tabs">${['Horario','Precio','Cita','Ubicación'].map(t=>btn('ask',t)).join('')}</div><form><input name="mensaje" aria-label="Mensaje" maxlength="240" required placeholder="Escribe un mensaje…" autocomplete="off"><button>Enviar</button></form></div>`
 }else{
 let [brand,title,desc,options,values,cta]=flow,v=values[i],preview='<b>'+v+'</b>'
 if(id===3)preview+='<p>Contacto de ejemplo · Ana</p>'
 if(id===4)preview+='<p>25 € · '+options[i]+'</p>'
 if(id===6)preview+='<p>Cancelación · '+options[i]+'</p>'
 if(id===7)preview='<div class="map"><span>Lila</span></div>'+preview+'<p>Calle Luna, 7 · Abierto hasta las 20:00</p>'
 if(id===8)preview='<img class="dish" alt="" src="media/plato'+[0,2,5][i]+'.webp">'+preview
 if(id===9)preview=tabs(['Mate · 9 €/m²','Lavable · 12 €/m²'],j,'alt')+'<h3>'+euro(v*(j?12:9))+'</h3>'
 if(id===11)preview+='<p>Factura en borrador · Envío automático</p>'
 if(id===12)preview='<div class="wave">'+Array.from({length:28},(_,x)=>'<i style="height:'+(8+Math.abs(Math.sin(x*1.72+i)*38))+'px"></i>').join('')+'</div>'+preview
 if(id===13)preview='<h3>'+euro(v[0]+v[1])+'</h3>'+v.map((n,k)=>`<div class="sales">${k?'Web':'Local'} · ${euro(n)}<div style="width:${n/3.5}%"></div></div>`).join('')
 if(id===14)preview+=tabs(['Eva','Juan','Cris'],j,'alt')
 html=`<div class="mini"><strong>${brand}</strong><h3>${title}</h3><p>${desc}</p>${tabs(options,i)}<div class="slip" aria-live="polite">${preview}</div>${done(cta)}</div>`
 }
 el.innerHTML=html
 if(focus)find('[data-a="'+focus+'"]')?.focus({preventScroll:true})
 }
 draw()
 if(id===2)import('./plan.js').then(m=>stopped?null:m.plan(find('.model'))).then(p=>{if(stopped||finish)p?.stop();else if(p){plan=p;find('.model img').hidden=true;p.update(i,night)}}).catch(()=>{if(!stopped&&!finish)find('.model').classList.add('still')})
 function success(title,detail){
 finish=true;plan?.stop()
 el.innerHTML='<div class="success" role="status" tabindex="-1"><span>✓</span><h3>'+title+'</h3><p>'+detail+'</p><small>Ejemplo · Sin cargos ni envíos reales</small></div>'
 find('.success').focus({preventScroll:true})
 }
 let pending=false
 function ask(message){
 const thread=find('.thread'),input=find('input')
 if(!message.trim())return
 function bubble(t,mine=false){
 let p=document.createElement('p');p.textContent=t;if(mine)p.className='mine';thread.append(p);thread.scrollTop=thread.scrollHeight;return p
 }
 bubble(message,true);input.value=''
 let s=message.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),answers=[]
 if(/ubic|donde|direcc|calle|lleg|zona|barrio/.test(s))answers.push('Estamos en la calle Luna, 7, Madrid.')
 if(/horar|abri|abr[ei]|cerr|cierra|hora|sabado|domingo|cuando/.test(s))answers.push('Abrimos de lunes a viernes de 9 a 19 h.')
 if(/precio|cu[aá]nt|cost|vale|tarifa|euro|cuesta|cob[r]?/.test(s))answers.push('Baño 18 €. Baño y corte 32 €.')
 let selecting=pending; if(/cita|reserv|turno|hueco|disponib|manana|hoy|quiero|apunta/.test(s)||pending&&/si|vale|perfecto|ok|claro/.test(s)){
 pending=true;answers.push('Para baño y corte tengo el viernes a las 10:00 o a las 17:00. ¿Cuál prefieres?')
 }
 if((selecting||/cita|reserv|turno|apunta/.test(s))&&/\b(10|17|diez|diecisiete|cinco)\b|tarde|por la manana/.test(s)&&!answers.some(x=>x.startsWith('Abrimos'))){
 const hour=/17|tarde|cinco|diecisiete/.test(s)?17:10
 pending=false;success('Cita confirmada','Viernes · '+hour+':00 · Baño y corte · 32 €');return
 }
 thread.querySelectorAll('button').forEach(button=>button.remove());let reply=bubble(answers.join(' ')||'Puedo ayudarte con horarios, precios, ubicación o una cita. ¿Qué necesitas?')
 if(pending){reply.insertAdjacentHTML('beforeend','<br>'+btn('ask','10:00')+' '+btn('ask','17:00'));thread.scrollTop=thread.scrollHeight}
 }
 el.onsubmit=e=>{e.preventDefault();ask(find('input').value)}
 el.onclick=e=>{
 let b=e.target.closest('button[data-a]');if(!b)return
 const a=b.dataset.a
 if(a==='ask')return ask(b.textContent)
 if(a.startsWith('pick'))i=+a.slice(4)
 if(a.startsWith('alt'))j=+a.slice(3)
 if(id===2&&a!=='done'){
 if(a==='night')night=!night
 find('.house').classList.toggle('dark',night);find('[data-a=night]').textContent=night?'Ver de día':'Ver de noche'
 find('.tabs').querySelectorAll('button').forEach((btn,k)=>btn.setAttribute('aria-pressed',i===k))
 let turn=a==='left'?-.65:a==='right'?.65:0
 plan?.update(i,night,turn)
 const still=find('.model img')
 j+=turn;still.style.transform='scale('+(i?1.8:1)+') rotate('+j+'rad)';still.style.transformOrigin=['center','35% 20%','82% 45%','20% 62%','63% 80%'][i]
 return
 }
 if(a==='back')cart=false
 if(a==='more')qty++
 if(a==='less')qty=Math.max(1,qty-1)
 if(a!=='done')return draw(a)
 if(id===0)return success(['Presupuesto solicitado','Mesa reservada','Cita reservada'][i],['Cocina · Recibirás una propuesta de visita.','Viernes · 21:00 · 2 personas','Viernes · 17:00 · Baño y corte'][i])
 if(id===1){
 if(!cart){cart=true;draw('done');return}
 return success('Pago completado',qty+' × Zimo '+fruit[i]+' · '+euro(qty*12)+' · '+find('select').value)
 }
 if(id===2)return success('Visita reservada','Casa Sol · '+find('select').value)
 let [,,,opts,values,,title,text]=flow,v=values[i]
 if(id===9)v=['Mate','Lavable'][j]+' · '+euro(v*(j?12:9))
 if(id===14)v+=' · '+['Eva','Juan','Cris'][j]
 if(id===13){
 const link=document.createElement('a')
 link.href='data:text/csv;charset=utf-8,'+encodeURIComponent('Dia,Local,Web,Total\n'+[opts[i],...v,v[0]+v[1]].join(','))
 link.download='ventas-ejemplo.csv';link.click();v=euro(v[0]+v[1])
 }
 success(title,opts[i]+' · '+v+'<br>'+text)
 }
 return ()=>{stopped=true;plan?.stop();el.onclick=null;el.onsubmit=null;el.className='';el.removeAttribute('style')}
}

