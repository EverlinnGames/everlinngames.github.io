// Clips play only while on screen, and not at all for people who ask for less motion until they press Play.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('.win video').forEach(v => {
  const b = v.closest('.win').querySelector('.pause'), name = b.getAttribute('aria-label').replace('Pause ', '');
  let held = calm;
  const say = () => { b.textContent = held ? 'Play' : 'Pause'; b.setAttribute('aria-label', (held ? 'Play ' : 'Pause ') + name); };
  let seen = false;
  const run = () => { if (seen && !held) v.play().catch(() => { held = true; say(); }); else v.pause(); };
  b.onclick = () => { held = !held; say(); run(); };
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; run(); }, { threshold: .3 }).observe(v);
  say();
});

// Screenshots open over the page; without this script they are plain links to the pictures.
const box = document.getElementById('viewer');
if (box) {
const pic = box.querySelector('img');
const all = [...document.querySelectorAll('.shots .shot, .win .shot')].filter((a, i, l) => l.findIndex(b => b.href === a.href) === i);
let at = 0;
const show = i => { at = (i + all.length) % all.length; pic.src = all[at].href; pic.alt = all[at].querySelector('img').alt; };
document.querySelectorAll('.shot').forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  show(all.findIndex(s => s.href === a.href));
  box.showModal();
}));
box.addEventListener('click', e => {
  if (e.target.dataset.go) show(at + +e.target.dataset.go);
  else if (e.target === box || 'close' in e.target.dataset) box.close();
});
box.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(at + 1); if (e.key === 'ArrowLeft') show(at - 1); });
}

// Opened from a folder on the computer, not from the web: folder links need the file's name.
if (location.protocol === 'file:') document.querySelectorAll('a[href]').forEach(a => {
  const [p, h] = a.getAttribute('href').split('#');
  if (p.endsWith('/') && !p.includes(':')) a.href = p + 'index.html' + (h ? '#' + h : '');
});

// The toolbar on the game's page lights the key of the window you are looking at.
const keys = new Map([...document.querySelectorAll('.dock a')].map(a => [document.getElementById(a.hash.slice(1)), a]));
if (keys.size) {
  let asked = null;   // the key last pressed wins when two windows side by side are equally in view
  const mark = () => {
    let best = null, most = 0;
    keys.forEach((_, w) => { const r = w.getBoundingClientRect(), n = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0); if (n > most + 4 || (w === asked && n > most - 4 && n > 0)) { most = n; best = w; } });
    keys.forEach((a, w) => w === best ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  keys.forEach((a, w) => a.addEventListener('click', () => { asked = w; mark(); }));
  addEventListener('scroll', mark, { passive: true }); addEventListener('resize', mark); mark();
}
