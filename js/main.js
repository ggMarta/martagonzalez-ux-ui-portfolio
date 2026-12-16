// Marta González · portfolio — interacción
/* ---------- Cursor rosa: sigue al ratón y crece sobre enlaces y botones ---------- */
(function(){
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const dot = document.getElementById('dot');
  addEventListener('mousemove', e => {
    dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    dot.classList.add('is-on');
    dot.classList.toggle('is-link', !!e.target.closest('a, button'));
  }, { passive: true });
  document.addEventListener('mouseleave', () => dot.classList.remove('is-on'));
})();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = () => innerWidth <= 600;

/* ---------- Portada + imágenes de una en una ----------
   La primera parada del scroll es la portada; después, un proyecto por parada.
   Solo se ve una imagen; al hacer scroll sale por arriba y entra la siguiente.
   Se para en Grassroots, el último proyecto.
   Hacia arriba, desde el primer Cuidarse jugando se vuelve a la portada con el mismo movimiento al revés. */
const N = 4;
const root = document.documentElement;
const left = document.querySelector('.left');
const items = [...document.querySelectorAll('.item')];             // 3 copias de cada proyecto
const snaps = [...document.querySelectorAll('.snap')];             // parada 0 = portada, parada k+1 = proyecto k
const btns = [...document.querySelectorAll('.index button')];
const rows = [...document.querySelectorAll('.index li')];
const mod = (a, b) => ((a % b) + b) % b;
const get = k => items[mod(k, N) * 3];
let current = null;

const step = () => snaps[1].offsetTop - snaps[0].offsetTop;
const centerOf = i => snaps[i].offsetTop + snaps[i].offsetHeight / 2 - innerHeight / 2;
// r: -2 = portada (sin formas), -2…-1 = suben las formas, -1…0 = el título se encoge y entran los proyectos
const MFA = 0;   // ya no hay portada con el nombre: se empieza en la frase y todo el recorrido es para el telón
const raw = () => {
  const c0 = centerOf(0), c2 = centerOf(2);
  if (scrollY < c2) {                                     // todo el recorrido es el telón (la frase ya está en el centro)
    const u = (scrollY - c0) / (c2 - c0);
    return -1 + u;
  }
  if (scrollY < c2) return -2 + 2 * (scrollY - c0) / (c2 - c0);     // portada → primer proyecto (tramo largo)
  if (mobile()) return 0;
  return (scrollY - c2) / (snaps[3].offsetTop - snaps[2].offsetTop);   // de proyecto en proyecto
};
const pos = () => Math.max(-1, raw());                             // -1 = portada, 0 = primer proyecto…
// En móvil la tarjeta ocupa todo el hueco que queda debajo del texto
let leftBottom = 260;
// Móvil: las tarjetas van apiladas como un mazo; las de detrás asoman por debajo
// Móvil: zona de la tarjeta entre los enlaces y el "SCROLL →" de abajo
const mobBox = () => { const ib = document.querySelector('.minfo'); const top = panelH() + ib.offsetHeight + 24, bottom = innerHeight - 24; return { top, h: Math.max(200, bottom - top) }; };
// distancia entre una tarjeta y la siguiente: en móvil van seguidas (para que asome la de abajo); en ordenador, una pantalla
const spacing = () => innerHeight;
const centerY = () => mobile() ? mobBox().top + mobBox().h / 2 : innerHeight / 2;
const sizeOf = el => {
  if (mobile()) { const w = Math.min(344, innerWidth - 48), h = Math.min(mobBox().h, Math.round(w * 336 / 344)); return { w, h }; }   // móvil: tarjeta vertical a todo el ancho
  if (!mobile()) { const h0 = Math.max(220, innerHeight - DTOP - 32); const w = Math.min((innerWidth - 96) * 0.66, h0 * 1.46); return { w, h: w / 1.46 }; }   // ordenador: todas iguales, apaisadas
  const r = +el.dataset.ratio, colW = mobile() ? innerWidth - 32 : innerWidth * 0.32;
  const maxH = innerHeight * (mobile() ? 0.5 : 0.72);
  const w = Math.min(colW, maxH * r);
  return { w, h: w / r };
};
// cuánto hay que bajar y agrandar el texto para que en la portada quede centrado en vertical
const placeIntro = () => {
  const prev = left.style.transform; left.style.transform = 'none';
  const r = left.getBoundingClientRect(); left.style.transform = prev;
  leftBottom = r.bottom;
  const sc = mobile() ? 1 : 2;
  root.style.setProperty('--intro-s', sc);
  root.style.setProperty('--intro-dy', (innerHeight / 2 - r.top - r.height * sc / 2) + 'px');
};

