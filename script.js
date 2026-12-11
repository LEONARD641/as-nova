(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* Header : état au scroll */
  const header = $('#header');
  const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menu mobile */
  const burger = $('#burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 860) setMenu(false); });

  /* Lien actif selon la section */
  const links = $$('.menu a[href^="#"]:not(.btn)');
  const sections = links.map(l => $(l.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* Apparition au scroll (avec léger décalage dans les grilles) */
  $$('.teams-grid, .news-grid, .stats-grid, .sponsors, .values').forEach(group => {
    $$('.reveal', group).forEach((el, i) => el.style.setProperty('--d', (i % 4) * 0.08 + 's'));
  });
  const io = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); obs.unobserve(en.target); }
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => io.observe(el));

  /* Compteurs */
  const counters = $$('[data-count]');
  const cio = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, dur = 1400, t0 = performance.now();
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      obs.unobserve(el);
    });
  }, { threshold: 0.6 });
  counters.forEach(c => cio.observe(c));

  /* Compte à rebours – prochain match */
  const target = new Date('2026-12-19T18:00:00+01:00').getTime();
  const cd = $('#countdown');
  const pad = n => String(n).padStart(2, '0');
  const updateCd = () => {
    let diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 864e5); diff %= 864e5;
    const h = Math.floor(diff / 36e5); diff %= 36e5;
    const m = Math.floor(diff / 6e4);
    const s = Math.floor((diff % 6e4) / 1e3);
    const v = { d, h, m, s };
    Object.keys(v).forEach(k => { $(`[data-u="${k}"]`, cd).textContent = pad(v[k]); });
  };
  updateCd();
  setInterval(updateCd, 1000);

  /* Filtre des équipes */
  const chips = $$('.chip');
  const teams = $$('.team');
  chips.forEach(chip => chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.toggle('active', c === chip));
    const f = chip.dataset.filter;
    teams.forEach(t => {
      const show = f === 'all' || t.dataset.cat === f;
      t.classList.toggle('hide', !show);
      if (show) t.classList.add('in');
    });
  }));

  /* Formulaire de contact (démonstration, sans envoi réel) */
  const form = $('#form');
  const success = $('#success');
  const rules = {
    name: v => v.trim().length >= 2 || 'Veuillez indiquer votre nom.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || 'Adresse e-mail invalide.',
    message: v => v.trim().length >= 10 || 'Votre message est trop court (10 caractères min.).'
  };
  const check = input => {
    const rule = rules[input.name];
    if (!rule) return true;
    const res = rule(input.value);
    const field = input.closest('.field');
    field.classList.toggle('invalid', res !== true);
    $('.err', field).textContent = res === true ? '' : res;
    return res === true;
  };
  $$('input, textarea', form).forEach(i => i.addEventListener('blur', () => check(i)));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = $$('input, textarea', form).map(check).every(Boolean);
    if (!ok) return;
    form.reset();
    success.hidden = false;
    setTimeout(() => { success.hidden = true; }, 6000);
  });
})();
