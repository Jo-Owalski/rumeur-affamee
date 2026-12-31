(function () {
  /* Un bouton dont le lien n'est pas encore posé ne fait rien */
  document.querySelectorAll('.bouton').forEach(b => b.addEventListener('click', e => { if (b.getAttribute('href') === '#') e.preventDefault(); }));

  const racine = document.documentElement;
  if (!racine.classList.contains('anime')) return;
  if (!window.gsap || !window.ScrollTrigger) { racine.className = ''; return; }
  gsap.registerPlugin(ScrollTrigger);
  const $$ = s => gsap.utils.toArray(s);

  /* Titre découpé en lettres */
  $$('h1 span').forEach(m => {
    const t = m.textContent; m.textContent = '';
    for (const c of t) { const i = document.createElement('i'); i.textContent = c; m.append(i); }
  });

  const CENTRE = '252 151';               // centre de la bulle, en unités du logo
  const dome = { svgOrigin: '334 199' };  // la cloche bascule sur son bord droit

  /* Fumée qui monte en continu */
  gsap.set('.fumee', { opacity: 0, transformOrigin: '50% 100%' });
  const fumee = gsap.timeline({ paused: true });
  $$('.fumee').forEach((f, i) => {
    fumee.add(gsap.timeline({ repeat: -1 })
      .fromTo(f, { y: 22, scaleY: .4, opacity: 0 }, { y: 0, scaleY: 1.05, opacity: 1, duration: 1, ease: 'power2.out' })
      .to(f, { skewX: i % 2 ? 7 : -7, duration: .8, ease: 'sine.inOut', yoyo: true, repeat: 1 })
      .to(f, { y: -14, opacity: 0, duration: .8, ease: 'power1.in' }), i * 1.13);
  });

  /* La cloche se soulève, puis se repose */
  function souleve() {
    return gsap.timeline()
      .to('.dome', { y: -30, rotation: 13, ...dome, duration: .5, ease: 'back.out(1.8)' })
      .fromTo('.eclat', { scale: .3, opacity: 0, svgOrigin: '300 165' }, { scale: 1, opacity: 1, duration: .45, stagger: .06, ease: 'back.out(3)' }, .12)
      .to('.dome', { y: 0, rotation: 0, duration: .55, ease: 'bounce.out' }, 1.15)
      .to('.plat', { scaleX: 1.04, transformOrigin: '50% 50%', duration: .09, yoyo: true, repeat: 1 }, 1.33);
  }

  function intro() {
    const r = document.querySelector('.bulle').getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height * .46, L = innerWidth, H = innerHeight;
    const plein = Math.hypot(Math.max(cx, L - cx), Math.max(cy, H - cy)) / (r.width * .44) * 1.1;
    const zoom = Math.min(1.7, L * .9 / (r.width * .8));
    const dx = (L / 2 - cx) / r.width * 253, dy = (H / 2 - cy) / r.width * 253;

    gsap.set('.bulle', { scale: plein, svgOrigin: CENTRE });
    gsap.set('#scene', { scale: zoom, x: dx, y: dy, svgOrigin: CENTRE });
    gsap.set('.eclat', { opacity: 0 });
    racine.classList.remove('attente');

    const tl = gsap.timeline({ onComplete: vie })
      .from('.plat', { scaleX: 0, transformOrigin: '50% 50%', duration: .45, ease: 'back.out(1.6)' }, .1)
      .from('.dome', { y: -H, duration: .75, ease: 'bounce.out' }, .3)
      .add(souleve(), 1.15)
      .add(() => fumee.play(), 1.3)
      .addLabel('bulle', 2.55)
      .to('.bulle', { scale: 1, duration: .95, ease: 'back.out(1.15)' }, 'bulle')
      .to('#scene', { scale: 1, x: 0, y: 0, duration: .95, ease: 'back.out(1.15)' }, 'bulle')
      .from('.lettre', { scale: 0, y: 30, transformOrigin: '50% 100%', duration: .55, stagger: .035, ease: 'back.out(2.2)' }, 'bulle+=.45')
      .from('#volet', { attr: { width: 0 }, duration: .7, ease: 'power2.inOut' }, 'bulle+=.95')
      .from('h1 i', { y: '-110vh', rotation: () => gsap.utils.random(-25, 25), duration: .9, stagger: .05, ease: 'bounce.out' }, 'bulle+=.55')
      .from('.suite', { y: 40, opacity: 0, duration: .5, ease: 'back.out(2)' }, 'bulle+=1.9');
    if (scrollY > H * .4) tl.progress(1);   // page rechargée plus bas : pas d'introduction
  }

  /* Après l'introduction : la cloche se soulève de temps en temps, ou au toucher */
  let geste = null;
  function vie() {
    const joue = () => { if (!geste || !geste.isActive()) geste = souleve(); };
    document.getElementById('cloche').addEventListener('click', joue);
    gsap.timeline({ repeat: -1, repeatDelay: 6, delay: 4 }).call(joue);
  }

  /* L'histoire au scroll : la cloche s'ouvre, fume, puis part en livraison */
  function histoire() {
    const phrases = $$('.phrase').map(p => {
      const t = p.textContent; p.textContent = ''; p.setAttribute('aria-label', t);
      return t.split(' ').map((m, i) => {
        const s = document.createElement('span'); s.className = 'mot'; s.setAttribute('aria-hidden', 'true'); s.textContent = m;
        if (i) p.append(' '); p.append(s); return s;
      });
    });
    const entre = m => [m, { x: () => innerWidth, rotation: 8 }, { x: 0, rotation: 0, duration: 1, stagger: .09, ease: 'power3.out', immediateRender: false }];
    const sort = m => [m, { x: () => -innerWidth, rotation: -8, duration: .8, stagger: .06, ease: 'power2.in' }];
    const noir = '#212121', rouge = '#C62828';

    /* mouvements continus, indépendants du scroll */
    const volutes = gsap.timeline({ paused: true });
    $$('.volute').forEach((v, i) => volutes.add(gsap.timeline({ repeat: -1 })
      .fromTo(v, { y: 26, scaleY: .5, opacity: 0, transformOrigin: '50% 100%' }, { y: 4, scaleY: 1.1, opacity: 1, duration: 1.1, ease: 'power2.out' })
      .to(v, { y: -22, skewX: i % 2 ? 9 : -9, opacity: 0, duration: 1.3, ease: 'sine.in' }), i * .4));
    $$('.balance').forEach((p, i) => gsap.to(p, { rotation: i % 2 ? 3 : -3, transformOrigin: '50% 100%', duration: 1.4 + i * .17, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

    phrases.forEach(m => gsap.set(m, { x: innerWidth, rotation: 8 }));
    gsap.set('.produit', { scale: 0, transformOrigin: '50% 100%' });
    gsap.set('.roues', { opacity: 1 });
    gsap.set('.roue', { scale: 0, transformOrigin: '50% 50%' });
    gsap.set('.traits rect', { scaleX: 0, transformOrigin: '100% 50%' });
    gsap.set('.traits', { opacity: 1 });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: { trigger: '.histoire', start: 'top 55%', end: 'bottom bottom', scrub: .7, invalidateOnRefresh: true, onToggle: s => volutes.paused(!s.isActive) }
    })
      /* 1. les produits locaux */
      .fromTo(...entre(phrases[0]), .1)
      .to('.couvercle', { y: -112, rotation: 9, svgOrigin: '249 199', duration: 1, ease: 'back.out(1.4)' }, .7)
      .to('.produit', { scale: 1, duration: .8, stagger: .12, ease: 'back.out(1.9)' }, .85)
      /* 2. les plats chauds */
      .to(...sort(phrases[0]), 3)
      .to('.produit', { scale: 0, duration: .6, ease: 'back.in(1.4)' }, 3.05)
      .to('.couvercle', { y: 0, rotation: 0, duration: .7, ease: 'bounce.out' }, 3.5)
      .to('.histoire', { '--fond': noir, duration: .7 }, 3.3)
      .fromTo(...entre(phrases[1]), 3.8)
      .to('.vapeur', { opacity: 1, duration: .5 }, 4.2)
      /* 3. la livraison */
      .to(...sort(phrases[1]), 6.2)
      .to('.vapeur', { opacity: 0, duration: .5 }, 6.3)
      .to('.histoire', { '--fond': rouge, duration: .7 }, 6.5)
      .fromTo(...entre(phrases[2]), 7)
      .to('.roue', { scale: 1, duration: .6, stagger: .12, ease: 'back.out(2.4)' }, 7.2)
      .to('.traits rect', { scaleX: 1, duration: .5, stagger: .1 }, 7.9)
      .to('#convoi', { x: -22, rotation: -3, svgOrigin: '196 254', duration: .5 }, 8.5)
      .to('#convoi', { x: () => (innerWidth / 2 + 60) / document.getElementById('grande').clientWidth * 252 + 160, rotation: 0, duration: 1.5, ease: 'power2.in' }, 9.1)
      .to('.roue', { rotation: 900, duration: 2.1, ease: 'power2.in' }, 8.5);

    /* photos de fond : apparition, léger glissement, disparition */
    const fond = (c, voile, de, a) => {
      tl.to(c, { opacity: voile, duration: .8 }, de).fromTo(c, { yPercent: 7 }, { yPercent: -7, duration: a - de + .6, ease: 'none' }, de);
      if (a < 10) tl.to(c, { opacity: 0, duration: .6 }, a);
    };
    fond('.f-locale', .5, .1, 3.1);
    fond('.f-plats', .5, 3.6, 6.3);
    fond('.f-livraison', .5, 6.9, 10.6);

    /* ils montent du bas, flottent autour de la cloche, puis s'envolent par le haut */
    const vol = (groupe, de, a) => $$(groupe + ' .produitphoto').forEach((p, i) => {
      const prof = +p.dataset.profondeur;
      gsap.set(p, { y: () => innerHeight * 1.3 });
      tl.fromTo(p, { y: () => innerHeight * 1.3, rotation: i % 2 ? 50 : -50 }, { y: 0, rotation: 0, duration: 1.1, ease: 'back.out(1.1)', immediateRender: false }, de + i * .1)
        .to(p, { y: () => (innerHeight > innerWidth ? -8 : -50) * prof, duration: a - de - 1.1 - i * .1, ease: 'none' }, de + 1.1 + i * .1)
        .to(p, { y: () => -innerHeight * 1.4, rotation: i % 2 ? -40 : 40, duration: .8, ease: 'power2.in' }, a + i * .05);
    });
    vol('.vol-produits', .7, 2.95);
    vol('.vol-plats', 4, 6.1);
  }

  /* Repère de défilement */
  gsap.fromTo('.molette', { attr: { cy: 13 }, opacity: 1 }, { attr: { cy: 30 }, opacity: 0, duration: 1.3, ease: 'power2.inOut', repeat: -1, repeatDelay: .4 });
  gsap.to('.suite svg', { opacity: 0, scrollTrigger: { start: 40, end: 220, scrub: true } });

  const debout = innerHeight > innerWidth;
  /* Produits et plats : un flottement léger, en continu */
  $$('.flotte').forEach((f, i) => gsap.to(f, { y: debout ? 6 : 14, rotation: (i % 2 ? 1 : -1) * (debout ? 2.5 : 5), duration: 2.4 + i * .23, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

  /* L'accueil s'écarte doucement quand on descend */
  gsap.timeline({ scrollTrigger: { trigger: '.accueil', start: 'top top', end: 'bottom top', scrub: true } })
    .to('h1', { yPercent: 45, ease: 'none' }, 0).to('#cloche', { yPercent: 12, scale: .94, ease: 'none' }, 0);

  /* Les partenaires */
  function partenaires() {
    const h = document.querySelector('h2'), t = h.textContent; h.textContent = ''; h.setAttribute('aria-label', t);
    t.split(' ').forEach((m, i) => { const e = document.createElement('i'); e.textContent = m; e.setAttribute('aria-hidden', 'true'); if (i) h.append(' '); h.append(e); });
    gsap.from('h2 i', { y: 60, opacity: 0, rotation: 6, duration: .7, stagger: .09, ease: 'back.out(1.8)', scrollTrigger: { trigger: 'h2', start: 'top 85%' } });
    gsap.from('.carrousel', { y: 90, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.carrousel', start: 'top 85%' } });
    gsap.from('.bouton', { y: 50, opacity: 0, duration: .7, stagger: .12, ease: 'back.out(1.8)', clearProps: 'all', scrollTrigger: { trigger: '.rejoindre', start: 'top 88%' } });
  }

  /* Carrousel sans fin : il défile seul, et se tire au doigt ou à la souris */
  function carrousel() {
    const boite = document.querySelector('.carrousel'), piste = boite.querySelector('.piste');
    if (piste.offsetWidth <= boite.clientWidth) return; /* tout tient à l'écran : pas de défilement */
    boite.classList.add('defile');
    const cartes = [...piste.children];
    for (let k = 0; k < 2; k++) cartes.forEach(c => { const d = c.cloneNode(true); d.setAttribute('aria-hidden', 'true'); piste.append(d); });
    let x = 0, elan = 0, tire = false, survol = false, dernier = 0, visible = false;
    const pose = gsap.quickSetter(piste, 'x', 'px');
    ScrollTrigger.create({ trigger: boite, start: 'top bottom', end: 'bottom top', onToggle: s => visible = s.isActive });
    gsap.ticker.add((t, dt) => {
      if (!visible) return;
      const tour = piste.scrollWidth / 3;
      if (!tire) { x -= (survol ? 0 : .055 * dt) - elan; elan *= .94; }
      x = ((x % tour) - tour) % tour;
      pose(x);
    });
    boite.addEventListener('pointerdown', e => { tire = true; elan = 0; dernier = e.clientX; boite.setPointerCapture(e.pointerId); boite.classList.add('tire'); });
    boite.addEventListener('pointermove', e => { if (tire) { const d = e.clientX - dernier; x += d; elan = gsap.utils.clamp(-18, 18, d); dernier = e.clientX; } });
    const lache = () => { tire = false; boite.classList.remove('tire'); };
    boite.addEventListener('pointerup', lache); boite.addEventListener('pointercancel', lache);
    boite.addEventListener('pointerenter', e => survol = e.pointerType === 'mouse'); boite.addEventListener('pointerleave', () => survol = false);
  }

  /* Flèche « il y a une suite » : visible de la première phrase jusqu'aux boutons du bas */
  function encore() {
    const fleche = document.querySelector('#encore'), h = document.querySelector('.histoire');
    ScrollTrigger.create({
      trigger: h, start: 'top 55%', endTrigger: '.rejoindre', end: 'top 96%',
      onToggle: s => gsap.to(fleche, { autoAlpha: s.isActive ? 1 : 0, scale: s.isActive ? 1 : .5, duration: .35, ease: 'back.out(2)', overwrite: true }),
      onUpdate: s => gsap.set('#encore .avance', { strokeDasharray: s.progress * 100 + ' 100' })
    });
    /* Un clic mène à la phrase suivante, puis aux partenaires et aux boutons. Depuis l'accueil, défilement normal ;
       ensuite la page descend lentement pour laisser voir l'animation. Le doigt ou la molette reprend la main. */
    let trajet;
    const stop = () => { if (trajet) { trajet.kill(); trajet = null; } };
    ['wheel', 'touchmove', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true }));
    const suite = e => {
      e.preventDefault();
      const y0 = h.offsetTop, L = h.offsetHeight - innerHeight;
      const depart = trajet ? trajet.vars.y : scrollY;
      const arrets = [.2, .5, .8].map(f => y0 + L * f).concat(scrollY + document.querySelector('.partenaires').getBoundingClientRect().top, scrollY + document.querySelector('.rejoindre').getBoundingClientRect().bottom - innerHeight);
      const but = arrets.find(y => y > depart + 40) || document.documentElement.scrollHeight - innerHeight;
      stop();
      if (scrollY < y0 + L * .1) return scrollTo({ top: but, behavior: 'smooth' });
      const pos = { y: scrollY };
      trajet = gsap.to(pos, { y: but, duration: 3.6, ease: 'sine.inOut', onUpdate: () => scrollTo(0, pos.y), onComplete: () => { trajet = null; } });
    };
    fleche.addEventListener('click', suite);
    document.querySelector('.suite').addEventListener('click', suite);
  }

  /* On attend la police, 2 s au plus */
  const polices = document.fonts ? document.fonts.load('40px Shrikhand') : Promise.resolve();
  Promise.race([polices, new Promise(ok => setTimeout(ok, 2000))]).catch(() => {}).then(() => { histoire(); partenaires(); carrousel(); encore(); intro(); ScrollTrigger.refresh(); });
})();