// En móvil no se usa el scroll de la página: la posición (pv) la mueve el dedo
let pv = 0;   // posición del mazo en móvil (0 = Cuidarse jugando)
const getP = () => {
  if (!mobile()) return pos();
  const sp = Math.max(-1, Math.min(0, pos()));     // el scroll vertical solo sirve para portada ↔ proyectos
  if (sp < -0.02 && pv !== 0 && !tween) pv = 0;    // al volver a la portada, el mazo vuelve al primero
  return sp < 0 ? sp : Math.max(0, Math.min(N - 1, pv));
};
const minfo = document.querySelector('.minfo');
const dots = Array.from({ length: N }, () => document.querySelector('.mdots').appendChild(document.createElement('i')));
let infoK = -1;
const fitTitle = () => {             // el título del proyecto siempre en una línea: si no cabe a 36 px, se reduce
  const t = minfo.querySelector('.minfo__t'); t.style.fontSize = '';
  const max = mobile() ? minfo.clientWidth - 48 : minfo.clientWidth;
  if (t.scrollWidth > max) t.style.fontSize = Math.floor(36 * max / t.scrollWidth) + 'px';
};
const setInfo = k => {
  if (k === infoK) return;
  const first = infoK < 0; infoK = k;
  const el = get(k);
  const put = () => {
    minfo.querySelector('.minfo__t').textContent = el.dataset.name;
    minfo.querySelector('.minfo__d').textContent = el.dataset.desc;
    const g = minfo.querySelector('.minfo__g');
    g.textContent = '';
    el.dataset.tags.split('#').map(t => t.trim()).filter(Boolean).forEach(t => { const c = document.createElement('span'); c.className = 'chip'; c.textContent = t; g.appendChild(c); });
    if (el.dataset.badge) { const br = document.createElement('i'); br.className = 'minfo__br'; g.appendChild(br); }
    if (el.dataset.badge) { const bd = document.createElement('span'); bd.className = 'minfo__badge'; bd.textContent = el.dataset.badge; g.appendChild(bd); }
    fitTitle();
  };
  if (first) return put();
  minfo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).onfinish = () => {
    put(); minfo.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, fill: 'forwards' }).onfinish = a => a.target.cancel?.();
  };
};
const update = () => {
  if (root.classList.contains('is-detail')) return;
  const p = getP();
  const t = Math.min(1, Math.max(0, -p));                            // 1 = portada, 0 = proyectos
  root.style.setProperty('--t', t.toFixed(4));
  root.style.setProperty('--s', Math.max(0, Math.min(2, raw() + 2)).toFixed(4));   // avance de las formas
  root.classList.toggle('is-cover', t > 0.5);
  const base = Math.floor(p);
  items.forEach(el => el.hidden = true);
  const mob = mobile(), q = Math.max(p, 0), drop = Math.max(0, -p) * innerHeight;   // en la portada, todo una pantalla más abajo
  const kA = mob ? 0 : Math.max(0, base - 1), kB = mob ? N - 1 : Math.min(N - 1, base + 2);
  for (let k = kA; k <= kB; k++) {
    const el = get(k), { w, h } = sizeOf(el);
    el.hidden = false;
    el.dataset.k = k;
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    if (!mob) {
      // Una sola tarjeta, a la derecha. Al bajar con la rueda, la tarjeta sale por la izquierda
      // y la siguiente entra desde la derecha (se deslizan de derecha a izquierda).
      const d = k - q;
      const t2 = Math.min(1, Math.max(0, -raw()));                // entrada: llega desde la derecha mientras el panel negro se recoge
      // barra arriba: tarjeta alineada a la izquierda con el título y la siguiente asomando a la derecha
      const cx = 48 + w / 2;
      const x = (cx - innerWidth / 2) + d * (d < 0 ? w + 96 : w + 24) + t2 * innerWidth * 0.5;   // la anterior sale del todo por la izquierda
      const y = DTOP;
      el.style.transformOrigin = '50% 50%';
      el.style.zIndex = '';
      el.style.opacity = Math.abs(d) > 1.5 ? 0 : 1;
      el.style.transform = `translate(calc(-50% + ${x}px), ${y}px)`;
      continue;
    }
    // Carrusel (móvil): una tarjeta a todo el ancho; las demás, a los lados (16 px de hueco), se deslizan con el dedo.
    const d = k - q;
    const t2 = Math.min(1, Math.max(0, -raw()));                 // entrada: sube desde abajo mientras se recoge el telón
    const top = mobBox().top;
    const x = d * (w + 16);
    const y = top + t2 * innerHeight * 0.5;
    const tf = `translate(calc(-50% + ${x}px), ${y}px)`;
    el.style.transformOrigin = '50% 50%';
    el.style.zIndex = '';
    el.style.opacity = 1;
    if (k === 0) { const md = document.querySelector('.mdots'); md.style.top = (mobBox().top + h + 16 + t2 * innerHeight * 0.5) + 'px'; }
    el.style.transform = tf;
  }

  // Lista de la derecha: el proyecto actual a media altura y en negro; los demás debajo/encima, apagándose
  rows.forEach((li, i) => {
    const d = i - Math.max(p, 0);
    li.style.transform = `translateY(${d * 22 - 11}px)`;
    li.firstElementChild.style.opacity = Math.max(0.08, 1 - Math.abs(d) * 0.6);
  });
  const c = Math.round(p);
  if (c !== current) {
    current = c;
    if (mob) dots.forEach((dt, i) => dt.classList.toggle('is-on', i === Math.max(0, Math.min(N - 1, c))));
    setInfo(Math.max(0, Math.min(N - 1, c)));
    items.forEach(el => el.tabIndex = (+el.dataset.k === mod(c, N) && !el.hidden) ? 0 : -1);
    btns.forEach((b, i) => b.setAttribute('aria-current', String(c >= 0 && i === mod(c, N))));
  }
};
// k = -1 es la portada
let tween = null;
const animatePv = (to, ms = 420) => {
  if (tween) cancelAnimationFrame(tween);
  const from = pv, t0 = performance.now();
  const tick = now => {
    const t = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 3);
    pv = from + (to - from) * e; update();
    tween = t < 1 ? requestAnimationFrame(tick) : null;
  };
  tween = requestAnimationFrame(tick);
};
const goTo = (k, behavior) => {
  k = Math.max(0, Math.min(N - 1, k));
  if (mobile()) {
    const instant = behavior === 'instant' || reduce;
    if (k < 0) { window.scrollTo({ top: centerOf(0), behavior: instant ? 'instant' : 'smooth' }); return; }
    if (pos() < -0.01) window.scrollTo({ top: centerOf(2), behavior: instant ? 'instant' : 'smooth' });
    const tgt = k;
    if (instant) { pv = tgt; update(); } else animatePv(tgt);
    return;
  }
  const top = centerOf(k < 0 ? 0 : Math.min(snaps.length - 1, k + 2));
  window.scrollTo({ top, behavior: behavior || (reduce ? 'auto' : 'smooth') });
};
const kNear = p => p;
const nearestOf = p => { const k = kNear(p); goTo(k, 'instant'); update(); return get(k); };
const centerOn = (el, behavior) => goTo(+(el.dataset.k ?? el.dataset.p), behavior);
btns.forEach((b, i) => b.addEventListener('click', () => goTo(kNear(i))));
addEventListener('keydown', e => {
  if (root.classList.contains('is-detail') || document.getElementById('mapp')) return;   // la web ya es la de pestañas: las flechas no pasan tarjetas
  if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && e.target === document.body)) { e.preventDefault(); goTo(current + 1); }
  if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); goTo(current - 1); }
});
document.getElementById('toTop').addEventListener('click', e => { e.preventDefault(); goTo(-1); });
// Ordenador: el tramo portada ↔ primer proyecto es largo; si el "encaje" del navegador devuelve la página
// a donde estaba, se hace el recorrido completo igualmente (las formas suben durante el recorrido)
let coverNudge = -1e9;
/* Ordenador: entre proyectos no hay posiciones intermedias. Cada gesto de rueda o de trackpad pasa UNA tarjeta,
   con un desplazamiento suave (950 ms). La inercia del trackpad sigue siendo el mismo gesto, así que no pasa más
   tarjetas; un gesto nuevo se reconoce por una pausa o porque el desplazamiento vuelve a acelerar.
   Si llegas a las tarjetas desde el telón, ese mismo gesto no pasa de tarjeta.
   Desde el primer proyecto hacia arriba, la rueda vuelve a mover el telón con normalidad. */
let deskTween = false;
(function(){
  let lastT = 0, lastAbs = 0, armed = false, wasCurtain = false, lastStep = 0;
  const hist = [];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tweenTo = top => {
    const from = scrollY, t0 = performance.now(), dur = 950;
    deskTween = true;
    const tick = now => {
      const t = Math.min(1, (now - t0) / dur);
      window.scrollTo({ top: from + (top - from) * ease(t), behavior: 'instant' });
      if (t < 1) requestAnimationFrame(tick); else deskTween = false;
    };
    requestAnimationFrame(tick);
  };
  addEventListener('wheel', e => {
    if (mobile() || root.classList.contains('is-detail') || e.ctrlKey || e.target.closest('.mapp, .pv, .pvz')) return;   // en las pestañas y dentro del proyecto, la rueda hace scroll normal
    const now = performance.now(), abs = Math.abs(e.deltaY);
    // ¿Gesto nuevo? Tras una pausa, o si el desplazamiento vuelve a acelerar en medio de la inercia del trackpad
    // (la inercia siempre va frenando; un gesto nuevo la hace subir otra vez).
    if (now - lastT > 220) hist.length = 0;
    hist.push(abs); if (hist.length > 10) hist.shift();
    const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
    const rising = hist.length >= 8 && avg(hist.slice(-4)) > avg(hist.slice(-8, -4)) * 1.5 && avg(hist.slice(-4)) > 8;
    if (now - lastT > 220 || (rising && now - lastStep > 450)) { armed = true; wasCurtain = false; hist.length = 0; hist.push(abs); }
    lastT = now; lastAbs = abs;
    if (deskTween) { e.preventDefault(); return; }
    const r = raw();

    if (wasCurtain) { wasCurtain = false; armed = false; }    // el gesto que te trajo hasta aquí no pasa de tarjeta
    const k = Math.max(0, Math.min(N - 1, Math.round(r)));

    e.preventDefault();
    if (!armed || abs < 2) return;
    armed = false; lastStep = now;
    const to = Math.max(0, Math.min(N - 1, k + Math.sign(e.deltaY)));
    tweenTo(centerOf(to + 2));
  }, { passive: false });
})();
addEventListener('wheel', e => {
  return;   // ya no hace falta: sin encaje, la página sigue a la rueda
  const r = raw(), now = performance.now();
  if (now - coverNudge < 1400) return;
  if (e.deltaY > 0 && r < -1.5) { coverNudge = now; setTimeout(() => { if (raw() < -1.9) glideTo(centerOf(2)); }, 380); }
  if (e.deltaY < 0 && r > -0.5 && r < 0.5) { coverNudge = now; setTimeout(() => { if (Math.abs(raw()) < 0.1) glideTo(centerOf(0)); }, 380); }
}, { passive: true });
// desplazamiento suave sin "encaje" (para el tramo largo de la portada)
function glideTo(top) {
  root.style.scrollSnapType = 'none';
  const from = scrollY, t0 = performance.now(), dur = 1100;
  const tick = now => {
    const t = Math.min(1, (now - t0) / dur), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo({ top: from + (top - from) * e, behavior: 'instant' });
    if (t < 1) requestAnimationFrame(tick); else root.style.scrollSnapType = '';
  };
  requestAnimationFrame(tick);
}

