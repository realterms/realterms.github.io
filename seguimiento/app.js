const TR=['Reforma de baño','Ventanas','Toldo'],IM=[8400,3900,1200],D=[2,5,12];let tr=0,p=0,fin=false;
const TX=()=>[`Hola, Marta. ¿Pudiste ver el presupuesto de ${TR[tr].toLowerCase()}? Si tienes dudas, dime.`,'Hola, Marta. ¿Quieres que ajustemos algo del presupuesto?','Marta, ¿lo dejamos aquí o seguimos adelante? Con un sí o un no me vale.'];
chips($('conf'),TR,0,i=>{tr=i;inicio()});$('quien').textContent='Marta (tu cliente)';$('sub').textContent='Mensajes automáticos desde tu empresa';
function inicio(){turno++;p=0;fin=false;$('men').replaceChildren();msg('dia','Día 0');msg('m y',`Aquí tienes tu presupuesto: ${TR[tr]}, ${eur(IM[tr])}`);pie()}
function pie(){const z=$('pie');z.replaceChildren();if(fin||p>2){bot('Empezar otra vez','big li',inicio,z);return}bot(`Pasar al día ${D[p]}`,'big',()=>{msg('dia',`Día ${D[p]}`);msg('m y',TX()[p]);p++;pie();if(p>2){fin=true;msg('dia','Tres mensajes y se acabó. No molesta más.');pie()}},z);if(p)bot('Contestar como cliente','big az',()=>{fin=true;pie();msg('m','Hola, perdona. Sí, ¿cuándo podríais empezar?');luego(700,()=>{aviso('Aviso para ti','Marta ha contestado. Se paran los mensajes y sigues tú.')})},z)}
inicio();
