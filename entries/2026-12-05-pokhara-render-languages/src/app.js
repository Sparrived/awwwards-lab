/* Wiring: one canvas, one scene, four grammars. */
(function () {
  'use strict';

  const canvas = document.getElementById('scene');
  const ctx = canvas.getContext('2d');
  const pills = Array.from(document.querySelectorAll('.pill'));
  const modes = pills.map((p) => p.dataset.mode);
  const body = document.body;
  let raf = 0;

  function fit() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const wide = w / h >= 1.25;
    /* Wide screens: fill, cropping a sliver at most. Portrait: the map
       becomes a postcard band, centred in the upper part of the page. */
    const s = wide ? Math.max(w / SCENE.W, h / SCENE.H) : (w / SCENE.W) * 1.12;
    const ox = (w - SCENE.W * s) / 2;
    const oy = wide ? (h - SCENE.H * s) / 2 : Math.max(78, h * 0.38 - (SCENE.H * s) / 2);
    return { w, h, s, ox, oy, wide };
  }

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    canvas.style.width = window.innerWidth + 'px';
    canvas.style.height = window.innerHeight + 'px';
    draw();
  }

  function draw() {
    const { w, h, s, ox, oy } = fit();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const mode = body.dataset.mode || 'brush';
    const grammar = window.GRAMMARS[mode] || window.GRAMMARS.brush;

    SCENE.fit = { s, ox, oy };
    if (mode === 'crt') {
      grammar.draw(ctx, w, h);
      return;
    }

    SCENE.renderScale = s;
    ctx.save();
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
    grammar.draw(ctx, w, h);
    ctx.restore();
  }

  function setMode(next) {
    if (!modes.includes(next) || next === body.dataset.mode) return;
    body.dataset.mode = next;
    pills.forEach((p) => p.setAttribute('aria-pressed', String(p.dataset.mode === next)));
    draw();
  }

  pills.forEach((p) => {
    p.addEventListener('click', () => setMode(p.dataset.mode));
  });

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const i = Number(e.key) - 1;
    if (i >= 0 && i < modes.length) setMode(modes[i]);
  });

  let pending = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(resize);
  });

  window.ATLAS = { setMode, draw, get mode() { return body.dataset.mode; } };

  resize();
}());