/* Móvil: deslizar hacia los lados cambia de proyecto (la tarjeta sigue al dedo).
   Arriba/abajo es el scroll normal de la página: portada ↔ proyectos. */
(function(){
  let x0, y0, p0, axis = null, active = false;
  const skip = e => !mobile() || root.classList.contains('is-detail') || pos() < -0.5 || e.target.closest('.detail, .cv, .mlinks, .left, .mapp');
  addEventListener('touchstart', e => {
    if (skip(e)) return;
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; p0 = pv; axis = null; active = true;
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (!active) return;
    const dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0;
    if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (axis !== 'x') return;
    e.preventDefault();
    if (tween) { cancelAnimationFrame(tween); tween = null; }
    let v = p0 - dx / (innerWidth - 32);
    if (v < 0) v *= 0.3; else if (v > N - 1) v = N - 1 + (v - N + 1) * 0.3;   // en los extremos, se resiste un poco
    pv = v;
    update();
  }, { passive: false });
  addEventListener('touchend', () => {
    if (!active) return;
    active = false;
    if (axis !== 'x') return;
    const moved = pv - p0;
    let to = Math.round(p0);
    if (moved > 0.12) to = Math.ceil(p0 + 0.001); else if (moved < -0.12) to = Math.floor(p0 - 0.001);
    animatePv(Math.max(0, Math.min(N - 1, to)));
  });
  document.getElementById('toTopM').addEventListener('click', e => { e.preventDefault(); goTo(-1); });
})();

/* Móvil: las formas siguen al dedo y se quedan donde las sueltas, pero las tarjetas no se quedan a medias:
   al soltar en el tramo en que entran, terminan de entrar (o, si ibas hacia arriba, vuelven a salir). */
(function(){
  let lastY = scrollY, dir = 1, timer = null, touching = false;
  const settle = () => {
    if (touching || deskTween || root.classList.contains('is-detail')) return;
    const r = raw();
    if (false) {   // telón: ya no se ajusta solo; si lo dejas a medias, se queda ahí
      const c0 = centerOf(0), c2 = centerOf(2), y1 = c0 + (c2 - c0) * MFA;   // y1 = justo antes de que entren las tarjetas
      window.scrollTo({ top: dir > 0 ? c2 : y1, behavior: reduce ? 'auto' : 'smooth' });
    } else if (!mobile() && r > 0) {                // ordenador: entre proyectos, ninguna tarjeta se queda a medias
      const f = r - Math.floor(r);
      if (f > 0.01 && f < 0.99) {
        let k = dir > 0 ? (f > 0.15 ? Math.ceil(r) : Math.floor(r)) : (f < 0.85 ? Math.floor(r) : Math.ceil(r));
        k = Math.max(0, Math.min(N - 1, k));
        window.scrollTo({ top: centerOf(k + 2), behavior: reduce ? 'auto' : 'smooth' });
      }
    }
  };
  addEventListener('touchstart', () => { touching = true; clearTimeout(timer); }, { passive: true });
  addEventListener('touchend', () => { touching = false; clearTimeout(timer); timer = setTimeout(settle, 140); }, { passive: true });
  addEventListener('scroll', () => {
    const y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
    clearTimeout(timer); timer = setTimeout(settle, mobile() ? 140 : 220);
  }, { passive: true });
})();

let raf = null;
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { update(); raf = null; }); }, { passive: true });
addEventListener('resize', () => { placeIntro(); if (current !== null) goTo(current, 'instant'); update(); });
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
document.getElementById('mcovTop').addEventListener('click', e => { e.preventDefault(); goTo(-1); });
document.getElementById('mcovTopD').addEventListener('click', e => { e.preventDefault(); goTo(-1); });
document.getElementById('mcovId').addEventListener('click', e => { e.preventDefault(); setPanel(panel() === 'full' ? 'half' : 'full'); });
const panel = () => root.dataset.panel || 'half';
const panelW = () => mobile() ? ({ full: innerWidth, half: innerWidth / 3, min: 56 })[panel()] : 0;   // ordenador: la zona negra es una barra arriba
const BAR = 72, DTOP = BAR + 172;   // ordenador: alto de la barra y dónde empieza la tarjeta
const panelH = () => ({ full: innerHeight, half: 352, min: 48 })[panel()];
const setPanel = p => {
  if (p === panel()) return;
  root.classList.add('is-panelanim');
  root.dataset.panel = p;
  document.querySelectorAll('.pctl button').forEach(b => { b.classList.toggle('is-on', b.dataset.p === p); b.setAttribute('aria-pressed', b.dataset.p === p); });
  requestAnimationFrame(() => { fitTitle(); update(); });
  clearTimeout(setPanel.t); setPanel.t = setTimeout(() => root.classList.remove('is-panelanim'), 750);
};
document.querySelectorAll('.pctl button').forEach(b => b.addEventListener('click', e => { e.preventDefault(); setPanel(b.dataset.p); }));
const ptog = document.querySelector('.ptog');
ptog.addEventListener('click', e => { e.preventDefault(); setPanel(panel() === 'min' ? 'half' : 'min'); });
const ptogLabel = () => ptog.setAttribute('aria-label', panel() === 'min' ? 'Abrir el panel' : 'Recoger el panel');
new MutationObserver(ptogLabel).observe(root, { attributes: true, attributeFilter: ['data-panel'] });
document.getElementById('mcovMini').addEventListener('click', e => { e.preventDefault(); setPanel('half'); });
const start = () => { root.dataset.panel = 'half'; document.querySelector('.pctl [data-p="half"]').classList.add('is-on'); setInfo(0); placeIntro(); goTo(0, 'instant'); update(); };
start();
addEventListener('load', () => { placeIntro(); goTo(Math.max(0, current), 'instant'); update(); });

