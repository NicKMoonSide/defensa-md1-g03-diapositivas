/* Laboratorio interactivo: construir G con P(u,v), colorear a mano o con
   Welsh-Powell / DSatur (mismas reglas de desempate que src/core/coloring.py)
   y rotar franjas con τ_r en (Z_k, +_k). */
(() => {
  'use strict';
  const root = document.getElementById('lab');
  if (!root) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = root.querySelector('#lab-graph');
  const info = root.querySelector('#lab-info');
  const log = root.querySelector('#lab-log');
  const crit = root.querySelector('#lab-crit');
  const PALETTE = ['#FFFFFF', '#E3DE48', '#A0D9D0', '#FF5733', '#B9A7F0', '#F7A8C8', '#9BD27A'];
  const tex = (s) => (window.katex ? katex.renderToString(s, { throwOnError: false }) : s);

  /* ---------- Conjuntos de datos ---------- */
  // Datos reales: data/dataset_espoch_6_asignaturas.csv del repositorio del proyecto
  const ESPOCH6 = [
    { id: 'v1', name: 'Matemáticas Discretas', doc: 'Mg. Miriam Ávila', pao: 'PAO 3', aula: 'Aula 301', grp: ['SW-3A'] },
    { id: 'v2', name: 'Estructura de Datos', doc: 'Ing. Carlos Pérez', pao: 'PAO 3', aula: 'Lab Cómputo 1', grp: ['SW-3A'] },
    { id: 'v3', name: 'Programación Orientada a Objetos', doc: 'Ing. Carlos Pérez', pao: 'PAO 2', aula: 'Lab Cómputo 1', grp: ['SW-2A'] },
    { id: 'v4', name: 'Bases de Datos I', doc: 'Ing. Elena Torres', pao: 'PAO 3', aula: 'Lab Cómputo 2', grp: ['SW-3A'] },
    { id: 'v5', name: 'Lógica de Programación', doc: 'Mg. Miriam Ávila', pao: 'PAO 1', aula: 'Aula 201', grp: ['SW-1A'] },
    { id: 'v6', name: 'Estadística Aplicada', doc: 'Ing. Elena Torres', pao: 'PAO 2', aula: 'Aula 301', grp: ['SW-2A'] },
  ];
  const POS6 = { v1: [150, 112], v2: [62, 32], v3: [238, 32], v4: [50, 222], v5: [150, 178], v6: [250, 222] };

  const ring = (n, r = 100, cx = 150, cy = 128) => Array.from({ length: n }, (_, i) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });

  function corona() { // S⁰₄ = K₄,₄ sin emparejamiento perfecto; orden a1,b1,a2,b2,… (peor caso de WP)
    const ids = [], pos = {}, E = [];
    for (let i = 1; i <= 4; i++) { ids.push('a' + i, 'b' + i); pos['a' + i] = [40 + (i - 1) * 73, 40]; pos['b' + i] = [40 + (i - 1) * 73, 215]; }
    for (let i = 1; i <= 4; i++) for (let j = 1; j <= 4; j++) if (i !== j) E.push(['a' + i, 'b' + j]);
    return { ids, pos, E };
  }
  function complete(n) {
    const ids = Array.from({ length: n }, (_, i) => 'v' + (i + 1)), p = ring(n), pos = {}, E = [];
    ids.forEach((v, i) => { pos[v] = p[i]; });
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) E.push([ids[i], ids[j]]);
    return { ids, pos, E };
  }
  function cycle(n) {
    const ids = Array.from({ length: n }, (_, i) => 'v' + (i + 1)), p = ring(n), pos = {}, E = [];
    ids.forEach((v, i) => { pos[v] = p[i]; E.push([v, ids[(i + 1) % n]]); });
    return { ids, pos, E };
  }

  /* ---------- Estado ---------- */
  const st = { set: 'espoch', ids: [], pos: {}, adj: {}, E: [], color: {}, steps: [], stepIdx: 0, algo: '' };
  const criteria = { doc: true, pao: true, aula: true, grp: true };

  // Predicado P(u,v) de la Definición 2.1
  function P(u, v) {
    if (u.id === v.id) return false;
    return (criteria.doc && u.doc === v.doc) || (criteria.pao && u.pao === v.pao) ||
      (criteria.aula && u.aula === v.aula) || (criteria.grp && u.grp.some((g) => v.grp.includes(g)));
  }

  function load(name) {
    st.set = name; stop();
    let g;
    if (name === 'espoch') {
      const E = [];
      for (let i = 0; i < ESPOCH6.length; i++) for (let j = i + 1; j < ESPOCH6.length; j++)
        if (P(ESPOCH6[i], ESPOCH6[j])) E.push([ESPOCH6[i].id, ESPOCH6[j].id]);
      g = { ids: ESPOCH6.map((c) => c.id), pos: POS6, E };
    } else if (name === 'corona') g = corona();
    else if (name === 'k5') g = complete(5);
    else g = cycle(5);
    st.ids = g.ids; st.pos = g.pos; st.E = g.E;
    st.adj = Object.fromEntries(st.ids.map((v) => [v, new Set()]));
    g.E.forEach(([a, b]) => { st.adj[a].add(b); st.adj[b].add(a); });
    st.color = Object.fromEntries(st.ids.map((v) => [v, 0]));
    st.steps = []; st.stepIdx = 0; st.algo = '';
    crit.style.display = name === 'espoch' ? '' : 'none';
    root.querySelectorAll('[data-set]').forEach((b) => b.classList.toggle('on', b.dataset.set === name));
    log.innerHTML = name === 'espoch'
      ? 'Toca un vértice para asignarle una franja, o ejecuta un algoritmo.'
      : name === 'corona' ? 'Compara: Welsh-Powell usa 4 franjas; DSatur, 2.' : 'Toca un vértice o ejecuta un algoritmo.';
    draw(true);
  }

  /* ---------- Algoritmos (réplica de src/core/coloring.py) ---------- */
  const deg = (v) => st.adj[v].size;
  const order = (v) => st.ids.indexOf(v);

  function welshPowell() {
    const sorted = [...st.ids].sort((a, b) => deg(b) - deg(a) || order(a) - order(b));
    const asg = {}, steps = []; let c = 0;
    while (Object.keys(asg).length < sorted.length) {
      c++; const cls = [];
      for (const v of sorted) {
        if (v in asg) continue;
        if (!cls.some((u) => st.adj[v].has(u))) {
          asg[v] = c; cls.push(v);
          steps.push({ v, c, txt: `${lbl(v)} entra en la clase ${tex('C_{' + c + '}')} (grado ${deg(v)})` });
        }
      }
    }
    return steps;
  }

  function dsatur() {
    const U = new Set(st.ids), sat = Object.fromEntries(st.ids.map((v) => [v, new Set()])), steps = [];
    while (U.size) {
      const cand = st.ids.filter((v) => U.has(v));
      const ms = Math.max(...cand.map((v) => sat[v].size));
      const c1 = cand.filter((v) => sat[v].size === ms);
      const md = Math.max(...c1.map(deg));
      const v = c1.filter((x) => deg(x) === md).sort((a, b) => order(a) - order(b))[0];
      let k = 1; while (sat[v].has(k)) k++;
      steps.push({ v, c: k, txt: `${lbl(v)}: ${tex('\\operatorname{dsat}=' + ms)}, grado ${md} → franja ${k}` });
      U.delete(v);
      st.adj[v].forEach((u) => { if (U.has(u)) sat[u].add(k); });
    }
    return steps;
  }

  // Clique máximo por Bron-Kerbosch con pivoteo
  function omega() {
    let best = 0;
    const bk = (R, Pp, X) => {
      if (!Pp.size && !X.size) { best = Math.max(best, R.size); return; }
      if (R.size + Pp.size <= best) return;
      const piv = [...Pp, ...X].reduce((m, u) => ([...Pp].filter((w) => st.adj[u].has(w)).length > [...Pp].filter((w) => st.adj[m].has(w)).length ? u : m));
      for (const v of [...Pp].filter((w) => !st.adj[piv].has(w))) {
        bk(new Set([...R, v]), new Set([...Pp].filter((w) => st.adj[v].has(w))), new Set([...X].filter((w) => st.adj[v].has(w))));
        Pp.delete(v); X.add(v);
      }
    };
    bk(new Set(), new Set(st.ids), new Set());
    return best;
  }

  /* ---------- Reproducción paso a paso ---------- */
  let timer = null;
  function stop() { clearInterval(timer); timer = null; }
  function run(name, auto) {
    stop();
    st.algo = name;
    st.steps = name === 'wp' ? welshPowell() : dsatur();
    st.stepIdx = 0;
    st.ids.forEach((v) => { st.color[v] = 0; });
    draw();
    if (auto) timer = setInterval(() => { if (!step()) stop(); }, 650);
    else step();
  }
  function step() {
    if (!st.steps.length) { run('ds', false); return true; }
    if (st.stepIdx >= st.steps.length) return false;
    const s = st.steps[st.stepIdx++];
    st.color[s.v] = s.c;
    log.innerHTML = `<b>${st.algo === 'wp' ? 'Welsh-Powell' : 'DSatur'} · paso ${st.stepIdx}/${st.steps.length}:</b> ${s.txt}`;
    draw(false, s.v);
    return st.stepIdx < st.steps.length;
  }

  // τ_r con r = 1 sobre {1,…,k}
  function rotate() {
    stop();
    const k = Math.max(0, ...Object.values(st.color));
    if (!k) { log.innerHTML = 'Primero colorea el grafo.'; return; }
    st.ids.forEach((v) => { if (st.color[v]) st.color[v] = ((st.color[v] - 1 + 1) % k) + 1; });
    log.innerHTML = `Rotación ${tex('\\tau_1')} en ${tex('(\\mathbb{Z}_{' + k + '},+_{' + k + '})')}: cambian las franjas, los choques siguen en 0.`;
    st.steps = [];
    draw();
  }

  /* ---------- Dibujo ---------- */
  const lbl = (v) => v.replace(/(\d+)/, (d) => [...d].map((x) => '₀₁₂₃₄₅₆₇₈₉'[x]).join(''));
  const course = (v) => ESPOCH6.find((c) => c.id === v);

  function draw(fresh, last) {
    svg.innerHTML = '';
    const bad = [];
    st.E.forEach(([a, b], i) => {
      const l = document.createElementNS(NS, 'line');
      const conflict = st.color[a] && st.color[a] === st.color[b];
      if (conflict) bad.push([a, b]);
      Object.entries({ x1: st.pos[a][0], y1: st.pos[a][1], x2: st.pos[b][0], y2: st.pos[b][1] }).forEach(([k, v]) => l.setAttribute(k, v));
      l.setAttribute('class', 'ledge' + (conflict ? ' bad' : '') + (fresh ? ' fresh' : ''));
      l.style.setProperty('--i', i);
      svg.appendChild(l);
    });
    st.ids.forEach((v, i) => {
      const [x, y] = st.pos[v];
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'lnode' + (v === last ? ' last' : '') + (fresh ? ' fresh' : ''));
      g.style.setProperty('--i', i);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      const c = course(v);
      g.setAttribute('aria-label', `${v}${c ? ' ' + c.name : ''}, franja ${st.color[v] || 'sin asignar'}`);
      g.innerHTML = `<circle cx="${x}" cy="${y}" r="22" fill="${PALETTE[st.color[v]] || '#fff'}"/>` +
        `<text x="${x}" y="${y + (st.color[v] ? -1 : 6)}" font-size="17">${lbl(v)}</text>` +
        (st.color[v] ? `<text x="${x}" y="${y + 14}" font-size="12">C${st.color[v]}</text>` : '') +
        `<title>${c ? `${c.name}\n${c.doc} · ${c.pao} · ${c.aula}` : v}</title>`;
      const cyc = (e) => { e.preventDefault(); e.stopPropagation(); stop(); st.steps = [];
        st.color[v] = (st.color[v] + 1) % PALETTE.length; log.innerHTML = 'Coloreado manual: evita aristas rojas.'; draw(false, v); };
      g.addEventListener('click', cyc);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') cyc(e); });
      svg.appendChild(g);
    });
    stats(bad);
  }

  function stats(bad) {
    const n = st.ids.length, m = st.E.length;
    const D = Math.max(0, ...st.ids.map(deg));
    const w = omega();
    const used = new Set(Object.values(st.color).filter(Boolean));
    const k = used.size;
    const done = st.ids.every((v) => st.color[v]);
    let verdict;
    if (bad.length) verdict = `<span class="v-bad">✗ ${bad.length} choque${bad.length > 1 ? 's' : ''}: arista monocromática</span>`;
    else if (!done) verdict = `<span class="v-wait">Faltan ${st.ids.filter((v) => !st.color[v]).length} vértices</span>`;
    else if (k === w) verdict = `<span class="v-ok">✔ Propia y óptima: ${tex('k=\\omega(G)=' + k)}</span>`;
    else verdict = `<span class="v-mid">✔ Propia con ${tex('k=' + k)}; ¿se puede con ${tex('\\omega(G)=' + w)}?</span>`;
    info.innerHTML =
      `<div>${tex(`|V|=${n},\\ |E|=${m},\\ \\textstyle\\sum\\deg=${2 * m}`)}</div>` +
      `<div>${tex(`\\omega(G)=${w}\\ \\le\\ \\chi(G)\\ \\le\\ \\Delta(G)+1=${D + 1}`)}</div>` +
      `<div>${verdict}</div>`;
  }

  /* ---------- Controles ---------- */
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.set) load(b.dataset.set);
    if (b.dataset.act === 'wp') run('wp', true);
    if (b.dataset.act === 'ds') run('ds', true);
    if (b.dataset.act === 'step') { stop(); if (!st.steps.length || st.stepIdx >= st.steps.length) { st.algo = 'ds'; st.steps = dsatur(); st.stepIdx = 0; st.ids.forEach((v) => { st.color[v] = 0; }); } step(); }
    if (b.dataset.act === 'rot') rotate();
    if (b.dataset.act === 'clear') load(st.set);
  });
  crit.addEventListener('change', (e) => {
    criteria[e.target.value] = e.target.checked;
    load('espoch');
  });
  // Enter y espacio activan el control enfocado sin pasar de diapositiva; las flechas siguen navegando
  root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') e.stopPropagation(); });

  load('espoch');
  // en la exportación a PDF se muestra el resultado de DSatur
  if (new URLSearchParams(location.search).has('print')) {
    dsatur().forEach((x) => { st.color[x.v] = x.c; });
    log.innerHTML = 'Resultado de DSatur. En la versión web se colorea en vivo.';
    draw();
  }
  window.__lab = { st, welshPowell, dsatur, omega, load }; // para pruebas
})();
