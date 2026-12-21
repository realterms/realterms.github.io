const frames = [...document.querySelectorAll('figure')];
const controls = document.querySelector('.controls');
let current = 0;
controls.hidden = false;
controls.querySelectorAll('button').forEach((button, index) => {
  button.addEventListener('click', () => {
    frames[current].hidden = true;
    current = (current + (index ? 1 : -1) + frames.length) % frames.length;
    frames[current].hidden = false;
    controls.querySelector('span').textContent = (current + 1) + ' / ' + frames.length;
  });
});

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
      ? 'Escribe ' + word + ' en el chat, ya está copiada'
      : 'Escribe ' + word + ' a mano en el chat de Instagram.';
    setTimeout(() => {
      pending = false;
      notice.textContent = '';
      location.assign(link.href);
    }, copied ? 1600 : 2400);
  });
});