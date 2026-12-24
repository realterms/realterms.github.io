const a=$('app');let m=80,g=0,u=1,t=15;
function rango(p,id,txt,min,max,v,fn){const c=el('div','',null,p),l=el('label','',txt+' ',c),n=el('span','num',null,l);l.htmlFor=id;const i=el('input','',null,c);i.type='range';i.id=id;i.min=min;i.max=max;i.value=v;const f=()=>{n.textContent=fn(+i.value);pinta()};i.addEventListener('input',f);f()}
const c1=el('div','card',null,a),c2=el('div','card',null,a),c3=el('div','card',null,a),c4=el('div','card',null,a),pr=el('div','num','',c4);
function pinta(){if(!pr)return;const x=m*(t+(g?9:0))+(u?m*2:0);pr.textContent=`${eur(Math.round(x*.912/10)*10)} a ${eur(Math.round(x*1.088/10)*10)}`}
rango(c1,'me','Metros del piso',30,160,80,v=>{m=v;return v+' m²'});
el('h2','','¿Hay que quitar gotelé?',c2);chips(c2,['No','Sí'],0,i=>{g=i;pinta()});el('h2','','¿Hay muebles dentro?',c3);chips(c3,['No','Sí'],1,i=>{u=i;pinta()});
const h4=el("h2","","Precio orientativo");c4.prepend(h4);el("p","","Se confirma en la visita.",c4);
const c5=el('div','card',null,a);el('h2','','Esto solo lo ves tú, el pintor',c5);rango(c5,'ta','Tu precio por metro',8,30,15,v=>{t=v;return eur(v)});
