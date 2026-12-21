const notice = document.querySelector('#aviso');
let pending = false;
document.querySelectorAll('.dm').forEach(link => {
  link.addEventListener('click', async event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (pending) return;
    pending = true;
    const word = link.previousElementSibling.querySelector('strong').textContent;
    let copied = false;
    try {
      copied = await Promise.race([
        navigator.clipboard.writeText(word).then(() => true),
        new Promise(resolve => setTimeout(() => resolve(false), 1500))
      ]);
    } catch {
      // Algunos navegadores integrados impiden acceder al portapapeles.
    }
    notice.textContent = copied
      ? word + ' se ha copiado. Pégala en el chat.'
      : 'Escribe ' + word + ' a mano en el chat de Instagram.';
    setTimeout(() => {
      pending = false;
      notice.textContent = '';
      location.assign(link.href);
    }, copied ? 1600 : 2400);
  });
});
const dialog=document.querySelector('dialog');
const video=dialog.querySelector('video');
const openClip=document.querySelector('#ver');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
openClip.hidden=false;
openClip.onclick=()=>{
  dialog.showModal();
  if(!video.poster){
    video.poster=video.dataset.poster;
    video.querySelectorAll('source').forEach(source=>source.src=source.dataset.src);
    video.load();
  }
  video.loop=!motion.matches;
  video.play().catch(()=>{});
};
dialog.onclose=()=>video.pause();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};

const scene=document.querySelector('#escena');
const loadScript=src=>new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.onload=resolve;
  script.onerror=reject;
  script.src=src;
  document.head.append(script);
});
async function enhance(){
  const canvas=document.createElement('canvas');
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(context)import('./vendor/scene.js').then(m=>m.mount(scene,canvas,context,motion)).catch(()=>canvas.remove());
  if(motion.matches)return;
  await loadScript('vendor/gsap.min.js');
  await loadScript('vendor/ScrollTrigger.min.js');
  gsap.registerPlugin(ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
    gsap.to(scene,{yPercent:5,ease:'none',scrollTrigger:{trigger:scene,start:'center center',end:'bottom top',scrub:true}});
    gsap.from('#servicios h2',{x:-12,ease:'none',scrollTrigger:{trigger:'#servicios',start:'top bottom',end:'top 55%',scrub:true}});
  });
}
let started=false;
function startScene(){
  if(started)return;
  started=true;
  enhance().catch(()=>{});
}
for(const type of ['pointermove','pointerdown','keydown','scroll']){
  window.addEventListener(type,startScene,{once:true,passive:true});
}
motion.addEventListener('change',startScene);
window.addEventListener('load',()=>setTimeout(startScene,3200));


const rail = document.querySelector('.rail');
const strip = rail.querySelector('nav');
const [prev, next, toggle] = rail.querySelectorAll('button');
const items = Array.from(document.querySelectorAll('.cards article'), card => {
  const link = document.createElement('a');
  link.href = '#' + card.id;
  link.textContent = card.querySelector('h3').textContent;
  strip.append(link);
  return link;
});
rail.hidden = false;
function advance(step) {
  const positions = items.map(a => a.offsetLeft);
  const x = strip.scrollLeft;
  const end = strip.scrollWidth - strip.clientWidth;
  const left = step > 0
    ? (x >= end - 2 ? 0 : positions.find(v => v > x + 2) ?? end)
    : (x <= 2 ? end : positions.filter(v => v < x - 2).pop() ?? 0);
  strip.scrollTo({left, behavior: motion.matches ? 'instant' : 'smooth'});
}
let visible = false;
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(rail);
let timer;
function autoplay(play) {
  clearInterval(timer);
  if (play) timer = setInterval(() => { if (visible && !document.hidden) advance(1); }, 3500);
  else timer = null;
  toggle.setAttribute('aria-label', play ? 'Pausar carrusel' : 'Reproducir carrusel');
  toggle.querySelector('path').setAttribute('d', play ? 'M8 5v14M16 5v14' : 'M6 4l13 8-13 8z');
}
prev.onclick = () => { autoplay(false); advance(-1); };
next.onclick = () => { autoplay(false); advance(1); };
toggle.onclick = () => autoplay(!timer);
for (const type of ['focusin','pointerdown','wheel']) {
  strip.addEventListener(type, () => autoplay(false), {passive:true});
}
function syncMotion() {
  toggle.hidden = motion.matches;
  autoplay(!motion.matches);
}
motion.addEventListener('change', syncMotion);
syncMotion();