/* ---------- Desplegable "Sobre mí" ---------- */
(function(){
  const btn = document.getElementById('aboutBtn'), cv = document.getElementById('cv');
  const set = open => { btn.setAttribute('aria-expanded', String(open)); cv.classList.toggle('is-open', open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
  // se cierra al volver a la portada
  addEventListener('scroll', () => { if (root.classList.contains('is-cover')) set(false); }, { passive: true });
})();

/* ---------- Saber más: la foto crece hasta ocupar 2 de 3 columnas y el texto la otra ----------
   Cada proyecto abierto tiene su dirección (#cuidarse-jugando…), así funciona el "atrás" del navegador. */
(function(){
  const detail = document.getElementById('detail');
  const prevB = document.getElementById('dPrev'), nextB = document.getElementById('dNext');
  const slugOf = el => el.getAttribute('href').replace('.html', '');
  const firstOf = p => items.find(el => +el.dataset.p === p);
  let zoom = null, zoomFrom = null;
  const target = () => mobile()
    ? { left: 0, top: 0, width: innerWidth, height: innerHeight * 0.46 }
    : { left: innerWidth / 3, top: 0, width: innerWidth * 2 / 3, height: innerHeight };
  const place = (box, r) => Object.assign(box.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });

  function fill(el) {
    const p = +el.dataset.p;
    document.getElementById('dTitle').textContent = '[' + String(p + 1).padStart(2, '0') + '] ' + el.dataset.name;
    document.getElementById('dDesc').textContent = el.dataset.desc;
    document.getElementById('dTags').textContent = el.dataset.tags;
    const tpl = document.getElementById('body-' + slugOf(el));
    document.getElementById('dBody').innerHTML = tpl ? tpl.innerHTML : '';
    detail.scrollTop = 0;
    prevB.hidden = p <= 0;
    nextB.hidden = p >= N - 1;
    if (p > 0) prevB.title = firstOf(p - 1).dataset.name;
    if (p < N - 1) nextB.title = firstOf(p + 1).dataset.name;
  }
  function openDetail(el, push = true, fromRect = null) {
    if (zoom) return;
    if (push) history.pushState({ project: +el.dataset.p }, '', '#' + slugOf(el));
    zoomFrom = el;
    zoom = document.createElement('div');
    zoom.className = 'zoom';
    const img = el.querySelector('img');
    if (img) { const l = document.createElement('div'); l.className = 'zoom__layer is-in'; l.style.transition = 'none'; l.appendChild(img.cloneNode()); zoom.appendChild(l); }
    const cap = document.createElement('span'); cap.className = 'zoom__cap'; zoom.appendChild(cap);
    place(zoom, fromRect || el.querySelector('.item__img').getBoundingClientRect());
    document.body.appendChild(zoom);
    el.style.visibility = 'hidden';
    fill(el);
    document.documentElement.classList.add('is-detail');
    detail.hidden = false;
    story.key = '-1:0:' + slugOf(el);
    zoom.offsetWidth;
    place(zoom, target());
    requestAnimationFrame(() => detail.classList.add('is-open'));
    setTimeout(() => document.getElementById('dClose').focus({ preventScroll: true }), 500);
  }
  function switchTo(p) {
    if (!zoom || p < 0 || p >= N) return;
    zoomFrom.style.visibility = '';
    const el = nearestOf(p);
    centerOn(el, 'instant');                     // la columna de detrás también se mueve
    history.replaceState({ project: p }, '', '#' + slugOf(el));
    zoomFrom = el;
    el.style.visibility = 'hidden';
    story.key = null;
    setTimeout(() => story.show(-1), 250);
    detail.classList.remove('is-open');
    setTimeout(() => { fill(el); detail.classList.add('is-open'); }, 250);
  }
  // Historia visual: qué imagen corresponde a la parte del texto que se está leyendo
  const story = {
    key: null,
    data: () => { const j = document.getElementById('vis-' + slugOf(zoomFrom)); return j ? JSON.parse(j.textContent) : { cover: '', sections: [] }; },
    show(i, j = 0) {
      if (!zoom) return;
      const d = this.data();
      const v = i < 0 ? { img: d.cover, cover: true } : (d.sections[i] || [])[j];
      if (!v) return;                                            // fase sin imagen: se queda la anterior
      const key = i + ':' + j + ':' + slugOf(zoomFrom);
      if (key === this.key) return;
      this.key = key;
      const layer = document.createElement('div');
      layer.className = 'zoom__layer' + (v.cover ? '' : ' is-contain');
      if (v.img) { const im = document.createElement('img'); im.src = v.img; im.alt = ''; layer.appendChild(im); }
      else layer.innerHTML = v.html;
      zoom.querySelectorAll('.zoom__layer').forEach(o => { o.classList.remove('is-in'); o.classList.add('is-out'); setTimeout(() => o.remove(), 700); });
      zoom.insertBefore(layer, zoom.querySelector('.zoom__cap'));
      requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add('is-in')));
      const cap = zoom.querySelector('.zoom__cap');
      const lab = i >= 0 ? detail.querySelectorAll('.detail__body .sec')[i]?.querySelector('.sec__label') : null;
      cap.textContent = lab ? lab.textContent : '';
      cap.classList.toggle('is-on', !!lab);
    },
    onScroll() {
      if (!zoom) return;
      const secs = [...detail.querySelectorAll('.detail__body .sec')];
      const mid = detail.getBoundingClientRect().top + detail.clientHeight * 0.5;
      let i = -1;
      secs.forEach((sec, n) => { if (sec.getBoundingClientRect().top < mid) i = n; });
      if (detail.scrollTop + detail.clientHeight >= detail.scrollHeight - 4) i = secs.length - 1;   // al final del todo, la última fase
      if (i < 0) return this.show(-1);
      const r = secs[i].getBoundingClientRect(), list = this.data().sections[i] || [];
      const prog = Math.min(0.999, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
      this.show(i, Math.floor(prog * Math.max(1, list.length)));
    }
  };
  detail.addEventListener('scroll', () => story.onScroll(), { passive: true });

  // salir del proyecto: fundido a blanco y vuelve a la home
  const fade = document.createElement('div');
  fade.style.cssText = 'position:fixed;inset:0;background:var(--fadebg);z-index:9999;opacity:0;pointer-events:none;transition:opacity .22s ease';
  document.body.appendChild(fade);
  let closing = false;
  function closeDetail() {
    if (!zoom || closing) return;
    closing = true;
    fade.style.pointerEvents = 'auto';
    fade.style.opacity = '1';
    setTimeout(() => { closing = false; closeNow(); fade.style.transitionDuration = '.32s'; fade.style.opacity = '0'; fade.style.pointerEvents = 'none';
      setTimeout(() => { fade.style.transitionDuration = '.22s'; }, 340); }, 230);
  }
  function closeNow() {
    if (!zoom) return;
    // salir del proyecto: sin animación, vuelve a la home tal cual
    const z = zoom, el = zoomFrom;
    zoom = null;
    detail.style.transition = 'none';
    detail.classList.remove('is-open');
    story.key = null;
    z.remove();
    detail.hidden = true;
    el.style.visibility = '';
    document.documentElement.classList.remove('is-detail');
    el.focus({ preventScroll: true });
    update();
    requestAnimationFrame(() => { detail.style.transition = ''; });
  }
  const requestClose = () => { if (!zoom) return; if (history.state && history.state.project !== undefined) history.back(); else { history.replaceState(null, '', location.pathname); closeDetail(); } };

  items.forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    if (+el.dataset.k !== Math.max(0, current)) return centerOn(el);   // la de un lado: primero se pone en el centro
    openDetail(el);
  }));
  prevB.addEventListener('click', () => switchTo(+zoomFrom.dataset.p - 1));
  nextB.addEventListener('click', () => switchTo(+zoomFrom.dataset.p + 1));
  document.getElementById('dClose').addEventListener('click', requestClose);
  addEventListener('keydown', e => { if (e.key === 'Escape') requestClose(); });
  addEventListener('resize', () => { if (zoom) place(zoom, target()); });

  // "Volver", "Anterior" y "Siguiente" se esconden mientras haces scroll por el proyecto y vuelven al parar
  const back = document.getElementById('dClose'), dNav = document.getElementById('dNav');
  let backT;
  detail.addEventListener('scroll', () => {
    back.classList.add('is-away'); dNav.classList.add('is-away');
    clearTimeout(backT);
    backT = setTimeout(() => { back.classList.remove('is-away'); dNav.classList.remove('is-away'); }, 600);
  }, { passive: true });

  // abrir un proyecto desde la lista del móvil (la ampliación sale de la miniatura)
  window.__openProject = (p, rect) => { if (zoom) return; const el = nearestOf(p); centerOn(el, 'instant'); openDetail(el, true, rect); };
  // Atrás / adelante del navegador y enlaces directos (…/index.html#sione)
  const fromHash = () => items.findIndex(el => '#' + slugOf(el) === location.hash);
  addEventListener('popstate', () => {
    if (document.getElementById('mapp')) return;   // ahora los proyectos se abren en la vista nueva
    const i = fromHash();
    if (i < 0) { closeDetail(); return; }
    const p = +items[i].dataset.p;
    if (!zoom) { const el = nearestOf(p); centerOn(el, 'instant'); openDetail(el, false); }
    else if (+zoomFrom.dataset.p !== p) switchTo(p);
  });
  if (!document.getElementById('mapp') && fromHash() >= 0) {
    const p = +items[fromHash()].dataset.p, hash = location.hash;
    history.replaceState(null, '', location.pathname);
    history.pushState({ project: p }, '', hash);
    addEventListener('load', () => {
      placeIntro();
      const el = nearestOf(p); centerOn(el, 'instant');
      setTimeout(() => openDetail(el, false), 60);
    });
  }
})();

