(() => {
  'use strict';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#navigation');
  function closeMenu() { nav.classList.remove('is-open'); menu.setAttribute('aria-expanded', 'false'); }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', event => { if (!event.target.closest('.header')) closeMenu(); });
  document.querySelector('#year').textContent = new Date().getFullYear();

  const researchToolbar = document.querySelector('.research-toolbar');
  const filters = document.querySelectorAll('[data-filter]');
  const publications = [...document.querySelectorAll('.publication[data-area]')];
  const publicationCount = document.querySelector('#publication-count');
  if (researchToolbar && publications.length) {
    researchToolbar.hidden = false;
    filters.forEach(button => button.addEventListener('click', () => {
      const area = button.dataset.filter;
      filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
      let count = 0;
      publications.forEach(publication => {
        const show = area === 'all' || publication.dataset.area === area;
        publication.hidden = !show;
        if (show) count++;
      });
      publicationCount.textContent = `${count} journal ${count === 1 ? 'article' : 'articles'}`;
    }));
  }

  const canvas = document.querySelector('#terrain');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const slider = document.querySelector('#rainfall');
  const value = document.querySelector('#rainfall-value');
  if (!ctx) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let rainfall = Number(slider.value), width = 500, height = 294, phase = 0;
  let frame = null, visible = true, lastTime = 0;
  const N = 31;
  const terrainHeight = (x, y) => {
    const bend = .11 * Math.sin(y * 7) + .035 * Math.cos(y * 14);
    const valley = Math.abs(x - .5 - bend);
    return 5 + 50 * Math.pow(Math.min(1, valley * 2), .8) + 16 * Math.sin(x * 7 + y * 5) * Math.sin(y * 3.2) + 9 * Math.cos(y * 9 - x * 2);
  };
  function project(x, y, z) {
    const scale = Math.min(width / 500, height / 294);
    return [width / 2 + (x - y) * 205 * scale, height * .48 + (x + y - 1) * 92 * scale - z * .85 * scale];
  }
  function line(points, color, weight = .6) {
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p));
    ctx.strokeStyle = color; ctx.lineWidth = weight; ctx.stroke();
  }
  function draw() {
    ctx.clearRect(0, 0, width, height);
    const glow = ctx.createRadialGradient(width * .5, height * .5, 5, width * .5, height * .5, width * .5);
    glow.addColorStop(0, '#244849'); glow.addColorStop(1, '#142c32');
    ctx.fillStyle = glow; ctx.fillRect(0, 0, width, height);
    // Ground plane and projected grid: decorative, not a calibrated model.
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      line([project(t, 0, -17), project(t, 1, -17)], '#2d4848', .45);
      line([project(0, t, -17), project(1, t, -17)], '#2d4848', .45);
    }
    for (let j = 0; j < N - 1; j++) {
      for (let i = 0; i < N - 1; i++) {
        const x = i / (N - 1), y = j / (N - 1), d = 1 / (N - 1);
        const h = terrainHeight(x, y);
        const points = [project(x, y, h), project(x + d, y, terrainHeight(x + d, y)), project(x + d, y + d, terrainHeight(x + d, y + d)), project(x, y + d, terrainHeight(x, y + d))];
        ctx.beginPath(); points.forEach((p, k) => k ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
        ctx.fillStyle = `rgba(${44 + h * .32},${78 + h * .41},${72 + h * .24},.94)`; ctx.fill();
        ctx.strokeStyle = `rgba(152,190,159,${.13 + h / 430})`; ctx.lineWidth = .55; ctx.stroke();
      }
    }
    const river = [];
    for (let i = 0; i <= 100; i++) {
      const y = i / 100, x = .5 + .11 * Math.sin(y * 7) + .035 * Math.cos(y * 14);
      river.push(project(x, y, terrainHeight(x, y) + 1.5));
    }
    const flowWidth = (1.3 + rainfall / 25) * width / 500;
    line(river, `rgba(104,194,203,${.25 + rainfall / 170})`, flowWidth * 3);
    line(river, rainfall > 0 ? '#99d0cf' : '#447a7d', flowWidth);
    if (rainfall > 0) {
      const count = 6 + Math.round(rainfall / 6);
      for (let i = 0; i < count; i++) {
        const t = (i / count + phase) % 1;
        const p = river[Math.floor(t * 100)];
        ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(.75, width / 430), 0, Math.PI * 2); ctx.fillStyle = '#e1f2e2'; ctx.fill();
      }
      // Sparse rainfall marks give immediate feedback as intensity changes.
      const drops = Math.round(rainfall * .38);
      for (let i = 0; i < drops; i++) {
        const x = ((i * .6180339) % 1) * width * .72 + width * .14;
        const y = ((i * .414213 + phase * 2) % 1) * height * .48 + height * .1;
        line([[x, y], [x - 1.5, y + 4]], `rgba(154,208,212,${rainfall / 270})`, .65);
      }
    }
    [[.5, .22], [.55, .63], [.36, .91]].forEach(([x, y], i) => {
      const p = project(x, y, terrainHeight(x, y) + 5);
      ctx.beginPath(); ctx.arc(p[0], p[1], 4, 0, Math.PI * 2); ctx.fillStyle = '#dcb47b'; ctx.fill();
      ctx.beginPath(); ctx.arc(p[0], p[1], 8, 0, Math.PI * 2); ctx.strokeStyle = '#dcb47b66'; ctx.lineWidth = .8; ctx.stroke();
      line([[p[0], p[1] - 8], [p[0], p[1] - 22]], '#c0b69288', .6);
      ctx.font = '7px monospace'; ctx.fillStyle = '#b7c5b5'; ctx.fillText(`S0${i + 1}`, p[0] + 5, p[1] - 23);
    });
  }
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = rect.width; height = rect.height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0); draw();
  }
  function tick(time) {
    frame = null;
    if (!visible || document.hidden || reducedMotion.matches) return;
    if (time - lastTime > 40) {
      phase = (phase + Math.min(time - lastTime, 80) * (.00003 + rainfall * .000001)) % 1;
      lastTime = time; draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function updateAnimation() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    if (visible && !document.hidden && !reducedMotion.matches) { lastTime = performance.now(); frame = requestAnimationFrame(tick); }
    else draw();
  }
  slider.addEventListener('input', () => { rainfall = Number(slider.value); value.value = `${rainfall} mm/h`; draw(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries => { visible = entries[0].isIntersecting; updateAnimation(); }).observe(canvas);
  document.addEventListener('visibilitychange', updateAnimation);
  reducedMotion.addEventListener('change', updateAnimation);
  resize();
})();
