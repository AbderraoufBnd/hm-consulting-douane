// La pastille WhatsApp flottante apparaît quand celle de l'accueil n'est plus visible.
const glass = document.querySelector('.glass');
if (glass) new IntersectionObserver(e => document.querySelector('.wa').classList.toggle('away', e[0].isIntersecting)).observe(glass);

// Film d'accueil : version légère sur mobile, image fixe si l'internaute limite les animations ou les données.
const film = document.querySelector('.film');
if (film) {
  const btn = document.querySelector('.pause');
  const sync = () => {
    btn.classList.toggle('paused', film.paused);
    btn.setAttribute('aria-label', film.paused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
  };
  const load = () => { if (!film.src) film.src = innerWidth < 821 ? film.dataset.small : film.dataset.src; };
  const play = () => { load(); return film.play().catch(sync); };
  film.muted = true; btn.hidden = false;
  film.addEventListener('play', sync); film.addEventListener('pause', sync);
  btn.addEventListener('click', () => film.paused ? play() : film.pause());
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData) sync(); else play();
}

// Faisceaux de l'accueil : emmêlés à gauche, ordonnés face à chaque domaine à droite.
const svg = document.querySelector('.threads');
if (svg) {
  const items = [...document.querySelectorAll('.strands li')];
  const colors = ['audit', 'amelioration', 'formation', 'pilotage', 'internalisation'];
  const LINES = 11;
  const draw = () => {
    const box = svg.getBoundingClientRect(), H = box.height;
    const end = items[0].getBoundingClientRect().left - box.left;
    const small = end < 260;
    svg.innerHTML = items.map((li, i) => {
      const r = li.getBoundingClientRect(), target = r.top - box.top + r.height / 2;
      let paths = '';
      for (let k = 0; k < LINES; k++) {
        const u = k / (LINES - 1) - .5;
        let d = '';
        for (let x = -4; x <= end; x += small ? 2 : 5) {
          const t = Math.max(0, x / end);
          const s = Math.min(1, Math.max(0, (t - .18) / .7)), e = s * s * s * (s * (6 * s - 15) + 10);
          const w = small ? 5 : 11;
          const wave = Math.sin(t * w + i * 1.26 + u * 1.5) * .3 + Math.sin(t * w * 1.7 + i * 2.4 - u * 2.2) * .15;
          const y = H * (.5 + wave) * (1 - e) + (target + u * 28) * e;
          d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        paths += `<path d="${d}L${end} ${(target + u * 28).toFixed(1)}"/>`;
      }
      return `<g style="stroke:var(--${colors[i]})">${paths}</g>`;
    }).join('');
  };
  draw();
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { svg.classList.add('play'); o.disconnect(); } }, { threshold: .25 }).observe(svg.parentElement);
  new ResizeObserver(draw).observe(svg);
  document.fonts?.ready.then(draw);
  items.forEach((li, i) => {
    const set = on => { svg.classList.toggle('focus', on); svg.children[i]?.classList.toggle('on', on); };
    li.addEventListener('pointerenter', e => e.pointerType === 'mouse' && set(true));
    li.addEventListener('pointerleave', () => set(false));
    li.addEventListener('focusin', () => set(true)); li.addEventListener('focusout', () => set(false));
  });
}

const form = document.querySelector('form');
if (form) {
  const done = document.querySelector('.done');
  const check = (el, msg) => {
    const err = document.getElementById(el.id + '-err');
    err.textContent = msg; err.hidden = !msg;
    msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
    return !msg;
  };
  const { email, message } = form.elements;
  const vEmail = () => check(email, !email.value.trim() ? 'Indiquez votre adresse e-mail pour recevoir une réponse.' : email.validity.valid ? '' : 'Vérifiez l’adresse, par exemple nom@entreprise.fr.');
  const vMsg = () => check(message, message.value.trim() ? '' : 'Décrivez votre besoin en quelques mots.');
  email.addEventListener('input', () => email.hasAttribute('aria-invalid') && vEmail());
  message.addEventListener('input', () => message.hasAttribute('aria-invalid') && vMsg());
  form.addEventListener('submit', e => {
    e.preventDefault();
    const a = vEmail(), b = vMsg();
    if (!a) return email.focus();
    if (!b) return message.focus();
    if (form.elements.site.value) return;
    // Démonstration : brancher ici le service d'envoi à la mise en ligne définitive.
    done.querySelector('[data-mail]').textContent = email.value.trim();
    form.hidden = true; done.hidden = false; done.focus();
  });
  done.querySelector('button').addEventListener('click', () => { form.reset(); done.hidden = true; form.hidden = false; email.focus(); });
}