// ---------- Pizarra en la zona negra ----------
// El ratón deja un trazo de luz; a los pocos segundos se va apagando y desaparece.
(() => {
  const [cv, cv2] = document.querySelectorAll('.board'), mc = document.querySelector('.mcov');
  if (!cv || !mc) return;
  const ctx = cv.getContext('2d'), ctx2 = cv2.getContext('2d');   // abajo el brillo, encima la línea
  const COLOR = '#E73B7B', HOLD = 1000, FADE = 800;                 // se ve 1 s y tarda 0,8 s en borrarse
  let strokes = [], cur = null, lastT = 0, raf = 0;
  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    for (const [c, x] of [[cv, ctx], [cv2, ctx2]]) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); }
    loop();
  };
  function draw(now) {
    ctx.clearRect(0, 0, innerWidth, innerHeight); ctx2.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = ctx2.lineCap = 'round'; ctx.lineJoin = ctx2.lineJoin = 'round';
    ctx.shadowColor = COLOR; ctx.shadowBlur = 14; ctx.strokeStyle = COLOR; ctx.lineWidth = 4;
    ctx2.strokeStyle = '#FFD3E3'; ctx2.lineWidth = 1.6;
    for (const st of strokes) for (let i = 1; i < st.length; i++) {
      const a = st[i - 2] || st[i - 1], p = st[i - 1], c = st[i];
      const al = Math.max(0, Math.min(1, 1 - (now - p.t - HOLD) / FADE));
      if (al <= 0) continue;
      const m1x = (a.x + p.x) / 2, m1y = (a.y + p.y) / 2, m2x = (p.x + c.x) / 2, m2y = (p.y + c.y) / 2;
      for (const x of [ctx, ctx2]) { x.globalAlpha = al; x.beginPath(); x.moveTo(m1x, m1y); x.quadraticCurveTo(p.x, p.y, m2x, m2y); x.stroke(); }
    }
  }
  function loop() {
    cancelAnimationFrame(raf);
    const tick = () => {
      const now = performance.now();
      // quita los puntos ya apagados
      strokes = strokes.map(st => { let k = 0; while (k < st.length - 2 && now - st[k + 1].t > HOLD + FADE) k++; return k ? st.slice(k) : st; })
                       .filter(st => now - st[st.length - 1].t < HOLD + FADE || st === cur);
      if (cur && !strokes.includes(cur)) cur = null;
      draw(now);
      raf = strokes.length ? requestAnimationFrame(tick) : 0;
    };
    tick();
  }
  const inside = (x, y) => {
    if (root.classList.contains('is-detail') || root.dataset.panel === 'min') return false;
    const r = mc.getBoundingClientRect();
    return x >= r.left && x < r.right && y >= r.top && y < r.bottom;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;                 // en móvil no, para no liar el gesto con el dedo
    const x = e.clientX, y = e.clientY, t = performance.now();
    if (!inside(x, y)) { cur = null; return; }
    if (!cur || t - lastT > 400) { cur = [{ x, y, t }]; strokes.push(cur); }
    else {
      const p = cur[cur.length - 1];
      if (Math.hypot(x - p.x, y - p.y) < 2) return;
      cur.push({ x, y, t });
    }
    lastT = t;
    if (!raf) loop();
  }, { passive: true });
  document.addEventListener('pointerleave', () => { cur = null; });
  addEventListener('resize', size);
  size();
})();

