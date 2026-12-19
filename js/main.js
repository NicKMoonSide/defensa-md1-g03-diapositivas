(() => {
  'use strict';
  const deck = document.getElementById('deck');
  const slides = [...deck.querySelectorAll('.slide')];
  const total = slides.length;
  const printMode = new URLSearchParams(location.search).has('print');
  let current = 0;

  /* ---------- KaTeX: \( … \) en línea, \[ … \] en bloque ---------- */
  if (window.renderMathInElement) {
    renderMathInElement(document.body, {
      delimiters: [
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false },
      ],
      throwOnError: false,
    });
  }

  /* ---------- Grafo del ejemplo mínimo (n = 6, |E| = 8) ---------- */
  const P = { 1: [150, 112], 2: [62, 32], 3: [238, 32], 4: [50, 222], 5: [150, 178], 6: [250, 222] };
  const E = [[1, 2], [1, 4], [1, 5], [1, 6], [2, 3], [2, 4], [3, 6], [4, 6]];
  const SLOT = { 1: 1, 2: 2, 3: 1, 4: 3, 5: 2, 6: 2 };
  const DSATUR_ORDER = [1, 2, 4, 6, 3, 5]; // traza manual del informe
  const SUB = ['', '₁', '₂', '₃', '₄', '₅', '₆'];
  const NS = 'http://www.w3.org/2000/svg';

  document.querySelectorAll('svg.graph').forEach((svg) => {
    const colored = svg.dataset.mode === 'colored';
    if (colored) svg.classList.add('colored');
    E.forEach(([a, b], i) => {
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', P[a][0]); l.setAttribute('y1', P[a][1]);
      l.setAttribute('x2', P[b][0]); l.setAttribute('y2', P[b][1]);
      l.setAttribute('pathLength', '1');
      l.setAttribute('class', 'edge');
      l.dataset.e = `${a}-${b}`;
      l.style.setProperty('--i', i);
      svg.appendChild(l);
    });
    Object.keys(P).forEach((v, i) => {
      const [x, y] = P[v];
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', `node c${SLOT[v]}`);
      g.dataset.v = v;
      g.style.setProperty('--i', i);
      g.innerHTML =
        `<circle cx="${x}" cy="${y}" r="24"/>` +
        (colored
          ? `<text x="${x}" y="${y - 1}" font-size="19">v${SUB[v]}</text><text class="slot" x="${x}" y="${y + 16}">C${SLOT[v]}</text>`
          : `<text x="${x}" y="${y + 7}" font-size="21">v${SUB[v]}</text>`);
      // resaltar vecindad al pasar el ratón
      g.addEventListener('mouseenter', () => highlight(svg, v, true));
      g.addEventListener('mouseleave', () => highlight(svg, v, false));
      svg.appendChild(g);
    });
  });

  function highlight(svg, v, on) {
    svg.querySelectorAll('.edge').forEach((e) => {
      const [a, b] = e.dataset.e.split('-');
      if (a === v || b === v) e.classList.toggle('hl', on);
    });
    svg.querySelector(`.node[data-v="${v}"]`).classList.toggle('hl', on);
  }

  /* Coloreado animado paso a paso, en el orden de DSatur */
  const timers = [];
  function playColoring(slide) {
    timers.splice(0).forEach(clearTimeout);
    slide.querySelectorAll('svg.graph.colored').forEach((svg) => {
      svg.querySelectorAll('.node').forEach((n) => n.classList.remove('on'));
      DSATUR_ORDER.forEach((v, k) => {
        timers.push(setTimeout(() => svg.querySelector(`.node[data-v="${v}"]`).classList.add('on'), 1300 + k * 420));
      });
    });
  }

  /* Contadores numéricos */
  function playCounters(slide) {
    slide.querySelectorAll('[data-count]').forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.dec || '0', 10);
      const suffix = el.dataset.suffix || '';
      const t0 = performance.now() + 350;
      const dur = 1100;
      const step = (t) => {
        const p = Math.min(1, Math.max(0, (t - t0) / dur));
        const v = target * (1 - Math.pow(1 - p, 3));
        el.textContent = v.toFixed(dec).replace('.', ',') + suffix;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  /* ---------- Navegación ---------- */
  const progress = document.getElementById('progress');
  const count = document.getElementById('count');

  function go(i, push = true) {
    i = Math.max(0, Math.min(total - 1, i));
    slides.forEach((s, k) => {
      s.classList.toggle('active', k === i);
      s.classList.toggle('prev', k < i);
    });
    // reinicia animaciones de la diapositiva activa
    const s = slides[i];
    s.classList.remove('active'); void s.offsetWidth; s.classList.add('active');
    current = i;
    progress.style.width = `${((i + 1) / total) * 100}%`;
    count.textContent = `${i + 1} / ${total}`;
    document.title = `${i + 1}. ${s.dataset.title} · Defensa MD1 G03`;
    if (push) history.replaceState(null, '', `#${i + 1}`);
    playColoring(s);
    playCounters(s);
  }

  const next = () => go(current + 1);
  const prev = () => go(current - 1);

  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
        e.preventDefault(); next(); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        e.preventDefault(); prev(); break;
      case 'Home': go(0); break;
      case 'End': go(total - 1); break;
      case 'f': case 'F': toggleFull(); break;
      case 'o': case 'O': case 'Escape': toggleOverview(e.key === 'Escape' ? false : undefined); break;
      default:
        if (/^[0-9]$/.test(e.key)) numBuffer(e.key);
    }
  });

  // escribir el número de la diapositiva (p. ej. 1 2) salta a ella: útil en preguntas
  let buf = '', bufT;
  function numBuffer(d) {
    buf += d; clearTimeout(bufT);
    bufT = setTimeout(() => { const n = parseInt(buf, 10); buf = ''; if (n >= 1 && n <= total) go(n - 1); }, 600);
  }

  document.getElementById('next').addEventListener('click', next);
  document.getElementById('prev').addEventListener('click', prev);
  document.getElementById('full').addEventListener('click', toggleFull);
  document.getElementById('ov').addEventListener('click', () => toggleOverview());

  function toggleFull() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  function toggleOverview(force) {
    const on = force ?? !document.body.classList.contains('overview');
    document.body.classList.toggle('overview', on);
    if (on) slides[current].scrollIntoView({ block: 'center' });
    else fit();
  }
  slides.forEach((s, k) => s.addEventListener('click', () => {
    if (document.body.classList.contains('overview')) { toggleOverview(false); go(k); }
  }));

  // gestos táctiles
  let tx = null;
  document.addEventListener('touchstart', (e) => { tx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
    tx = null;
  });

  // ocultar controles con inactividad
  let idleT;
  document.addEventListener('mousemove', () => {
    document.body.classList.remove('idle'); clearTimeout(idleT);
    idleT = setTimeout(() => document.body.classList.add('idle'), 2200);
  });

  /* ---------- Escalado 16:9 ---------- */
  function fit() {
    const s = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    document.documentElement.style.setProperty('--scale', s);
  }
  window.addEventListener('resize', fit);
  window.addEventListener('hashchange', () => go(parseInt(location.hash.slice(1), 10) - 1 || 0, false));

  /* ---------- Modo exportación (index.html?print) ---------- */
  if (printMode) {
    document.body.classList.add('print');
    document.querySelectorAll('svg.graph.colored .node').forEach((n) => n.classList.add('on'));
    slides.forEach((s) => s.classList.add('active'));
    return;
  }

  idleT = setTimeout(() => document.body.classList.add('idle'), 2200);
  fit();
  go((parseInt(location.hash.slice(1), 10) || 1) - 1, false);
})();
