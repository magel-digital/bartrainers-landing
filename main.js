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
    ['.problema', ['.h2', '.problema-list li', '.problema-turn']],
    ['.reto', ['.h2', '.lead', '.pour-best', '.pour-stage', '.pour-btn']],
    ['.method', ['.h2', '.lead', '.method-figure', '.method-steps li']],
    ['.tu', ['.h2', '.lead', '.tu-pick li', '.tu-more', '.tu-stage']],
    ['.vicente', ['.quote', '.h3', '.body', '.bars li']],
    ['.stat', ['.stat-figure', '.h3', '.body']],
    ['.plan3', ['.h2', '.plan3-list li', '.btn']],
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

  /* ---------- 4b. Este puedes ser tú: el logo gira, el reloj cuenta y se abre el vídeo del alumno ---------- */
  // YouTube (sin cookies) solo se carga al pulsar. El reloj lee el tiempo real del reproductor
  // (API del iframe por postMessage); si el reproductor no avisa, cuenta desde que gira el reloj.
  const tu = document.querySelector('.tu');
  if (tu) {
    const tFilm = tu.querySelector('.tu-film');
    const tGo = tu.querySelector('.tu-go');
    const tPoster = tu.querySelector('.tu-poster');
    const tName = tu.querySelector('.tu-name');
    const tTime = tu.querySelector('.tu-time');
    const picks = [...tu.querySelectorAll('.pick')];
    let cur = picks.find(p => p.getAttribute('aria-pressed') === 'true') || picks[0];
    let run = 0, frame = null, fromPlayer = false, flipped = false, t0 = 0, tick = 0, tFlip = 0, tBackup = 0;

    const mmss = s => { s = Math.max(0, Math.floor(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    const setTime = s => { const v = mmss(s); if (tTime.textContent !== v) tTime.textContent = v; };
    const reset = () => {
      run++;
      clearTimeout(tFlip); clearTimeout(tBackup); clearInterval(tick);
      tu.classList.remove('flipping', 'open', 'counting');
      tFilm.replaceChildren(); frame = null; fromPlayer = false; flipped = false;
      setTime(0);
    };
    const reveal = token => { if (token === run && flipped) tu.classList.add('open'); };
    const select = btn => {
      cur = btn;
      picks.forEach(p => p.setAttribute('aria-pressed', String(p === btn)));
      tPoster.src = `https://i.ytimg.com/vi/${btn.dataset.yt}/hqdefault.jpg`;
      tPoster.alt = `${btn.dataset.name} detrás de la barra de la escuela`;
      tName.textContent = btn.dataset.name;
      tGo.setAttribute('aria-label', `Girar el reloj y ver el vídeo de ${btn.dataset.name}`);
    };
    const start = () => {
      const id = cur?.dataset.yt;
      if (!id || !/^[\w-]{11}$/.test(id)) return;
      reset();
      const token = run;
      // 1) El logo gira. El iframe se crea ya, con el gesto, para que el vídeo pueda arrancar solo.
      tu.classList.add('flipping');
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`;
      f.title = `Vídeo currículum de ${cur.dataset.name}`;
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      f.addEventListener('load', () => {
        if (token !== run) return;
        try { f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*'); } catch {}
      });
      tFilm.replaceChildren(f);
      frame = f;
      // 2) Termina el giro: el reloj empieza a contar…
      tFlip = setTimeout(() => {
        if (token !== run) return;
        flipped = true; t0 = performance.now();
        tu.classList.add('counting');
        tick = setInterval(() => { if (!fromPlayer) setTime((performance.now() - t0) / 1000); }, 200);
        // 3) …y el vídeo se abre desde la silueta del reloj en cuanto se reproduce (o a los 2,4 s).
        tBackup = setTimeout(() => reveal(token), 2400);
        if (fromPlayer) reveal(token);
      }, reduce ? 0 : 1100);
    };
    addEventListener('message', e => {
      if (!frame || e.source !== frame.contentWindow) return;
      if (!/^https:\/\/www\.youtube(-nocookie)?\.com$/.test(e.origin)) return;
      let d;
      try { d = typeof e.data === 'string' ? JSON.parse(e.data) : e.data; } catch { return; }
      const info = d && d.info;
      if (!info || typeof info !== 'object') return;
      if (info.playerState === 1 || (typeof info.currentTime === 'number' && info.currentTime > 0)) {
        if (!fromPlayer) { fromPlayer = true; reveal(run); }
      }
      if (fromPlayer && flipped && typeof info.currentTime === 'number' && isFinite(info.currentTime)) setTime(info.currentTime);
    });
    // Si sales de la sección, el vídeo se pausa (y el reloj con él, porque lee el reproductor).
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        if (!en.isIntersecting && frame) {
          try { frame.contentWindow.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*'); } catch {}
          if (!fromPlayer) clearInterval(tick);
        }
      }, { threshold: 0.15 }).observe(tu.querySelector('.tu-stage'));
    }
    tGo.addEventListener('click', start);
    picks.forEach(btn => btn.addEventListener('click', () => { select(btn); start(); }));
  }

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