// ---------- Móvil: pestañas Info / Work / Contact ----------
(() => {
  const app = document.getElementById('mapp'); if (!app) return;
  const tabs = [...app.querySelectorAll('.mp')], views = [...app.querySelectorAll('.mview')];
  // una sola página: Info (presentación), Work y Contact una debajo de otra; la barra lleva a cada una
  const secs = ['info', 'work', 'contact'].map(id => app.querySelector(`[data-sec="${id}"]`));
  const bar = app.querySelector('.mtop'), right = app.querySelector('.mright');
  const desk = () => innerWidth > 900;
  const sc = () => app;
  app.dataset.screen = 'all';   // ordenador: Info, Work y Contact uno debajo de otro, como en móvil
  const mark = t => tabs.forEach(b => { const on = b.dataset.tab === t; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  let lock = 0;
  const show = (t, how = 'smooth') => {
    let el = app.querySelector(`[data-sec="${t}"]`); if (!el) return;
    if (desk() && t === 'contact') el = app.querySelector('[data-sec="work"]');   // en ordenador, Contacto está debajo de la lista de Work
    mark(t); lock = performance.now() + 900;
    if (desk()) {   // ordenador: baja hasta la sección, que queda justo debajo de la barra
      const y = t === 'info' ? 0 : el.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop - (bar.getBoundingClientRect().bottom - app.getBoundingClientRect().top) - 12;
      app.scrollTo({ top: Math.max(0, y), behavior: how }); return;
    }
    const gap = innerWidth > 600 ? 12 : 8, S = sc();
    const y = desk() ? (t === 'info' ? 0 : el.getBoundingClientRect().top - S.getBoundingClientRect().top + S.scrollTop - gap)
                     : (t === 'info' ? 0 : el.getBoundingClientRect().top - app.getBoundingClientRect().top + app.scrollTop - bar.offsetHeight - gap * 2 + 4);
    S.scrollTo({ top: Math.max(0, y), behavior: how });
  };
  app.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', e => { e.preventDefault(); show(b.dataset.tab); }));
  window.__goSec = t => show(t);
  // al hacer scroll, se marca en la barra la sección que tienes delante
  const spy = () => {
    if (performance.now() < lock) return;
    const S = sc(), line = bar.getBoundingClientRect().bottom + 40;
    let cur = 'info';
    secs.forEach(sec => { if (sec && sec.offsetParent && sec.getBoundingClientRect().top <= line) cur = sec.dataset.sec; });
    if (!desk() && S.scrollTop > 10 && S.scrollTop + S.clientHeight >= S.scrollHeight - 4) cur = 'contact';
    if (desk() && cur === 'work' && tabs.find(b => b.dataset.tab === 'contact')?.classList.contains('is-on')) return;
    if (!tabs.find(b => b.dataset.tab === cur)?.classList.contains('is-on')) mark(cur);
  };
  app.addEventListener('scroll', spy, { passive: true }); right.addEventListener('scroll', spy, { passive: true });
  setTimeout(spy, 0); addEventListener('load', () => spy());
    addEventListener('resize', () => spy());
  // datos de cada proyecto: categorías para el filtro y textos en inglés
  const META = {
    'cuidarse-jugando': { f: 'uxr ui proto', en: 'App that helps children aged 6 to 12 with type 1 diabetes manage their treatment without feeling singled out. Master’s thesis, UX Master at UOC.' },
    'bunny-board': { f: 'uxr ui proto', en: 'Redesign of a SaaS platform that connects agencies with the content creators they manage: from 9 sections to 6.' },
    'sione': { f: 'brand', en: 'Logo and identity for a customer-service company that works with Iberdrola, inspired by energy.' },
    'grassroots': { f: 'motion dir', en: 'Spot for the European Handball Federation, selected for its grassroots sport campaign. I was the creative director.' },
  };
  const CAT = { 'cuidarse-jugando': 'UX/UI', 'bunny-board': 'UX/UI', 'sione': 'Branding', 'grassroots': 'Motion Graphics' };   // etiqueta de cada proyecto
  const BADGE_EN = 'Selected by the European Handball Federation';
  const slug = el => (el.getAttribute('href') || '').replace(/\.html$/, '');
  const seen = new Set(), projs = [];
  document.querySelectorAll('.item[data-p]').forEach(el => { if (!seen.has(el.dataset.p)) { seen.add(el.dataset.p); projs.push(el); } });
  app.querySelectorAll('[data-list]').forEach(list => {
    const want = list.dataset.list === 'all' ? null : list.dataset.list.split(' ');
    const before = list.querySelector('.mall');
    projs.filter(el => !want || want.includes(slug(el))).forEach(el => {
      const r = document.createElement('button'); r.type = 'button'; r.className = 'mrow'; r.dataset.p = el.dataset.p;
      r.dataset.f = META[slug(el)]?.f || '';
      r.innerHTML = '<span class="mrow__img"><img alt="" loading="lazy"></span><span><p class="mrow__t"></p><p class="mrow__d"></p></span>';
      r.querySelector('img').src = el.querySelector('img')?.getAttribute('src') || '';
      r.querySelector('.mrow__t').textContent = el.dataset.name;
      const d = r.querySelector('.mrow__d'); d.dataset.es = el.dataset.desc; d.dataset.en = META[slug(el)]?.en || el.dataset.desc; d.textContent = el.dataset.desc; const cat = CAT[slug(el)] || ''; const c = document.createElement('p'); c.className = 'mrow__cat'; c.textContent = cat; c.dataset.es = cat; c.dataset.en = cat; d.after(c);
      if (el.dataset.badge) { const b = document.createElement('span'); b.className = 'mrow__b'; b.dataset.es = el.dataset.badge; b.dataset.en = BADGE_EN; d.after(b); }
      r.addEventListener('click', () => window.__openProject?.(+el.dataset.p, r.querySelector('.mrow__img').getBoundingClientRect()));
      list.insertBefore(r, before);
    });
  });
  // Work: al tocar una etiqueta se filtran los proyectos (otra vez = todos)
  const fbtns = [...app.querySelectorAll('.mchips--f button')];
  const wlist = app.querySelector('[data-list="all"]');
  fbtns.forEach(b => b.addEventListener('click', () => {
    const on = !b.classList.contains('is-on');
    fbtns.forEach(x => { x.classList.remove('is-on'); x.setAttribute('aria-pressed', 'false'); });
    if (on) { b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
    const f = on ? b.dataset.f : null;
    wlist.querySelectorAll('.mrow').forEach(r => { const show = !f || r.dataset.f.split(' ').includes(f); r.hidden = !show; if (show) { r.style.animation = 'none'; r.offsetWidth; r.style.animation = ''; } });
  }));
  fbtns.forEach(b => b.setAttribute('aria-pressed', 'false'));
  // idioma ES / EN
  const setLang = l => {
    document.documentElement.lang = l;
    app.querySelectorAll('[data-es]').forEach(n => { n.textContent = n.dataset[l] || n.dataset.es; });
    app.querySelectorAll('[data-ph-es]').forEach(n => { n.placeholder = l === 'en' ? n.dataset.phEn : n.dataset.phEs; });
    app.querySelectorAll('[data-cv]').forEach(a => a.href = l === 'en' ? 'cv-marta-gonzalez-en.pdf' : 'cv-marta-gonzalez.pdf');
    app.querySelectorAll('.mlang button').forEach(b => b.classList.toggle('is-on', b.dataset.lang === l));
    try { localStorage.setItem('lang', l); } catch (e) {}
  };
  app.querySelectorAll('.mlang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
  let L0 = 'es'; try { L0 = localStorage.getItem('lang') || 'es'; } catch (e) {}
  setLang(L0);
  // cinta de herramientas: se mueve sola; con el dedo se para y se arrastra; al soltar sigue con la inercia y vuelve a su ritmo
  const mq = app.querySelector('.mmarq'), mbox = app.querySelector('.mbox--marq');
  if (mq && mbox) {
    const AUTO = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.035;   // px por ms
    let x = 0, v = -AUTO, drag = null, last = performance.now();
    const half = () => mq.scrollWidth / 2;
    const wrap = () => { const h = half(); if (h) { x %= h; if (x > 0) x -= h; } };
    const frame = now => {
      const dt = Math.min(50, now - last); last = now;
      if (!drag) { v += (-AUTO - v) * Math.min(1, dt / 600); x += v * dt; }   // la inercia se va suavizando hasta la velocidad normal
      wrap(); mq.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    mbox.addEventListener('pointerdown', e => { drag = { id: e.pointerId, x0: e.clientX, xs: x, lx: e.clientX, lt: performance.now(), moved: false }; v = 0; });
    addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x0;
      if (!drag.moved && Math.abs(dx) > 6) { drag.moved = true; try { mbox.setPointerCapture(e.pointerId); } catch (err) {} }
      x = drag.xs + dx;
      const t = performance.now(); if (t > drag.lt) { v = (e.clientX - drag.lx) / (t - drag.lt); drag.lx = e.clientX; drag.lt = t; }
    });
    const end = e => { if (!drag || e.pointerId !== drag.id) return; if (performance.now() - drag.lt > 120) v = 0; v = Math.max(-2, Math.min(2, v)); drag = null; };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
  }
  // reloj de Elche
  const clocks = app.querySelectorAll('.mclock');
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => { const t = fmt.format(new Date()); clocks.forEach(c => c.textContent = t); };
  tick(); setInterval(tick, 1000);
  // copiar el email
  app.querySelectorAll('.mcopy').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {}
    b.classList.add('is-ok'); setTimeout(() => b.classList.remove('is-ok'), 1200);
  }));
})();

