/* Bartrainers · landing */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- 1. Arranque: la escuela a través del reloj de arena ---------- */
  const hero = document.querySelector('.hero');
  const film = document.querySelector('.hero-film');
  const intro = document.querySelector('.intro');
  const cross = document.querySelector('.hero-cross');
  const foot = document.querySelector('.hero-foot');
  const nav = document.querySelector('.nav');

  // Silueta del reloj de arena del logo: lados rectos arriba y abajo y cintura estrecha.
  // u, v en 0–1 dentro de la caja; la cintura se abre con el scroll hasta ser un rectángulo.
  const shape = p => {
    const W = film.clientWidth, H = film.clientHeight, mobile = W <= 700;
    const e = ease(p);
    // Empieza del tamaño del reloj de la pantalla de entrada y se abre hasta llenar la pantalla.
    const bw0 = mobile ? W * 0.5 : Math.min(W * 0.3, H * 0.34);
    const bh0 = mobile ? H * 0.34 : H * 0.46;
    const cy0 = mobile ? H * 0.45 : H * 0.5;
    const bw = bw0 + (W - bw0) * e, bh = bh0 + (H - bh0) * e;
    const cx = W / 2, cy = cy0 + (H / 2 - cy0) * e;
    const x0 = cx - bw / 2, y0 = cy - bh / 2;
    const waist = 0.07 + (0.5 - 0.07) * e;
    const pts = [[0, 0], [1, 0], [1, .3], [.5 + waist, .5], [1, .7], [1, 1], [0, 1], [0, .7], [.5 - waist, .5], [0, .3]];
    return `polygon(${pts.map(([u, v]) => `${(x0 + u * bw).toFixed(1)}px ${(y0 + v * bh).toFixed(1)}px`).join(',')})`;
  };

  let lastP = -1;
  const paint = () => {
    if (!hero || !film) return;
    const r = hero.getBoundingClientRect();
    const span = Math.max(1, r.height - innerHeight);
    const p = reduce ? 0 : clamp(-r.top / span);
    nav?.classList.toggle('solid', r.bottom < 80);
    if (Math.abs(p - lastP) < 0.001) return;
    lastP = p;
    // 0–16 %: se va la pantalla del reloj · 6–56 %: el reloj se abre · 50–95 %: la frase cruza
    const pi = clamp(p / 0.16), po = clamp((p - 0.06) / 0.5), pc = clamp((p - 0.5) / 0.45);
    if (intro) { intro.style.opacity = (1 - pi).toFixed(3); intro.style.transform = `scale(${(1 - 0.12 * pi).toFixed(4)})`; }
    film.style.opacity = clamp(po * 5).toFixed(3);
    film.style.clipPath = shape(po);
    film.style.setProperty('--veil', (0.12 + 0.43 * po).toFixed(3));
    if (cross) cross.style.transform = `translateX(calc(${((1 - pc) * 100).toFixed(2)}vw - ${(pc * 100).toFixed(2)}%))`;
    if (foot) { const f = clamp((p - 0.45) / 0.12); foot.style.opacity = f.toFixed(3); foot.style.pointerEvents = f > 0.5 ? '' : 'none'; }
  };
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; paint(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { lastP = -1; onScroll(); });
  paint();

  /* Película: planos que se funden uno en otro, sin cortes secos. */
  const clips = [...document.querySelectorAll('.hero-film .clip')];
  let cur = -1, timer = 0, filmVisible = true;
  const durOf = c => +c.dataset.dur || (c.classList.contains('clip-school') ? 6500 : 2600);
  const show = n => {
    const next = clips[n];
    if (!next) return;
    try { next.currentTime = next.classList.contains('clip-school') || next.dataset.dur ? 0 : 0.3; } catch {}
    next.play().catch(() => {});
    next.classList.add('on');
    const prev = clips[cur];
    if (prev && prev !== next) { prev.classList.remove('on'); setTimeout(() => { if (!prev.classList.contains('on')) prev.pause(); }, 1000); }
    cur = n;
    clearTimeout(timer);
    if (!reduce) timer = setTimeout(advance, durOf(next));
  };
  const advance = () => {
    if (!filmVisible) return;
    // Salta los planos que no han podido cargar.
    for (let k = 1; k <= clips.length; k++) {
      const n = (cur + k) % clips.length;
      if (!clips[n].error) { show(n); return; }
    }
  };
  clips.forEach(c => c.addEventListener('error', () => { if (clips[cur] === c) advance(); }, true));
  if (clips.length) {
    if (reduce) { clips[0].classList.add('on'); }
    else {
      show(0);
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(([en]) => {
          const was = filmVisible;
          filmVisible = en.isIntersecting;
          if (!filmVisible) { clearTimeout(timer); clips.forEach(c => c.pause()); }
          else if (!was) { clips[cur]?.play().catch(() => {}); clearTimeout(timer); timer = setTimeout(advance, 1500); } // solo al volver, no al cargar
        }).observe(hero);
      }
    }
  }

  /* Titular: entra al cargar (y por seguridad a los 1,2 s aunque no lleguen fotogramas). */
  let started = false;
  // El reloj gira (entrada de la película) y, al terminar el giro, empiezan tus 60 horas.
  // Pantalla de entrada: el logo llega boca abajo, gira y funciona como un reloj de arena.
  // La copa del logo es la arena: baja su nivel, corre por el tallo y se acumula en la parte de abajo.
  const ig = document.querySelector('.intro-hg');
  const igLevel = document.getElementById('ig-level'), igPile = document.getElementById('ig-pile');
  const DRAIN = 60000, FLIP = 1600;
  const BOWL_TOP = 8.1, BOWL_H = 12.4, PILE_BOTTOM = 37.3, PILE_H = 7.6;
  const setSand = k => { // k: 0 copa llena, 1 vacía
    igLevel?.setAttribute('y', (BOWL_TOP + BOWL_H * k).toFixed(3));
    igLevel?.setAttribute('height', Math.max(0, BOWL_H * (1 - k)).toFixed(3));
    igPile?.setAttribute('y', (PILE_BOTTOM - PILE_H * k).toFixed(3));
    igPile?.setAttribute('height', (PILE_H * k).toFixed(3));
  };
  const startIntro = () => {
    const count = () => hero?.classList.add('counting');
    if (!ig || reduce) { if (ig) ig.style.setProperty('--rot', '0deg'); setSand(0); count(); return; }
    let rot = 180, k = 0, last = 0, running = false;
    setSand(0);
    const drain = now => {
      if (!running) return;
      k = Math.min(1, k + Math.min(now - last, 100) / DRAIN); last = now;
      setSand(k);
      if (k >= 1) { running = false; ig.classList.remove('flowing'); setTimeout(flip, 1500); return; }
      requestAnimationFrame(drain);
    };
    const flip = () => {
      rot += 180; ig.style.setProperty('--rot', rot + 'deg');
      setTimeout(() => {
        // Tras girar, lo que estaba abajo queda arriba: se recoloca derecho y lleno (con un parpadeo corto).
        if (k >= 1) {
          ig.style.transition = 'none'; ig.style.opacity = '0';
          rot = 0; k = 0; ig.style.setProperty('--rot', '0deg'); setSand(0);
          void ig.getBoundingClientRect(); ig.style.transition = ''; ig.style.opacity = '';
        }
        count();
        running = true; last = performance.now(); ig.classList.add('flowing'); requestAnimationFrame(drain);
      }, FLIP);
    };
    ig.style.setProperty('--rot', '180deg');
    setTimeout(flip, 500);
  };
  const go = () => { if (started) return; started = true; hero?.classList.add('ready'); startIntro(); };

  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 1200);

  /* ---------- 2. Entradas escalonadas por sección ---------- */
  const groups = [
    ['.problema', ['.h2', '.problema-list li', '.problema-turn']],
    ['.reto', ['.h2', '.lead', '.pour-best', '.pour-pair', '.pour-btns']],
    ['.method', ['.h2', '.lead', '.method-figure', '.pillars li', '.ritmo']],
    ['.vicente', ['.quote', '.h3', '.body']],
    ['.app-sec', ['.h2', '.lead', '.app-list li']],
    ['.marquee', ['.marquee-title', '.marquee-view']],
    ['.plan3', ['.h2', '.plan3-list li', '.btn']],
    ['.pricing', ['.pricing-title', '.plan']],
    ['.empresas', ['.h2', '.lead', '.empresas-list li', '.btn']],
    ['.faq', ['.h2', 'details']],
    ['.cta', ['.cta-elapsed', '.h2', '.lead', '.lead-form']],
    ['.foot', ['.foot-logo', '.foot-twist', '.foot-grid > *']],
  ];
  const zooms = document.querySelectorAll('.vicente-photo img, .plan-photo, .cta-bg');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    groups.forEach(([root, parts]) => {
      const r = document.querySelector(root); if (!r) return;
      let i = 0;
      parts.forEach(sel => r.querySelectorAll(sel).forEach(el => {
        el.setAttribute('data-rise', ''); el.style.setProperty('--i', Math.min(i++, 8)); io.observe(el);
      }));
    });
    zooms.forEach(img => { img.setAttribute('data-zoom', ''); io.observe(img); });
  }

  /* ---------- 3. Tu primer ejercicio: free pour a dos manos ---------- */
  const sides = [...document.querySelectorAll('.pour-side')].map(el => ({
    glass: el.querySelector('.glass'), liq: el.querySelector('.liquid'), out: el.querySelector('.pour-ml'),
    pouring: false, t0: 0, ml: null,
  }));
  const pourBtns = [...document.querySelectorAll('.pour-btn')];
  const verdictOut = document.querySelector('.pour-verdict');
  const bestOut = document.getElementById('pour-best');
  const retoCta = document.querySelector('.reto-cta');
  const TARGETS = [30, 45], CAPACITY = 75, RATE = 22; // medidas distintas en cada mano; ml por segundo, como un pourer de velocidad
  sides.forEach((s, i) => { const t = s.glass.querySelector('.target'); if (t) t.style.bottom = `${TARGETS[i] / CAPACITY * 100}%`; });
  let roundDone = true, pourRaf = 0, finT = 0, tries = 0, best = null, lastScore = '';
  try { const v = localStorage.getItem('bt-pour3045-best'); if (v !== null && isFinite(+v)) best = +v; } catch {}
  const fmt = n => n.toFixed(1).replace('.', ',');
  const showBest = () => { if (best !== null) bestOut.textContent = `Tu mejor marca a dos manos: ${fmt(best)} ml de error de media` + (tries ? ` · ${tries} ${tries === 1 ? 'intento' : 'intentos'} hoy` : ''); };

  const resetRound = () => {
    sides.forEach(s => { s.ml = null; s.liq.style.transform = 'scaleY(0)'; s.out.textContent = '— ml'; s.glass.classList.remove('show'); });
    roundDone = false;
  };
  const pourFrame = () => {
    const now = performance.now();
    let any = false;
    sides.forEach(s => {
      if (!s.pouring) return;
      any = true;
      const ml = Math.min((now - s.t0) / 1000 * RATE, CAPACITY);
      s.liq.style.transform = `scaleY(${ml / CAPACITY})`;
      if (ml >= CAPACITY) endPour(s);
    });
    if (any) pourRaf = requestAnimationFrame(pourFrame);
  };
  const beginPour = i => {
    const s = sides[i];
    if (!s || s.pouring) return;
    if (roundDone) resetRound();
    if (s.ml !== null) return; // ese vaso ya está servido en esta ronda
    clearTimeout(finT);
    s.pouring = true; s.t0 = performance.now();
    s.out.textContent = '?? ml';
    pourBtns[i]?.classList.add('pouring');
    verdictOut.textContent = 'Cuenta en tu cabeza.';
    cancelAnimationFrame(pourRaf); pourRaf = requestAnimationFrame(pourFrame);
  };
  const endPour = s => {
    if (!s || !s.pouring) return;
    s.pouring = false;
    pourBtns[sides.indexOf(s)]?.classList.remove('pouring');
    const ml = Math.min((performance.now() - s.t0) / 1000 * RATE, CAPACITY);
    if (ml < 2) { s.ml = null; s.liq.style.transform = 'scaleY(0)'; s.out.textContent = '— ml'; } // un toque, no un servicio
    else { s.ml = ml; s.liq.style.transform = `scaleY(${ml / CAPACITY})`; s.out.textContent = `${fmt(ml)} ml`; }
    if (sides.every(x => !x.pouring)) {
      clearTimeout(finT);
      // Si falta la otra mano, se le da un momento para entrar.
      finT = setTimeout(finishRound, sides.every(x => x.ml !== null) ? 0 : 700);
    }
  };
  const finishRound = () => {
    if (roundDone || sides.some(s => s.pouring)) return;
    const poured = sides.filter(s => s.ml !== null);
    if (!poured.length) { verdictOut.textContent = 'Mantén pulsado mientras sirves.'; return; }
    roundDone = true; tries++;
    poured.forEach(s => s.glass.classList.add('show'));
    const err = poured.reduce((a, s) => a + Math.abs(s.ml - TARGETS[sides.indexOf(s)]), 0) / poured.length;
    if (poured.length < sides.length) {
      verdictOut.textContent = err <= 2 ? 'Bien con una. Ahora prueba con las dos a la vez.' : 'Ahora prueba con las dos botellas a la vez.';
    } else {
      verdictOut.textContent = err <= 1.5 ? 'Clavado en los dos. Tienes mano de barra.'
        : err <= 4 ? 'Cerca. Con método, eso se clava.'
        : 'Se te ha ido. Para eso está la escuela.';
      if (best === null || err < best) { best = err; try { localStorage.setItem('bt-pour3045-best', String(err)); } catch {} }
      lastScore = `Reto a dos manos: ${sides.map((s, i) => `${fmt(s.ml)} de ${TARGETS[i]} ml`).join(' y ')}`;
    }
    showBest();
    if (retoCta) retoCta.hidden = false;
  };
  const endAll = () => sides.forEach(endPour);

  pourBtns.forEach(b => {
    const i = +b.dataset.side;
    b.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} beginPour(i); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, () => endPour(sides[i])));
    b.addEventListener('contextmenu', e => e.preventDefault());
    b.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); beginPour(i); } });
    b.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); endPour(sides[i]); } });
  });
  // Teclas F y J: las dos manos en el ordenador.
  const KEYS = { f: 0, j: 1 };
  const keyOk = e => !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, select, textarea, [contenteditable]') && !document.querySelector('dialog[open]');
  addEventListener('keydown', e => { const i = KEYS[e.key?.toLowerCase()]; if (i === undefined || e.repeat || !keyOk(e)) return; beginPour(i); });
  addEventListener('keyup', e => { const i = KEYS[e.key?.toLowerCase()]; if (i === undefined) return; endPour(sides[i]); });
  addEventListener('blur', endAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) endAll(); });
  if (best !== null) showBest();

  /* ---------- 4. Método: caos → método → reflejo ---------- */
  const svg = document.getElementById('method-svg');
  const drawMethod = () => {
    if (!svg) return;
    const vertical = innerWidth <= 700;
    const W = vertical ? 300 : 1350, H = vertical ? 400 : 260, s = vertical ? 9 : 10, N = 140;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = [];
    for (let k = 0; k < N; k++) {
      const zone = k < 56 ? 0 : k < 92 ? 1 : 2;
      let x, y, fill;
      if (zone === 0) { // caos
        const a = rnd(), b = rnd();
        if (vertical) { x = a * (W - s); y = b * (H / 3 - s); } else { x = a * (W / 3 - s * 2); y = b * (H - s); }
        fill = k % 2 ? '#2c2c2c' : '#454545';
      } else if (zone === 1) { // método: una sola cinta
        const j = k - 56, col = Math.floor(j / 3), row = j % 3;
        if (vertical) { x = W / 2 - s * 1.6 + row * (s + 2); y = H / 3 + col * ((H / 3) / 12); }
        else { x = W / 3 + col * ((W / 3) / 12); y = H / 2 - s * 1.6 + row * (s + 2); }
        fill = '#f3eee5';
      } else { // reflejo: filas ordenadas
        const j = k - 92, cols = vertical ? 8 : 12, col = j % cols, row = Math.floor(j / cols);
        if (vertical) { x = 20 + col * ((W - 40) / cols); y = H * 2 / 3 + 16 + row * (s + 12); }
        else { x = W * 2 / 3 + 20 + col * ((W / 3 - 40) / cols); y = 40 + row * (s + 22); }
        fill = '#d7b479';
      }
      out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s}" height="${s}" rx="${s / 2}" fill="${fill}"/>`);
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = out.join('');
  };
  drawMethod();
  let lastV = innerWidth <= 700;
  addEventListener('resize', () => { const v = innerWidth <= 700; if (v !== lastV) { lastV = v; drawMethod(); } });

  /* ---------- 4b. Tu ritmo: horas a la semana → semanas para las 60 horas ---------- */
  const rIn = document.getElementById('ritmo-h');
  const rHout = document.getElementById('ritmo-hout'), rW = document.getElementById('ritmo-w'), rWl = document.getElementById('ritmo-wl');
  const rEnd = document.getElementById('ritmo-end'), rCta = document.getElementById('ritmo-cta');
  const dFmt = d => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  let ritmoStart = null, ritmoH = 15;
  const ritmo = () => {
    ritmoH = Math.min(30, Math.max(3, +rIn.value || 15));
    const weeks = Math.ceil(60 / ritmoH);
    rHout.textContent = ritmoH; rW.textContent = weeks; rWl.textContent = weeks === 1 ? 'semana' : 'semanas';
    const start = new Date(); start.setHours(12, 0, 0, 0);
    start.setDate(start.getDate() + ((8 - start.getDay()) % 7 || 7)); // el próximo lunes
    const end = new Date(start); end.setDate(end.getDate() + weeks * 7 - 3); // el viernes de la última semana
    ritmoStart = start;
    rEnd.textContent = `Si empiezas el lunes ${dFmt(start)}, terminas hacia el ${dFmt(end)}.`;
    rCta.textContent = `Quiero empezar el ${dFmt(start)}`;
  };
  if (rIn) { rIn.addEventListener('input', ritmo); ritmo(); }

  /* ---------- 5. Leads: todos los «Clase gratis» abren el mismo formulario ---------- */
  // Si la página define <html data-leads-url="…">, los leads se guardan ahí (pendiente de decidir dónde).
  // Si no, o si falla, se abre WhatsApp con el mensaje escrito.
  const LEADS_URL = document.documentElement.dataset.leadsUrl || '';
  const WA = '34602669535';
  const utm = (() => {
    const p = new URLSearchParams(location.search), o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid', 'fbclid'].forEach(k => { const v = p.get(k); if (v) o[k] = v.slice(0, 120); });
    return o;
  })();
  const leadModal = document.getElementById('lead-modal');
  const modalForm = leadModal?.querySelector('.lead-form');
  let lastOpener = null;
  const INTEREST = { inicial: 'inicial', avanzado: 'avanzado', empresa: 'empresa' };
  const openLead = opener => {
    const src = opener.dataset.lead || 'boton';
    if (!leadModal || typeof leadModal.showModal !== 'function') { document.getElementById('prueba')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
    lastOpener = opener;
    if (!modalForm.classList.contains('sent')) {
      modalForm.dataset.source = src;
      modalForm.dataset.note = src === 'reto' ? lastScore : src === 'ritmo' ? `${ritmoH} h a la semana` : '';
      if (INTEREST[src]) modalForm.interest.value = INTEREST[src];
      modalForm.day.value = src === 'ritmo' && ritmoStart ? iso(ritmoStart) : '';
    }
    if (!leadModal.open) leadModal.showModal();
    (modalForm.classList.contains('sent') ? leadModal.querySelector('.lead-close') : modalForm.name)?.focus();
  };
  const closeLead = () => { if (leadModal?.open) leadModal.close(); };
  leadModal?.addEventListener('close', () => lastOpener?.focus?.());
  leadModal?.addEventListener('click', e => { if (e.target === leadModal) closeLead(); });
  leadModal?.querySelector('.lead-close')?.addEventListener('click', closeLead);
  document.addEventListener('click', e => {
    const a = e.target.closest?.('[data-lead]');
    if (!a) return;
    e.preventDefault();
    openLead(a);
  });

  const phoneOk = v => /^\+?[\d\s().-]{9,20}$/.test(v) && v.replace(/\D/g, '').length >= 9;
  const sendWhatsApp = d => {
    const dayTxt = d.day ? new Date(d.day + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    const what = { inicial: 'el curso inicial', avanzado: 'el curso avanzado', empresa: 'formación para mi empresa', 'no-se': 'los cursos' }[d.interest] || 'los cursos';
    const msg = `Hola Bartrainers, soy ${d.name}. Quiero reservar una clase de prueba gratis (me interesa ${what})` + (dayTxt ? `, el ${dayTxt}` : '') + `. Mi teléfono: ${d.phone}.` + (d.note ? ` ${d.note}.` : '');
    return window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  };
  document.querySelectorAll('.lead-form').forEach(form => {
    const msg = form.querySelector('.form-msg');
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (form.dataset.busy || form.classList.contains('sent')) return;
      const d = {
        name: form.name.value.trim().slice(0, 60),
        phone: form.phone.value.trim().slice(0, 20),
        interest: form.interest.value,
        day: form.day?.value || '',
        consent: form.consent.checked,
        source: form.dataset.source || '',
        note: (form.dataset.note || '').slice(0, 160),
        page: location.origin + location.pathname,
        utm, sent_at: new Date().toISOString(),
      };
      const bad = [];
      form.name.setAttribute('aria-invalid', String(d.name.length < 2)); if (d.name.length < 2) bad.push('tu nombre');
      form.phone.setAttribute('aria-invalid', String(!phoneOk(d.phone))); if (!phoneOk(d.phone)) bad.push('un teléfono válido');
      if (!d.consent) bad.push('aceptar que te contactemos');
      if (bad.length) {
        msg.classList.add('err'); msg.textContent = `Falta ${bad.join(', ')}.`;
        (d.name.length < 2 ? form.name : !phoneOk(d.phone) ? form.phone : form.consent).focus();
        return;
      }
      msg.classList.remove('err');
      form.dataset.busy = '1';
      let saved = false;
      if (LEADS_URL) {
        msg.textContent = 'Enviando…';
        try {
          const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000);
          const res = await fetch(LEADS_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d), signal: ctl.signal });
          clearTimeout(t); saved = res.ok;
        } catch {}
      }
      if (saved) msg.textContent = `¡Hecho, ${d.name}! Te escribimos por WhatsApp para elegir el día.`;
      else {
        const w = sendWhatsApp(d);
        msg.textContent = w === null
          ? `Casi está, ${d.name}: escríbenos al WhatsApp +34 602 669 535 y te damos día.`
          : `¡Casi está, ${d.name}! Se ha abierto WhatsApp con tu mensaje: solo tienes que enviarlo.`;
      }
      form.classList.add('sent');
      delete form.dataset.busy;
      document.dispatchEvent(new CustomEvent('bt:lead', { detail: { source: d.source, interest: d.interest, saved } }));
    });
  });

  /* ---------- 6. Botón fijo en el móvil, desde que acaba el arranque hasta el formulario ---------- */
  const sticky = document.querySelector('.sticky-cta');
  const finalSec = document.getElementById('prueba');
  let pastHero = false, atForm = false;
  const paintSticky = () => sticky?.classList.toggle('on', pastHero && !atForm && !leadModal?.open);
  if (sticky && hero && finalSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { pastHero = !en.isIntersecting && en.boundingClientRect.top < 0; paintSticky(); }).observe(hero);
    new IntersectionObserver(([en]) => { atForm = en.isIntersecting; paintSticky(); }).observe(finalSec);
    leadModal?.addEventListener('close', paintSticky);
    document.addEventListener('click', () => setTimeout(paintSticky, 0));
  }

  /* ---------- 7. Tu turno: el reloj se da la vuelta y dice cuánto llevas ---------- */
  const elapsedOut = document.getElementById('elapsed');
  const human = s => s < 60 ? `${s} segundos` : `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s`;
  let elT = 0;
  const showElapsed = () => { if (elapsedOut) elapsedOut.textContent = human(Math.round(performance.now() / 1000)); };
  if (finalSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      clearInterval(elT);
      if (en.isIntersecting) { finalSec.classList.add('turned'); showElapsed(); elT = setInterval(showElapsed, 1000); }
    }, { threshold: 0.35 }).observe(finalSec);
  } else showElapsed();
})();
