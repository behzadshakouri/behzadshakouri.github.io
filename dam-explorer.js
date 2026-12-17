import { DAM, simulateDam } from './dam-model.mjs';

const panel = document.querySelector('#dam-explorer');
if (panel) {
  const view = panel.querySelector('#dam-view');
  const signal = panel.querySelector('#dam-signal');
  const ctx = view.getContext('2d');
  const chart = signal.getContext('2d');
  if (ctx && chart) initialize();

  function initialize() {
    const depth = panel.querySelector('#dam-water');
    const pga = panel.querySelector('#dam-pga');
    const frequency = panel.querySelector('#dam-frequency');
    const run = panel.querySelector('#dam-run');
    const pause = panel.querySelector('#dam-pause');
    const reset = panel.querySelector('#dam-reset');
    const status = panel.querySelector('#dam-status');
    const clock = panel.querySelector('#dam-time');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let model, elapsed = 0, startTime = 0, baseTime = 0, frame = null, running = false, showAll = false;
    let viewWidth = 600, viewHeight = 320, chartWidth = 600, chartHeight = 210;
    const magnification = 24;
    panel.querySelector('.dam-controls').hidden = false;
    panel.querySelector('#dam-fallback').hidden = true;

    function arrow(c, x1, y1, x2, y2, color, size = 4) {
      c.strokeStyle = color; c.fillStyle = color; c.lineWidth = 1.4;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      c.beginPath(); c.moveTo(x2, y2);
      c.lineTo(x2 - size * Math.cos(angle - 0.5), y2 - size * Math.sin(angle - 0.5));
      c.lineTo(x2 - size * Math.cos(angle + 0.5), y2 - size * Math.sin(angle + 0.5));
      c.closePath(); c.fill();
    }

    function drawSection(sample) {
      const w = viewWidth, h = viewHeight, base = h * 0.79, top = h * 0.24, height = base - top;
      const left = w * 0.15, crestLeft = w * 0.53, crestRight = w * 0.58, right = w * 0.93;
      const shift = sample.displacement / DAM.height * height * magnification;
      const deform = f => shift * f * f;
      const upstream = f => left + (crestLeft - left) * f + deform(f);
      const downstream = f => right + (crestRight - right) * f + deform(f);
      const y = f => base - height * f;
      ctx.clearRect(0, 0, w, h);
      const sky = ctx.createLinearGradient(0, 0, w, h);
      sky.addColorStop(0, '#142d41'); sky.addColorStop(1, '#23485a');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b0ccd00c'; ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 27) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, base); ctx.stroke(); }
      for (let v = 25; v < base; v += 27) { ctx.beginPath(); ctx.moveTo(0, v); ctx.lineTo(w, v); ctx.stroke(); }

      const f = model.depth / DAM.height, waterY = y(f);
      if (model.depth > 0) {
        const water = ctx.createLinearGradient(0, waterY, 0, base);
        water.addColorStop(0, '#5cafbf9c'); water.addColorStop(1, '#2f7f99bd');
        ctx.fillStyle = water;
        ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(upstream(f), waterY);
        for (let i = 20; i >= 0; i--) { const z = f * i / 20; ctx.lineTo(upstream(z), y(z)); }
        ctx.lineTo(0, base); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#9bdee2'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, waterY); ctx.lineTo(upstream(f), waterY); ctx.stroke();
        ctx.fillStyle = '#b9e7e8'; ctx.font = `${w < 400 ? 9 : 11}px sans-serif`;
        ctx.fillText(`Reservoir: ${model.depth.toFixed(0)} m`, 13, waterY - 10);
      }

      ctx.save(); ctx.setLineDash([4, 5]); ctx.strokeStyle = '#d8e3df70'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(left, base); ctx.lineTo(crestLeft, top);
      ctx.lineTo(crestRight, top); ctx.lineTo(right, base); ctx.stroke(); ctx.restore();
      const damPath = () => {
        ctx.beginPath(); ctx.moveTo(left, base);
        for (let i = 0; i <= 24; i++) ctx.lineTo(upstream(i / 24), y(i / 24));
        ctx.lineTo(downstream(1), top);
        for (let i = 24; i >= 0; i--) ctx.lineTo(downstream(i / 24), y(i / 24));
        ctx.closePath();
      };
      const earth = ctx.createLinearGradient(0, top, 0, base);
      earth.addColorStop(0, '#dbc79d'); earth.addColorStop(1, '#ae956d');
      damPath(); ctx.fillStyle = earth; ctx.fill();
      ctx.save(); damPath(); ctx.clip();
      ctx.strokeStyle = '#75695755'; ctx.lineWidth = 0.7;
      for (let i = 1; i < 12; i++) {
        const z = i / 12; ctx.beginPath(); ctx.moveTo(upstream(z), y(z)); ctx.lineTo(downstream(z), y(z)); ctx.stroke();
      }
      for (let j = 0; j <= 24; j++) {
        const x = left + (right - left) * j / 24;
        ctx.beginPath();
        for (let i = 0; i <= 16; i++) { const z = i / 16; if (!i) ctx.moveTo(x + deform(z), y(z)); else ctx.lineTo(x + deform(z), y(z)); }
        ctx.stroke();
      }
      ctx.fillStyle = '#b77b58';
      ctx.beginPath(); ctx.moveTo(w * 0.45, base);
      for (let i = 1; i <= 24; i++) {
        const z = i / 24;
        ctx.lineTo(w * 0.45 + (crestLeft + 2 - w * 0.45) * z + deform(z), y(z));
      }
      for (let i = 24; i >= 0; i--) {
        const z = i / 24;
        ctx.lineTo(w * 0.60 + (crestRight - 2 - w * 0.60) * z + deform(z), y(z));
      }
      ctx.closePath(); ctx.fill();
      ctx.restore();
      damPath(); ctx.strokeStyle = '#e8d7b2'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#758276'; ctx.fillRect(0, base, w, 16);
      ctx.fillStyle = '#5f716a'; ctx.fillRect(0, base + 16, w, 8);

      if (model.depth > 0) {
        for (let i = 1; i <= 5; i++) {
          const z = f * (1 - i / 6), x = upstream(z), yy = y(z);
          // Inward screen-space normal to the displayed, deformed upstream face.
          const tangentX = crestLeft - left + 2 * shift * z;
          const norm = Math.hypot(height, tangentX);
          const nx = height / norm, ny = tangentX / norm;
          const length = (model.depth / 55) * (i / 6) * Math.min(60, w * 0.18);
          arrow(ctx, x - nx * length, yy - ny * length, x, yy,
            '#b7f0f0', Math.min(4, length * 0.4));
        }
      }
      const crestX = (crestLeft + crestRight) / 2 + shift;
      ctx.beginPath(); ctx.arc(crestX, top, 3.5, 0, 2 * Math.PI); ctx.fillStyle = '#fff1d0'; ctx.fill();
      ctx.fillStyle = '#e6d9be'; ctx.font = '9px sans-serif'; ctx.fillText('60 m', crestX + 8, top - 9);
      ctx.fillStyle = '#d4e1e4'; ctx.font = `${w < 400 ? 8 : 10}px monospace`;
      ctx.fillText('SCHEMATIC · NOT TO SCALE', 13, 22);
      ctx.textAlign = 'right'; ctx.fillStyle = '#d4b99a'; ctx.fillText('Motion ×24', w - 13, 22); ctx.textAlign = 'left';
      const groundY = base + 41, groundX = w * 0.5;
      if (Math.abs(sample.acceleration) > 0.04) {
        const distance = sample.acceleration / DAM.gravity * w * 0.21;
        arrow(ctx, groundX, groundY, groundX + distance, groundY, '#80d2db', 5);
      } else { ctx.fillStyle = '#80d2db'; ctx.fillRect(groundX - 2, groundY - 1, 4, 2); }
      ctx.fillStyle = '#bdcdd5'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Ground acceleration', groundX, h - 9); ctx.textAlign = 'left';
    }

    function drawSignal() {
      const w = chartWidth, h = chartHeight, x0 = 42, x1 = w - 15;
      chart.clearRect(0, 0, w, h); chart.fillStyle = '#172f43'; chart.fillRect(0, 0, w, h);
      const bands = [
        { center: h * 0.27, amplitude: h * 0.14, range: 0.6, field: 'acceleration', scale: 1 / DAM.gravity, color: '#80d2db', title: 'GROUND (g)', ticks: ['+0.6', '−0.6'] },
        { center: h * 0.70, amplitude: h * 0.16, range: 0.8, field: 'displacement', scale: 1, color: '#edba85', title: 'MODEL MOTION (mm)', ticks: ['+800', '−800'] },
      ];
      for (const band of bands) {
        chart.font = `${w < 400 ? 7 : 8}px monospace`; chart.fillStyle = '#bbd0da';
        chart.fillText(band.title, 12, band.center - band.amplitude - 8);
        chart.strokeStyle = '#446071'; chart.lineWidth = 0.6;
        for (const k of [-1, 0, 1]) {
          const yy = band.center + k * band.amplitude;
          chart.beginPath(); chart.moveTo(x0, yy); chart.lineTo(x1, yy); chart.stroke();
        }
        chart.font = '7px monospace'; chart.fillStyle = '#98b1bf';
        chart.fillText(band.ticks[0], 8, band.center - band.amplitude + 3);
        chart.fillText(band.ticks[1], 8, band.center + band.amplitude + 3);
        const path = (limit, color) => {
          chart.beginPath(); chart.strokeStyle = color; chart.lineWidth = 1.3;
          const stride = Math.max(1, Math.floor(model.samples.length / (w * 1.5)));
          let first = true;
          for (let i = 0; i < model.samples.length; i += stride) {
            const s = model.samples[i]; if (s.t > limit) break;
            const xx = x0 + s.t / DAM.duration * (x1 - x0);
            const yy = band.center - s[band.field] * band.scale / band.range * band.amplitude;
            if (first) { chart.moveTo(xx, yy); first = false; } else chart.lineTo(xx, yy);
          }
          chart.stroke();
        };
        path(DAM.duration, `${band.color}45`); path(showAll ? DAM.duration : elapsed, band.color);
      }
      const cursor = x0 + elapsed / DAM.duration * (x1 - x0);
      chart.strokeStyle = '#e7e4d770'; chart.lineWidth = 1;
      chart.beginPath(); chart.moveTo(cursor, 23); chart.lineTo(cursor, h - 23); chart.stroke();
      chart.font = '8px monospace'; chart.fillStyle = '#a7bfcd';
      for (const t of [0, 4, 8, 12]) chart.fillText(`${t}s`, x0 + t / DAM.duration * (x1 - x0) - 5, h - 8);
    }

    function render() {
      if (!model) return;
      const index = Math.min(model.samples.length - 1, Math.round(elapsed / model.dt));
      drawSection(model.samples[index]); drawSignal(); clock.textContent = `${elapsed.toFixed(1)} s`;
    }
    function stop() { running = false; if (frame !== null) cancelAnimationFrame(frame); frame = null; }
    function tick() {
      if (!running) return;
      // Use the same monotonic clock as resume(), including in embedded browsers.
      elapsed = Math.min(DAM.duration, baseTime + (performance.now() - startTime) / 1000);
      render();
      if (elapsed >= DAM.duration) {
        stop(); pause.disabled = true; status.textContent = 'Finished · change the inputs or run again.';
      } else frame = requestAnimationFrame(tick);
    }
    function resume() {
      running = true; baseTime = elapsed; startTime = performance.now();
      pause.textContent = 'Pause'; pause.disabled = false; status.textContent = 'Running · synthetic shaking, then free vibration.';
      frame = requestAnimationFrame(tick);
    }
    function pausePlayback() {
      stop(); pause.textContent = 'Resume'; status.textContent = 'Paused · resume or change the inputs.';
    }
    function update() {
      stop(); elapsed = 0; showAll = false; pause.disabled = true; pause.textContent = 'Pause';
      model = simulateDam({ depth: Number(depth.value), pgaG: Number(pga.value), frequency: Number(frequency.value) });
      const displays = [[depth, `${model.depth.toFixed(0)} m`], [pga, `${model.pgaG.toFixed(2)} g`], [frequency, `${model.frequency.toFixed(2)} Hz`]];
      for (const [input, label] of displays) {
        panel.querySelector(`#${input.id}-value`).value = label;
        input.setAttribute('aria-valuetext', label);
      }
      panel.querySelector('#dam-pressure').textContent = (model.basePressure / 1000).toFixed(0);
      panel.querySelector('#dam-force').textContent = (model.horizontalForce / 1e6).toFixed(2);
      panel.querySelector('#dam-response').textContent = (model.peak * 1000).toFixed(0);
      run.textContent = reducedMotion.matches ? 'Calculate response' : 'Run earthquake';
      status.textContent = reducedMotion.matches ? 'Ready · calculate a static peak-response snapshot.' : 'Ready · run the 12-second illustration.';
      render();
    }
    function start() {
      stop(); elapsed = 0; showAll = false;
      if (reducedMotion.matches) {
        elapsed = model.samples[model.peakIndex].t; showAll = true; pause.disabled = true;
        status.textContent = 'Peak snapshot · animation reduced.'; render();
      } else resume();
    }
    function resize() {
      for (const [canvas, context, which] of [[view, ctx, 'view'], [signal, chart, 'signal']]) {
        const rect = canvas.getBoundingClientRect(), ratio = Math.min(devicePixelRatio || 1, 2);
        canvas.width = Math.round(rect.width * ratio); canvas.height = Math.round(rect.height * ratio);
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        if (which === 'view') { viewWidth = rect.width; viewHeight = rect.height; }
        else { chartWidth = rect.width; chartHeight = rect.height; }
      }
      render();
    }
    for (const input of [depth, pga, frequency]) input.addEventListener('input', update);
    run.addEventListener('click', start);
    pause.addEventListener('click', () => running ? pausePlayback() : resume());
    reset.addEventListener('click', () => { depth.value = '38'; pga.value = '0.20'; frequency.value = '1.25'; update(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden && running) pausePlayback(); });
    new IntersectionObserver(entries => { if (!entries[0].isIntersecting && running) pausePlayback(); }).observe(panel);
    reducedMotion.addEventListener('change', update);
    new ResizeObserver(resize).observe(view);
    update(); resize();
  }
}