// ---------- «Saber más»: vista de proyecto con el estilo de pestañas ----------
(() => {
  const pv = document.getElementById('pv'), app = document.getElementById('mapp'); if (!pv || !app) return;
  const inn = pv.querySelector('.pv__in');
  const seen = new Set(), projs = [];
  document.querySelectorAll('.item[data-p]').forEach(el => { if (!seen.has(el.dataset.p)) { seen.add(el.dataset.p); projs.push(el); } });
  projs.sort((a, b) => a.dataset.p - b.dataset.p);
  const slug = el => (el.getAttribute('href') || '').replace(/\.html$/, '');
  const N2 = projs.length;
  let cur = -1, pushed = false;
  const esc = t => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
  // parte el texto del caso en secciones (las páginas cortas usan etiquetas sueltas en vez de <section>)
  function sectionsOf(html) {
    const box = document.createElement('div'); box.innerHTML = html;
    const meta = box.querySelector('dl.meta'); if (meta) meta.remove();
    let secs = [...box.querySelectorAll('section.sec')].map(s => s.innerHTML).filter(h => h.replace(/<[^>]*>/g, '').trim());   // fuera secciones vacías (p. ej. solo con la ficha)
    if (!secs.length) {
      secs = []; let curS = null;
      [...box.childNodes].forEach(n => {
        if (n.nodeType === 3 && !n.textContent.trim()) return;   // sin secciones vacías por espacios
        if (n.nodeType === 1 && n.classList.contains('sec__label')) { n.removeAttribute('style'); curS = document.createElement('div'); secs.push(curS); }
        if (!curS) { curS = document.createElement('div'); secs.push(curS); }
        curS.appendChild(n.cloneNode(true));
      });
      secs = secs.map(d => d.innerHTML);
    }
    return { meta: meta ? [...meta.querySelectorAll('div')].map(d => [d.querySelector('dt').textContent, d.querySelector('dd').textContent]) : [], secs };
  }
  function build(i) {
    const el = projs[i], sl = slug(el);
    const vis = JSON.parse(document.getElementById('vis-' + sl)?.textContent || '{"sections":[]}');
    const body = document.getElementById('body-' + sl)?.innerHTML || '';
    const { meta, secs } = sectionsOf(body);
    const kw = (el.dataset.tags || '').split('#').map(t => t.trim()).filter(Boolean);
    if (kw.length) meta.push([document.documentElement.lang === 'en' ? 'Keywords' : 'Palabras clave', kw.join(', ')]);   // las etiquetas van en una tarjeta, como Mi papel
    const cover = vis.cover || el.querySelector('img')?.getAttribute('src');
    const tags = (el.dataset.tags || '').split('#').map(t => t.trim()).filter(Boolean).map(t => '<span>' + esc(t) + '</span>').join('');
    const badge = el.dataset.badge ? '<span class="pv__badge">' + esc(el.dataset.badge) + '</span>' : '';
    let h = `<div class="pvb pvb--hero"><div class="pv__row"><span></span><span class="pv__num">${String(i + 1).padStart(2, '0')} / ${String(N2).padStart(2, '0')}</span></div>
      <h1 class="pv__t">${esc(el.dataset.name)}</h1><p class="pv__d">${esc(el.dataset.intro || el.dataset.desc)}</p>${badge ? `<div class="pv__chips">${badge}</div>` : ''}</div>`;
    if (meta.length) h += `<div class="pvb pv__metabox"><dl class="pv__meta">${meta.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></div>`;
    else h += `<div class="pvb pv__metabox"><dl class="pv__meta"><div><dt>Proyecto</dt><dd>${esc(el.dataset.name)}</dd></div></dl></div>`;
    if (vis.coverHtml) h += `<div class="pvb pvb--cover pvb--covervid">${vis.coverHtml}</div>`;   // p. ej. Grassroots: el vídeo hace de portada
    else if (cover) h += `<div class="pvb pvb--cover"><img src="${cover}" alt=""></div>`;
    secs.forEach((sh, k) => {
      const media = (vis.sections && vis.sections[k]) || [];
      const m = media.map(x => x.img ? `<div class="pvs__m"><img src="${x.img}" alt="" loading="lazy"></div>` : `<div class="pvs__m">${x.html || ''}</div>`).join('');
      h += `<section class="pvs${media.length ? '' : ' pvs--solo'}${media.length > 3 ? ' pvs--many' : ''}"><div class="pvb pvs__txt">${sh}</div>${m ? `<div class="pvs__media">${m}</div>` : ''}</section>`;
    });
    const nb = (j, lab) => j < 0 || j >= N2 ? `<button type="button" class="pv__nb" hidden></button>` :
      `<button type="button" class="pv__nb" data-go-p="${j}"><img src="${projs[j].querySelector('img')?.getAttribute('src') || ''}" alt=""><span>${lab}</span><b>${esc(projs[j].dataset.name)}</b></button>`;
    // al final: email y LinkedIn (los mismos de Contact)
    const arL = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M12.5 8h-9M7 4.5 3.5 8 7 11.5"/></svg>', arR = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M9 4.5 12.5 8 9 11.5"/></svg>';
    const socHTML = `<div class="mbox pv__steps">` +
      (i > 0 ? `<button type="button" class="mp pvs-b" data-step="-1" title="${esc(projs[i - 1].dataset.name)}">Anterior</button>` : '<span></span>') +
      (i < N2 - 1 ? `<button type="button" class="mp pvs-b" data-step="1" title="${esc(projs[i + 1].dataset.name)}">Siguiente</button>` : '<span></span>') + `</div>`;
    h += socHTML;
    if (wide()) {
      // ordenador: columna izquierda con la ficha y el texto; a la derecha, todas las imágenes
      const thumb = el.querySelector('img')?.getAttribute('src') || cover;
      const meta2 = meta.length ? `<dl class="pv__meta">${meta.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>` : '';
      const txt = secs.map(sh => `<div class="pvL__sec">${sh}</div>`).join('');
      const imgs = (cover ? `<div class="pvb--cover pvR__i"><img src="${cover}" alt=""></div>` : '') +
        secs.map((sh, k) => ((vis.sections && vis.sections[k]) || []).map(x => x.img ? `<div class="pvs__m pvR__i"><img src="${x.img}" alt="" loading="lazy"></div>` : `<div class="pvs__m pvR__i">${x.html || ''}</div>`).join('')).join('');
      h = `<div class="pvL">
          <div class="pvb pvL__card"><span class="pvL__th"><img src="${thumb}" alt=""></span><span class="pvL__ct"><b>${esc(el.dataset.name)}</b><span>${esc(el.dataset.desc)}</span></span><span class="pv__num">${String(i + 1).padStart(2, '0')} / ${String(N2).padStart(2, '0')}</span></div>
          <div class="pvb pvL__txt pvs__txt"><div class="pv__chips">${tags}</div>${meta2}${txt}</div>
          ${socHTML}
        </div>
        <div class="pvR">${imgs}</div>`;
    }
    inn.innerHTML = h;
    pv.classList.toggle('is-wide', wide());
  }
  const split = () => document.documentElement.classList.contains('work-split');
  const wide = () => innerWidth > 900 && !split();
  let wasWide = wide();
  addEventListener('resize', () => { if (wide() !== wasWide) { wasWide = wide(); if (cur >= 0) build(cur); } });
  let lastSel = 0;
  const markRow = i => app.querySelectorAll('.mview[data-view="work"] .mrow').forEach(r => r.classList.toggle('is-sel', split() && +r.dataset.p === +projs[i].dataset.p));
  function open(i, push = true) {
    if (i < 0 || i >= N2) return;
    build(i); cur = i; lastSel = i; syncF?.(); markRow(i);
    if (split()) { push = false; try { history.replaceState({ pv: i }, '', '#' + slug(projs[i])); } catch (err) {} }
    if (push) { try { history.pushState({ pv: i }, '', '#' + slug(projs[i])); pushed = true; } catch (err) {} }
    pv.hidden = false; pv.scrollTop = 0; pv.classList.remove('is-in'); pv.offsetWidth; pv.classList.add('is-in');
    document.documentElement.classList.add('is-pv');
    setTimeout(() => pv.querySelector('.pv__back')?.focus({ preventScroll: true }), 100);
  }
  // salir: fundido a blanco y vuelta a la pestaña
  const fade = document.createElement('div');
  fade.style.cssText = 'position:fixed;inset:0;background:var(--fadebg);z-index:9999;opacity:0;pointer-events:none;transition:opacity .22s ease';
  document.body.appendChild(fade);
  function hide(tab) {
    if (cur < 0) return;
    fade.style.pointerEvents = 'auto'; fade.style.opacity = '1';
    setTimeout(() => {
      pv.hidden = true; cur = -1; document.documentElement.classList.remove('is-pv');
      if (tab) setTimeout(() => window.__goSec ? window.__goSec(tab) : app.querySelector(`.mtop .mp[data-tab="${tab}"]`)?.click(), 30);
      fade.style.transitionDuration = '.32s'; fade.style.opacity = '0'; fade.style.pointerEvents = 'none';
      setTimeout(() => { fade.style.transitionDuration = '.22s'; }, 340);
    }, 230);
  }
  function close(tab) {
    try {
      if (pushed) { pushed = false; history.replaceState(null, '', location.pathname + location.search); }
      else if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    } catch (err) {}
    hide(tab);
  }
  window.__openProject = p => open(projs.findIndex(el => +el.dataset.p === p));
  // ordenador, pantalla Work: lista a la izquierda y el proyecto elegido a la derecha (sin salir de la pantalla)
  window.__pvSplit = {
    enter() { document.documentElement.classList.add('work-split'); const h = location.hash; open(lastSel, false); if (!h) { try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {} } },
    leave() {
      if (!split()) return;
      document.documentElement.classList.remove('work-split');
      pv.hidden = true; cur = -1; document.documentElement.classList.remove('is-pv'); markRow(-1);
      try { history.replaceState(null, '', location.pathname + location.search); } catch (err) {}
    }
  };
  const fnav = pv.querySelector('.pv__fnav'), [fPrev, fNext] = fnav.querySelectorAll('.pv__fb:not(.pv__fb--back)'), fBack = fnav.querySelector('.pv__fb--back');
  // «Volver» se queda arriba en su sitio; cuando sale de la pantalla, aparece abajo con los otros botones
  const fbIO = new IntersectionObserver(es => es.forEach(en => { fBack.hidden = en.isIntersecting; }), { root: pv });
  const watchBack = () => { fbIO.disconnect(); fBack.hidden = true; const hb = inn.querySelector('.pvb--hero .pv__back'); if (hb) fbIO.observe(hb); };
  const syncF = () => { watchBack(); fPrev.hidden = cur <= 0; fNext.hidden = cur >= N2 - 1; if (cur > 0) fPrev.title = projs[cur - 1].dataset.name; if (cur < N2 - 1) fNext.title = projs[cur + 1].dataset.name; };
  const goStep = j => { if (j < 0 || j >= N2) return; build(j); cur = j; lastSel = j; syncF(); markRow(j); try { history.replaceState({ pv: j }, '', '#' + slug(projs[j])); } catch (err) {} pv.scrollTo({ top: 0 }); pv.classList.remove('is-in'); pv.offsetWidth; pv.classList.add('is-in'); };
  fnav.addEventListener('click', e => { const b = e.target.closest('[data-step]'); if (b) goStep(cur + +b.dataset.step); });
  let fT = 0;
  pv.addEventListener('scroll', () => { fnav.classList.add('is-away'); clearTimeout(fT); fT = setTimeout(() => fnav.classList.remove('is-away'), 450); }, { passive: true, capture: true });   // también al bajar dentro de las columnas
  pv.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-close]')) { e.preventDefault(); close(); return; }
    const stp = t.closest('.pv__steps [data-step]'); if (stp) { goStep(cur + +stp.dataset.step); return; }
    const cp = t.closest('.mcopy'); if (cp) { navigator.clipboard?.writeText(cp.dataset.copy).catch(() => {}); cp.classList.add('is-ok'); setTimeout(() => cp.classList.remove('is-ok'), 1200); return; }
    const go = t.closest('[data-go]'); if (go) { e.preventDefault(); close(go.dataset.go); return; }
    const gp = t.closest('[data-go-p]'); if (gp) { goStep(+gp.dataset.goP); return; }
    const img = t.closest('.pvs__m img, .pvb--cover img');
    if (img) { const z = document.createElement('div'); z.className = 'pvz'; z.innerHTML = '<img alt="">'; z.firstChild.src = img.src; z.addEventListener('click', () => z.remove()); document.body.appendChild(z); }
  });
  addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const z = document.querySelector('.pvz'); if (z) { z.remove(); return; }
    if (cur >= 0 && !split()) close();
  });
  addEventListener('popstate', () => {
    const i = projs.findIndex(el => '#' + slug(el) === location.hash);
    if (i >= 0) { if (i !== cur) open(i, false); } else if (cur >= 0) { pushed = false; hide(); }
  });
  const i0 = projs.findIndex(el => '#' + slug(el) === location.hash);
  // ordenador: el proyecto vive dentro de la sección Work (lista a la izquierda, tarjeta grande a la derecha)
  const workSec = app.querySelector('.mview[data-view="work"]'), pvHome = pv.parentNode, pvNext = pv.nextSibling;
  const cBox = app.querySelector('.mcontact'), cHome = cBox.parentNode, cNext = cBox.nextSibling;
  let isDesk = null;
  const place = () => {
    const d = innerWidth > 900; if (d === isDesk) return; isDesk = d;
    if (d) { workSec.appendChild(pv); workSec.insertBefore(cBox, pv); window.__pvSplit.enter(); }
    else { window.__pvSplit.leave(); pvHome.insertBefore(pv, pvNext); cHome.insertBefore(cBox, cNext); }
  };
  if (i0 >= 0) lastSel = i0;
  place(); addEventListener('resize', place);
  if (i0 >= 0) { if (innerWidth > 900) { const go = () => window.__goSec?.('work'); setTimeout(go, 60); addEventListener('load', () => setTimeout(go, 60)); } else open(i0, false); }
})();

