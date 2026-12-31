const scene = document.querySelector('#scene');
const wind = document.querySelector('#wind');
const keepsake = document.querySelector('#keepsake');
const envelope = document.querySelector('#envelope');
const seal = document.querySelector('#seal');
const paper = document.querySelector('#paper');
const close = document.querySelector('#close');
const read = document.querySelector('#read');
const hint = document.querySelector('#hint');
const ambient = document.querySelector('#ambient');
const pages = [...paper.querySelectorAll('.paper')];
const previousPage = document.querySelector('#previous-page');
const nextPage = document.querySelector('#next-page');
let pageIndex = 0;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

function showPage(index, focus = false) {
  if (index < 0 || index >= pages.length) return;
  pageIndex = index;
  pages.forEach((page, i) => { page.hidden = i !== index; });
  previousPage.disabled = index === 0;
  nextPage.disabled = index === pages.length - 1;
  if (focus) {
    pages[index].focus({ preventScroll: true });
    if (paper.getBoundingClientRect().top < 0) paper.scrollIntoView({ block: 'start' });
  }
}

function drawEnvelope(container) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  const art = document.createElementNS(ns, 'use');
  svg.setAttribute('viewBox', '0 0 380 272');
  art.setAttribute('href', '#closed-art');
  svg.append(art);
  container.append(svg);
}

function startWind() {
  seal.disabled = true;
  if (reducedMotion.matches || !envelope.animate) {
    scene.classList.add('ready');
    seal.disabled = false;
    return;
  }
  const bounds = envelope.getBoundingClientRect();
  const startX = window.innerWidth / 2 - (bounds.left + bounds.width / 2);
  const startY = -bounds.bottom - 70;
  for (let i = 0; i < 42; i++) {
    const letter = document.createElement('span');
    letter.className = 'flying';
    drawEnvelope(letter);
    letter.style.setProperty('--size', `${25 + Math.random() * 42}px`);
    wind.append(letter);
    const side = i % 2 ? 1 : -1;
    const x = side * (15 + Math.random() * 48) * window.innerWidth / 100;
    const y = (35 + Math.random() * 75) * window.innerHeight / 100;
    const flight = letter.animate([
      { transform: 'translate(-50%, -70px) rotate(0deg)', opacity: 0 },
      { opacity: 1, offset: .15 },
      { transform: `translate(${x * .65}px, ${y * .48}px) rotate(${side * 90}deg)`, opacity: 1, offset: .6 },
      { transform: `translate(${x}px, ${y}px) rotate(${side * 220}deg) scale(.65)`, opacity: 0 }
    ], { duration: 850 + Math.random() * 450, delay: i * 15, easing: 'ease-out', fill: 'both' });
    flight.finished.then(() => letter.remove());
  }
  // The interactive envelope itself flies in and settles into its resting position.
  const flight = envelope.animate([
    { transform: `translate(${startX}px, ${startY}px) scale(.12) rotate(-35deg)`, opacity: 0 },
    { opacity: 1, offset: .15 },
    { transform: `translate(${-window.innerWidth * .18}px, ${startY * .48}px) scale(.48) rotate(20deg)`, offset: .48 },
    { transform: 'translate(0, 0) scale(1) rotate(0deg)', opacity: 1 }
  ], { duration: 1600, easing: 'cubic-bezier(.22,.65,.35,1)', fill: 'both' });
  window.setTimeout(() => scene.classList.add('ready'), 850);
  flight.finished.then(() => {
    flight.cancel();
    seal.disabled = false;
  });
}

function setOpen(open) {
  if (!open) showPage(0);
  if (!open) scene.classList.remove('shared-reveal', 'scatter-active');
  else if (!scene.classList.contains('shared-reveal')) scene.classList.add('scatter-active');
  keepsake.classList.remove('preview');
  keepsake.classList.toggle('open', open);
  seal.setAttribute('aria-expanded', String(open));
  seal.disabled = open;
  paper.setAttribute('aria-hidden', String(!open));
  close.hidden = !open;
  read.hidden = true;
  hint.textContent = 'Click the wax seal to open';
  if (open && !ambient.childElementCount && !reducedMotion.matches) {
    const count = 48;
    for (let i = 0; i < count; i++) {
      const letter = document.createElement('span');
      letter.className = 'floater';
      drawEnvelope(letter);
      const pair = Math.floor(i / 2);
      const angle = (pair / (count / 2 - 1) - .5) * 2.7;
      const side = i % 2 ? -1 : 1;
      letter.style.setProperty('--size', `${24 + Math.random() * 34}px`);
      letter.style.setProperty('--dx', `${side * Math.cos(angle) * window.innerWidth * .8}px`);
      letter.style.setProperty('--dy', `${Math.sin(angle) * window.innerHeight * .85}px`);
      letter.style.setProperty('--spin', `${Math.random() * 260 - 130}deg`);
      letter.style.setProperty('--duration', `${1.6 + (pair % 5) * .15}s`);
      letter.style.setProperty('--loop-duration', `${6 + (pair % 5) * .6}s`);
      letter.style.setProperty('--delay', `${pair * .015}s`);
      ambient.append(letter);
    }
  }
  if (open) {
    paper.focus({ preventScroll: true });
    if (window.matchMedia('(max-width: 760px)').matches) window.scrollTo(0, 0);
  } else {
    window.scrollTo(0, 0);
    seal.focus({ preventScroll: true });
  }
}

keepsake.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || seal.disabled || reducedMotion.matches) return;
  const rect = keepsake.getBoundingClientRect();
  const x = Math.max(-1, Math.min(1, (event.clientX - rect.left - rect.width / 2) / (rect.width / 2)));
  const y = Math.max(-1, Math.min(1, (event.clientY - rect.top - rect.height / 2) / (rect.height / 2)));
  envelope.style.setProperty('--ry', `${x * 12}deg`);
  envelope.style.setProperty('--rx', `${-y * 8}deg`);
  envelope.style.setProperty('--rz', `${x * 2}deg`);
});
keepsake.addEventListener('pointerleave', () => {
  for (const property of ['--rx', '--ry', '--rz']) envelope.style.removeProperty(property);
});
seal.addEventListener('click', () => {
  keepsake.classList.add('preview');
  seal.setAttribute('aria-expanded', 'true');
  read.hidden = false;
  hint.textContent = 'Click the letter to read';
  read.focus({ preventScroll: true });
});
read.addEventListener('click', () => {
  if (document.startViewTransition && !reducedMotion.matches && window.matchMedia('(min-width: 761px)').matches) {
    scene.classList.add('shared-reveal');
    const transition = document.startViewTransition(() => setOpen(true));
    transition.ready.then(
      () => scene.classList.add('scatter-active'),
      () => scene.classList.add('scatter-active')
    );
  } else {
    setOpen(true);
  }
});
close.addEventListener('click', () => setOpen(false));
previousPage.addEventListener('click', () => showPage(pageIndex - 1, true));
nextPage.addEventListener('click', () => showPage(pageIndex + 1, true));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && (keepsake.classList.contains('open') || keepsake.classList.contains('preview'))) setOpen(false);
  if (keepsake.classList.contains('open') && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
    event.preventDefault();
    showPage(pageIndex + (event.key === 'ArrowRight' ? 1 : -1), true);
  }
});
startWind();
