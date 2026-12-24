// Utilidades de las demos. Todo el texto entra con textContent, nunca como HTML. No se guarda ni se envía nada.
const $=i=>document.getElementById(i);
function el(tag,cls,txt,padre){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;if(padre)padre.append(e);return e}
function bot(txt,cls,fn,padre){const b=el('button',cls,txt,padre);b.type='button';b.addEventListener('click',fn);return b}
function chips(padre,ops,i0,fn){const c=el('div','chips',null,padre);ops.forEach((o,i)=>{const b=bot(o,'',()=>{[...c.children].forEach(x=>x.setAttribute('aria-pressed',x===b));fn(i)},c);b.setAttribute('aria-pressed',i===i0)});return c}
function msg(cls,txt){const m=el('div',cls,txt,$('men'));$('men').scrollTop=9e9;return m}
function aviso(t,d){const a=el('div','av',null,$('men'));el('small','',t,a);a.append(d);$('men').scrollTop=9e9}
const eur=n=>n.toLocaleString('es-ES',{useGrouping:'always'})+' €';
let turno=0;const luego=(ms,fn)=>{const t=turno;setTimeout(()=>{if(t===turno)fn()},ms)};