// ---------- Pizarra de Contact ----------
(() => {
  document.querySelectorAll('.mboard').forEach(box => {
    const cv = box.querySelector('canvas'), ctx = cv.getContext('2d');
    const COLOR = '#E73B7B', HOLD = 1000, FADE = 800;          // se ve 1 s y tarda 0,8 s en apagarse
    let strokes = [], cur = null, lastT = 0, raf = 0, W = 0, H = 0, down = false;
    const size = () => { const r = box.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    new ResizeObserver(size).observe(box); size();
    const draw = now => {
      ctx.clearRect(0, 0, W, H); ctx.lineCap = ctx.lineJoin = 'round';
      for (const pass of [0, 1]) {
        if (pass === 0) { ctx.shadowColor = COLOR; ctx.shadowBlur = 14; ctx.strokeStyle = COLOR; ctx.lineWidth = 4; }
        else { ctx.shadowBlur = 0; ctx.strokeStyle = box.classList.contains('mboard--w') ? '#E73B7B' : '#FFD3E3'; ctx.lineWidth = box.classList.contains('mboard--w') ? 2.4 : 1.6; }
        for (const st of strokes) for (let i = 1; i < st.length; i++) {
          const a = st[i - 2] || st[i - 1], p = st[i - 1], c = st[i];
          const al = Math.max(0, Math.min(1, 1 - (now - p.t - HOLD) / FADE)); if (al <= 0) continue;
          ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo((a.x + p.x) / 2, (a.y + p.y) / 2); ctx.quadraticCurveTo(p.x, p.y, (p.x + c.x) / 2, (p.y + c.y) / 2); ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
    };
    const tick = () => {
      const now = performance.now();
      strokes = strokes.filter(st => st === cur || now - st[st.length - 1].t < HOLD + FADE);
      draw(now); raf = strokes.length ? requestAnimationFrame(tick) : 0;
    };
    const add = e => {
      const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, t = performance.now();
      if (!cur || t - lastT > 400) { cur = [{ x, y, t }]; strokes.push(cur); }
      else { const p = cur[cur.length - 1]; if (Math.hypot(x - p.x, y - p.y) < 2) return; cur.push({ x, y, t }); }
      lastT = t; box.classList.add('is-used'); if (!raf) raf = requestAnimationFrame(tick);
    };
    const onUI = e => e.target.closest && e.target.closest('a, button, .mcopy');
    box.addEventListener('pointerdown', e => { if (onUI(e)) return; down = true; cur = null; try { box.setPointerCapture(e.pointerId); } catch (er) {} add(e); });
    box.addEventListener('pointermove', e => { if ((e.pointerType === 'mouse' && !onUI(e)) || down) add(e); });   // con ratón basta moverlo; con el dedo, arrastrar
    const up = () => { down = false; cur = null; };
    box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
    box.addEventListener('pointerleave', () => { if (!down) cur = null; });
  });
})();

// ---------- Herramientas: con el ratón también se pueden arrastrar en horizontal ----------
(() => {
  document.querySelectorAll('.mtools').forEach(el => {
    let d = null;
    el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; d = { x: e.clientX, s: el.scrollLeft, moved: false }; });
    addEventListener('pointermove', e => { if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) { d.moved = true; el.classList.add('is-drag'); } el.scrollLeft = d.s - dx; });
    addEventListener('pointerup', () => { if (d) { d = null; el.classList.remove('is-drag'); } });
  });
})();

// ---------- Modo claro / oscuro ----------
(() => {
  const root = document.documentElement;
  const label = () => { const en = root.lang === 'en', dark = root.classList.contains('theme-dark');
    document.querySelectorAll('.mtheme__t').forEach(t => t.textContent = dark ? (en ? 'Light' : 'Claro') : (en ? 'Dark' : 'Oscuro')); };
  const set = (dark, anim) => {
    if (anim) { root.classList.add('theme-anim'); setTimeout(() => root.classList.remove('theme-anim'), 450); }
    root.classList.toggle('theme-dark', dark); label();
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  };
  let saved = null; try { saved = localStorage.getItem('theme'); } catch (e) {}
  set(saved === 'dark', false);
  document.querySelectorAll('.mtheme').forEach(b => b.addEventListener('click', () => set(!root.classList.contains('theme-dark'), true)));
  document.querySelectorAll('.mlang button').forEach(b => b.addEventListener('click', () => setTimeout(label)));
})();
