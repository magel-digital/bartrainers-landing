/* Bartrainers · landing */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- 1. Arranque: la escuela a través del reloj de arena ---------- */
  const hero = document.querySelector('.hero');
  const film = document.querySelector('.hero-film');
  const wordA = document.querySelector('.hw-a');
  const wordB = document.querySelector('.hw-b');
  const nav = document.querySelector('.nav');

  // Silueta del reloj de arena del logo: lados rectos arriba y abajo y cintura estrecha.
  // u, v en 0–1 dentro de la caja; la cintura se abre con el scroll hasta ser un rectángulo.
  const shape = p => {
    const W = film.clientWidth, H = film.clientHeight, mobile = W <= 700;
    const e = ease(p);
    const bw0 = mobile ? W * 0.56 : Math.min(W * 0.3, H * 0.55);
    const bh0 = mobile ? H * 0.5 : H * 0.74;
    const cy0 = mobile ? H * 0.42 : H * 0.5;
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
    film.style.clipPath = shape(p);
    film.style.setProperty('--veil', (0.08 + 0.32 * p).toFixed(3));
    const out = clamp(p / 0.55);
    if (wordA) { wordA.style.transform = `translateX(${(-out * 12).toFixed(2)}vw)`; wordA.style.opacity = (1 - out).toFixed(3); }
    if (wordB) { wordB.style.transform = `translateX(${(out * 12).toFixed(2)}vw)`; wordB.style.opacity = (1 - out).toFixed(3); }
  };
  let ticking = false;
  const onScroll = () => { if (ticking) return; ticking = true; requestAnimationFrame(() => { ticking = false; paint(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { lastP = -1; onScroll(); });
  paint();

  /* Película: planos que se funden uno en otro, sin cortes secos. */
  const clips = [...document.querySelectorAll('.hero-film .clip')];
  let cur = -1, timer = 0, filmVisible = true;
  const durOf = c => c.classList.contains('clip-school') ? 6500 : 2600;
  const show = n => {
    const next = clips[n];
    if (!next) return;
    try { next.currentTime = next.classList.contains('clip-school') ? 0 : 0.3; } catch {}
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
          filmVisible = en.isIntersecting;
          if (!filmVisible) { clearTimeout(timer); clips.forEach(c => c.pause()); }
          else { clips[cur]?.play().catch(() => {}); clearTimeout(timer); timer = setTimeout(advance, 1500); }
        }).observe(hero);
      }
    }
  }

  /* Titular: entra al cargar (y por seguridad a los 1,2 s aunque no lleguen fotogramas). */
  let started = false;
  const go = () => { if (started) return; started = true; hero?.classList.add('ready'); };
  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 1200);

  /* ---------- 2. Entradas escalonadas por sección ---------- */
  const groups = [
    ['.reto', ['.h2', '.lead', '.pour-best', '.pour-stage', '.pour-btn']],
    ['.method', ['.h2', '.lead', '.method-figure', '.method-steps li']],
    ['.comanda', ['.h2', '.lead', '.clock', '.st', '.ticket']],
    ['.cvs', ['.h2', '.lead', '.cv-grid li']],
    ['.vicente', ['.quote', '.h3', '.body', '.bars li']],
    ['.stat', ['.stat-figure', '.h3', '.body']],
    ['.pricing', ['.pricing-title', '.plan']],
    ['.faq', ['.h2', 'details']],
    ['.cta', ['.h2', '.lead', '.reply-form']],
    ['.foot', ['.foot-logo', '.foot-twist', '.foot-grid > *']],
  ];
  const zooms = document.querySelectorAll('.vicente-photo img, .stat-bg, .plan-photo, .cta-photo img');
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

  /* ---------- 3. Reto free pour ---------- */
  const btn = document.getElementById('pour-btn');
  const glass = document.querySelector('.glass');
  const liquid = document.querySelector('.liquid');
  const mlOut = document.querySelector('.pour-ml');
  const verdictOut = document.querySelector('.pour-verdict');
  const bestOut = document.getElementById('pour-best');
  const TARGET = 30, CAPACITY = 60, RATE = 22; // ml por segundo, como un pourer de velocidad
  let start = 0, raf = 0, pouring = false, tries = 0;
  let best = null;
  try { const v = localStorage.getItem('bt-pour-best'); if (v !== null && isFinite(+v)) best = +v; } catch {}

  const fmt = n => n.toFixed(1).replace('.', ',');
  const showBest = () => { if (best !== null) bestOut.textContent = `Tu mejor marca: ${fmt(best)} ml de error · ${tries} ${tries === 1 ? 'intento' : 'intentos'} hoy`; };
  const level = ml => Math.min(ml / CAPACITY, 1);

  const tick = () => {
    const ml = (performance.now() - start) / 1000 * RATE;
    liquid.style.transform = `scaleY(${level(ml)})`;
    mlOut.textContent = '?? ml';
    if (ml >= CAPACITY) { stop(); return; }
    raf = requestAnimationFrame(tick);
  };
  const begin = e => {
    if (pouring) return;
    if (e) e.preventDefault();
    pouring = true; start = performance.now();
    glass.classList.remove('show');
    btn.classList.add('pouring'); btn.textContent = 'Sirviendo…';
    verdictOut.textContent = 'Cuenta en tu cabeza.';
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (!pouring) return;
    pouring = false; cancelAnimationFrame(raf);
    const ml = Math.min((performance.now() - start) / 1000 * RATE, CAPACITY);
    liquid.style.transform = `scaleY(${level(ml)})`;
    if (ml < 2) { // un toque, no un servicio
      liquid.style.transform = 'scaleY(0)'; mlOut.textContent = '— ml';
      verdictOut.textContent = 'Mantén pulsado mientras sirves.';
      btn.classList.remove('pouring'); btn.textContent = 'Mantén para servir';
      return;
    }
    tries++;
    const err = Math.abs(ml - TARGET);
    glass.classList.add('show');
    mlOut.textContent = `${fmt(ml)} ml`;
    verdictOut.textContent = err <= 1.5 ? 'Clavado. Tienes mano de barra.'
      : err <= 4 ? (ml < TARGET ? 'Te has quedado corto. Con método, eso se clava.' : 'Te has pasado un poco. Con método, eso se clava.')
      : (ml < TARGET ? 'Muy corto. Para eso está la escuela.' : 'Se te ha ido la mano. Para eso está la escuela.');
    if (best === null || err < best) { best = err; try { localStorage.setItem('bt-pour-best', String(err)); } catch {} }
    showBest();
    btn.classList.remove('pouring'); btn.textContent = 'Otra vez';
  };

  if (btn) {
    btn.addEventListener('pointerdown', e => { if (e.button > 0) return; btn.setPointerCapture?.(e.pointerId); begin(e); });
    btn.addEventListener('pointerup', stop);
    btn.addEventListener('pointercancel', stop);
    btn.addEventListener('lostpointercapture', stop);
    btn.addEventListener('contextmenu', e => e.preventDefault());
    btn.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) begin(e); });
    btn.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(); } });
    btn.addEventListener('blur', stop);
    addEventListener('blur', stop);
    document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
    document.addEventListener('pointerup', stop);
    if (best !== null) bestOut.textContent = `Tu mejor marca: ${fmt(best)} ml de error`;
  }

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

  /* ---------- 4b. El reloj vivo: gira, mide y se monta una comanda entera ---------- */
  // Pasos sacados del constructor de comandas de la app (estacion.js, método de la escuela):
  // Daiquiri, Negroni, Mojito y Margarita. [puesto, lo que cae, cuánto sube el líquido o qué pasa]
  const STEPS = [
    { ms: 1900, en: [[0, 'Enfriar', 'cold'], [3, 'Enfriar', 'cold']] },
    { ms: 1700, en: [[0, 'Azúcar · 4 beats', .1], [2, 'Azúcar y menta', .08]] },
    { ms: 1700, en: [[0, 'Lima · 4 beats', .18], [2, 'Lima · 4 beats', .14], [3, 'Lima · 3 beats', .14]] },
    { ms: 1300, en: [[3, 'Triple sec · 3', .14]] },
    { ms: 1300, en: [[1, 'Ginebra · 4', .25]] },
    { ms: 1300, en: [[3, 'Tequila · 8', .32]] },
    { ms: 1600, en: [[0, 'Ron blanco · 8', .4], [2, 'Ron blanco · 8', .3]] },
    { ms: 1300, en: [[1, 'Vermut rojo · 4', .25]] },
    { ms: 1300, en: [[1, 'Campari · 4', .25]] },
    { ms: 1800, en: [[1, 'Hielo', 'ice'], [2, 'Hielo', 'ice']] },
    { ms: 2100, en: [[0, 'Shake', 'shake'], [3, 'Shake', 'shake']] },
    { ms: 2000, en: [[0, 'Lima', 'done'], [1, 'Naranja', 'done'], [2, 'Soda y menta', .2], [2, '', 'done'], [3, 'Sal y lima', 'done']] },
    { ms: 1600, en: [] },
  ];
  const GLASS = {
    martini: { line: 'M8 14H52L30 46V80M18 80H42', in: '10,15.5 50,15.5 30,44', top: 15.5, bot: 44, ice: [], deco: [49, 13, 4.5] },
    bajo: { line: 'M12 34V80Q12 83 15 83H45Q48 83 48 80V34', in: '13.4,35 46.6,35 46.6,81.6 13.4,81.6', top: 35, bot: 81.6, ice: [[17, 52, 11], [30, 56, 11], [22, 66, 11], [34, 68, 10]], deco: [46, 35, 6] },
    collins: { line: 'M18 10V82Q18 85 21 85H39Q42 85 42 82V10', in: '19.4,11 40.6,11 40.6,83.6 19.4,83.6', top: 11, bot: 83.6, ice: [[21, 30, 9], [30, 38, 9], [22, 47, 9], [30, 56, 9], [22, 65, 9], [30, 72, 8]], deco: [40, 11, 4.5] },
    margarita: { line: 'M6 16H54Q52 27 40 30Q32 32 31 42V80M29 42Q28 32 20 30Q8 27 6 16M20 80H40', in: '8,17.5 52,17.5 46,26 38,29.5 32,32 30,41 28,32 22,29.5 14,26', top: 17.5, bot: 41, ice: [], deco: [52, 15, 4.5] },
  };
  const comanda = document.querySelector('.comanda');
  if (comanda) {
    const stations = [...comanda.querySelectorAll('.st')];
    const items = [...comanda.querySelectorAll('.ticket li')];
    const hg = comanda.querySelector('.hourglass');
    const turn = comanda.querySelector('.hg-turn');
    const sTop = comanda.querySelector('.sand-top'), sBot = comanda.querySelector('.sand-bottom');
    const stepN = comanda.querySelector('.clock-n'), stepT = comanda.querySelector('.clock-t');
    const again = comanda.querySelector('.clock-again');
    const NS = 'http://www.w3.org/2000/svg';
    const levels = [0, 0, 0, 0];

    stations.forEach((st, p) => {
      const g = GLASS[st.dataset.glass];
      const svg = st.querySelector('svg');
      const id = 'gl' + p;
      svg.innerHTML = `<defs><clipPath id="${id}"><polygon points="${g.in}"/></clipPath></defs>
        <g clip-path="url(#${id})"><rect class="g-liq" x="0" width="60" y="${g.bot}" height="0" fill="${st.dataset.color}" opacity=".92"/>
        ${g.ice.map(([x, y, s]) => `<rect class="g-ice" x="${x}" y="${y}" width="${s}" height="${s}" rx="1.5"/>`).join('')}</g>
        <path class="g-line" d="${g.line}"/><circle class="g-deco" cx="${g.deco[0]}" cy="${g.deco[1]}" r="${g.deco[2]}"/>`;
      st._liq = svg.querySelector('.g-liq'); st._g = g;
    });
    const setLevel = (p, v) => {
      levels[p] = Math.min(v, 0.95);
      const st = stations[p], g = st._g, h = (g.bot - g.top) * levels[p];
      st._liq.setAttribute('y', (g.bot - h).toFixed(2)); st._liq.setAttribute('height', h.toFixed(2));
    };
    const sand = f => { // f: 0 = arena arriba, 1 = arena abajo
      sTop.setAttribute('y', (4.2 + 17.3 * f).toFixed(2)); sTop.setAttribute('height', (17.3 * (1 - f)).toFixed(2));
      sBot.setAttribute('y', (37.6 - 16.1 * f).toFixed(2)); sBot.setAttribute('height', (16.1 * f).toFixed(2));
    };
    let run = 0, raf2 = 0;
    const total = STEPS.reduce((a, s) => a + s.ms, 0);

    const reset = () => {
      stations.forEach((st, p) => { st.classList.remove('cold', 'iced', 'done', 'shake'); setLevel(p, 0); st.querySelector('.chip').classList.remove('on'); });
      items.forEach(li => li.classList.remove('now', 'past'));
      hg.classList.remove('served', 'running');
      sBot.style.opacity = '';
      again.hidden = true;
    };
    const showStep = i => {
      items.forEach((li, k) => { li.classList.toggle('now', k === i); li.classList.toggle('past', k < i); });
      stepN.textContent = `Paso ${i + 1} de ${STEPS.length}`;
      stepT.textContent = items[i].textContent;
      stations.forEach(st => st.querySelector('.chip').classList.remove('on'));
      STEPS[i].en.forEach(([p, label, what]) => {
        const st = stations[p], chip = st.querySelector('.chip');
        if (label) { chip.textContent = label; chip.classList.add('on'); }
        if (typeof what === 'number') setLevel(p, levels[p] + what);
        else if (what === 'cold') st.classList.add('cold');
        else if (what === 'ice') st.classList.add('iced');
        else if (what === 'done') { st.classList.add('done'); st.classList.remove('cold'); }
        else if (what === 'shake') { st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake'); }
      });
    };
    const finish = () => {
      hg.classList.remove('running'); hg.classList.add('served'); sand(1); sBot.style.opacity = '.25';
      items.forEach(li => { li.classList.remove('now'); li.classList.add('past'); });
      stations.forEach(st => st.querySelector('.chip').classList.remove('on'));
      stepN.textContent = 'Servida';
      stepT.textContent = 'Cuatro cócteles, cada botella una sola vez.';
      again.hidden = false;
    };
    const play = () => {
      const token = ++run;
      cancelAnimationFrame(raf2);
      reset(); sand(1);
      stepN.textContent = 'Gira el reloj'; stepT.textContent = items[0].textContent;
      // 1) El reloj gira 180° (la arena de abajo pasa arriba)…
      turn.classList.add('flip');
      setTimeout(() => {
        if (token !== run) return;
        turn.classList.remove('flip'); sand(0); hg.classList.add('running');
        // 2) …y empieza a medir mientras se monta la comanda.
        const t0 = performance.now();
        const drain = now => { if (token !== run) return; const f = Math.min((now - t0) / total, 1); sand(f); if (f < 1) raf2 = requestAnimationFrame(drain); };
        raf2 = requestAnimationFrame(drain);
        let t = 0;
        STEPS.forEach((s, i) => { setTimeout(() => { if (token === run) showStep(i); }, t); t += s.ms; });
        setTimeout(() => { if (token === run) finish(); }, t);
      }, 1150);
    };
    const finalState = () => { // sin animaciones: la comanda servida y el ticket completo
      reset();
      STEPS.forEach((s, i) => s.en.forEach(([p, , what]) => {
        if (typeof what === 'number') setLevel(p, levels[p] + what);
        else if (what === 'ice') stations[p].classList.add('iced');
        else if (what === 'done') stations[p].classList.add('done');
      }));
      finish();
    };
    again.addEventListener('click', () => { if (reduce) finalState(); else play(); });
    if (reduce || !('IntersectionObserver' in window)) finalState();
    else {
      sand(1);
      const io2 = new IntersectionObserver(([en]) => { if (en.isIntersecting) { io2.disconnect(); play(); } }, { threshold: 0.45 });
      io2.observe(comanda.querySelector('.comanda-stage'));
    }
  }

  /* ---------- 4c. Vídeo currículums: YouTube solo se carga al pulsar (sin cookies hasta entonces) ---------- */
  const modal = document.getElementById('cv-modal');
  const modalBox = modal?.querySelector('.cv-modal-frame');
  const closeModal = () => { if (!modal) return; if (modal.open) modal.close(); modalBox.replaceChildren(); lastCv?.focus(); };
  let lastCv = null;
  // Al cerrar se quita el iframe (para el vídeo); solo si sigue cerrada, por si se ha vuelto a abrir enseguida.
  modal?.addEventListener('close', () => { if (!modal.open) closeModal(); });
  modal?.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  modal?.querySelector('.cv-close')?.addEventListener('click', closeModal);
  document.querySelectorAll('.cv[data-yt]').forEach(btn => btn.addEventListener('click', () => {
    const id = btn.dataset.yt;
    if (!/^[\w-]{11}$/.test(id) || !modal) return;
    lastCv = btn;
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
    f.title = btn.getAttribute('aria-label') || 'Vídeo currículum';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.allowFullscreen = true;
    modalBox.replaceChildren(f);
    if (typeof modal.showModal === 'function') modal.showModal();
    else window.open(`https://www.youtube.com/watch?v=${id}`, '_blank', 'noopener');
  }));

  /* ---------- 5. Formulario → WhatsApp con el mensaje escrito ---------- */
  const form = document.getElementById('reply-form');
  form?.addEventListener('submit', () => {
    const name = document.getElementById('f-name').value.trim().slice(0, 60);
    const day = document.getElementById('f-day').value;
    const dayTxt = day ? new Date(day + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    document.getElementById('f-text').value =
      `Hola Bartrainers, soy ${name || 'un futuro alumno'}. Quiero reservar una clase de prueba gratis` + (dayTxt ? ` para el ${dayTxt}.` : '.');
  });
})();
