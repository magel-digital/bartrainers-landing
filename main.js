/* Bartrainers · landing «Entrena la barra» */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. Arranque: titular que entra, arco que se abre y cortes rápidos ---------- */
  const hero = document.querySelector('.hero');
  const cuts = [...document.querySelectorAll('.cuts img')];
  const video = document.querySelector('.arch-video');
  const startVideo = () => { if (video) video.play().catch(() => {}); };

  const montage = () => {
    if (reduce || !cuts.length) { document.querySelector('.cuts')?.classList.add('done'); startVideo(); return; }
    // Ritmo de servicio: cortes que se aceleran y rematan en el vídeo.
    const beats = [260, 220, 190, 160, 140, 130, 120, 120, 140, 180];
    let i = 0, t = 0;
    beats.forEach((ms, n) => {
      t += ms;
      setTimeout(() => {
        cuts.forEach(c => c.classList.remove('on'));
        cuts[i % cuts.length].classList.add('on');
        i++;
        if (n === beats.length - 1) {
          setTimeout(() => { document.querySelector('.cuts').classList.add('done'); cuts.forEach(c => c.classList.remove('on')); startVideo(); }, 380);
        }
      }, t);
    });
  };

  let started = false;
  const go = () => {
    if (started) return; started = true;
    hero?.classList.add('ready');
    setTimeout(montage, reduce ? 0 : 450);
  };
  requestAnimationFrame(() => requestAnimationFrame(go));
  setTimeout(go, 120); // por si la pestaña está en segundo plano y no llegan los fotogramas

  /* ---------- 2. Entradas escalonadas por sección ---------- */
  const groups = [
    ['.pour-card', ['.card-title', '.card-line', '.pour-stage', '.pour-btn', '.pour-best']],
    ['.method', ['.h-section', '.body', '.method-figure', '.method-steps li', '.quote']],
    ['.stat', ['.stat-claim', '.stat-figure', '.stat-caption']],
    ['.proof-card', ['.proof-title', '.proof-photo', '.proof-names', '.proof-note']],
    ['.pricing', ['.plan-name', '.plan-for', '.plan-incl', '.plan-foot']],
    ['.faq', ['.faq-title', '.tabcard']],
    ['.cta', ['.cta-text', '.reply-card']],
    ['.foot', ['.blocks span']],
  ];
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    groups.forEach(([root, parts]) => {
      const r = document.querySelector(root); if (!r) return;
      let i = 0;
      parts.forEach(sel => r.querySelectorAll(sel).forEach(el => {
        el.setAttribute('data-rise', ''); el.style.setProperty('--i', i++); io.observe(el);
      }));
    });
  }

  /* ---------- 3. Reto free pour (lo vivo de la página) ---------- */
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
      : (ml < TARGET ? 'Muy corto. Para eso está el gimnasio.' : 'Se te ha ido la mano. Para eso está el gimnasio.');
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

  /* ---------- 4. Método: caos → método → reflejo, con cuadrados ---------- */
  const svg = document.getElementById('method-svg');
  const drawMethod = () => {
    if (!svg) return;
    const vertical = innerWidth <= 700;
    const W = vertical ? 300 : 1350, H = vertical ? 400 : 300, s = vertical ? 10 : 12, N = 140;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const out = [];
    const pale = ['#3a3a3a', '#5c5850'];
    for (let k = 0; k < N; k++) {
      const zone = k < 56 ? 0 : k < 92 ? 1 : 2;
      let x, y, fill;
      if (zone === 0) { // caos
        const a = rnd(), b = rnd();
        if (vertical) { x = a * (W - s); y = b * (H / 3 - s); } else { x = a * (W / 3 - s * 2); y = b * (H - s); }
        fill = pale[k % 2];
      } else if (zone === 1) { // método: cinta de tres de alto
        const j = k - 56, col = Math.floor(j / 3), row = j % 3;
        if (vertical) { x = W / 2 - s * 1.6 + row * (s + 2); y = H / 3 + col * ((H / 3) / 12); }
        else { x = W / 3 + col * ((W / 3) / 12); y = H / 2 - s * 1.6 + row * (s + 2); }
        fill = '#f4f1ea';
      } else { // reflejo: filas ordenadas
        const j = k - 92, cols = vertical ? 8 : 12, col = j % cols, row = Math.floor(j / cols);
        if (vertical) { x = 20 + col * ((W - 40) / cols); y = H * 2 / 3 + 16 + row * (s + 12); }
        else { x = W * 2 / 3 + 20 + col * ((W / 3 - 40) / cols); y = 40 + row * (s + 24); }
        fill = '#c9a35a';
      }
      out.push(`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s}" height="${s}" fill="${fill}"/>`);
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = out.join('');
  };
  drawMethod();
  let lastV = innerWidth <= 700;
  addEventListener('resize', () => { const v = innerWidth <= 700; if (v !== lastV) { lastV = v; drawMethod(); } });

  /* ---------- 5. Tarjeta de respuesta → WhatsApp con el mensaje escrito ---------- */
  const form = document.getElementById('reply-form');
  form?.addEventListener('submit', () => {
    const name = document.getElementById('f-name').value.trim().slice(0, 60);
    const day = document.getElementById('f-day').value;
    const dayTxt = day ? new Date(day + 'T12:00').toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
    document.getElementById('f-text').value =
      `Hola Bartrainers, soy ${name || 'un futuro alumno'}. Quiero reservar una clase de prueba gratis` + (dayTxt ? ` para el ${dayTxt}.` : '.');
  });
})();
