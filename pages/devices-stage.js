/* Interactive multi-device preview inside the "Multiplataforma" band (demo only) */
(function () {
  const svg = document.getElementById('stageChart');
  if (!svg) return;

  const candleGroup = document.getElementById('stageCandles');
  const emaLine = document.getElementById('stageEma');
  const crosshair = document.getElementById('stageCrosshair');
  const marker = document.getElementById('stageMarker');
  const tooltip = document.getElementById('stageTooltip');
  const quoteEl = document.getElementById('stageQuote');
  const priceEl = document.getElementById('stagePrice');
  const changeEl = document.getElementById('stageChange');
  const resultEl = document.getElementById('stageResult');
  const tfButtons = Array.from(document.querySelectorAll('.device-tfs button[data-tf]'));
  const dirButtons = Array.from(document.querySelectorAll('.device-actions button[data-dir]'));

  const basePrice = 62150;
  const step = 20;
  const startX = 14;
  const count = 22;
  const topY = 18;
  const bottomY = 132;

  // Deterministic close series per timeframe so the chart stays stable on reload
  const series = {
    '30s': [0, 14, -8, 22, 12, -18, -6, 16, 28, 10, -12, 24, 36, 20, -8, 14, 30, 18, 4, 26, 16, 38],
    '1m':  [0, 18, 8, -14, 12, 30, 22, -6, 16, 34, 26, 8, -10, 20, 42, 30, 12, 28, 46, 34, 22, 50],
    '5m':  [0, -12, 10, 26, 14, -8, 6, 32, 24, -14, 18, 40, 28, 10, -6, 22, 48, 36, 14, 30, 44, 62],
    '1H':  [0, 24, 40, 28, -10, 16, 46, 60, 38, 12, 34, 58, 44, 20, 48, 72, 56, 30, 66, 84, 70, 96]
  };

  const fmt = n => n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const ns = 'http://www.w3.org/2000/svg';

  let tf = '1m';
  let candles = [];
  let scale = null;

  function buildCandles(values) {
    return values.map((delta, i) => {
      const open = basePrice + (i === 0 ? delta - 10 : values[i - 1]);
      const close = basePrice + delta;
      const span = Math.max(6, Math.abs(close - open) * 0.55);
      const wickUp = ((i * 17 + 11) % 15) + 4;
      const wickDown = ((i * 13 + 7) % 15) + 4;
      return {
        x: startX + i * step,
        open,
        close,
        high: Math.max(open, close) + span + wickUp,
        low: Math.min(open, close) - span - wickDown
      };
    });
  }

  function render() {
    const values = series[tf] || series['1m'];
    candles = buildCandles(values);
    const lows = candles.map(c => c.low);
    const highs = candles.map(c => c.high);
    const min = Math.min.apply(null, lows);
    const max = Math.max.apply(null, highs);
    const range = max - min || 1;
    scale = v => bottomY - ((v - min) / range) * (bottomY - topY);

    candleGroup.textContent = '';
    candles.forEach(c => {
      const up = c.close >= c.open;
      const cls = up ? 'c-up' : 'c-down';
      const yHigh = scale(c.high);
      const yLow = scale(c.low);
      const yOpen = scale(c.open);
      const yClose = scale(c.close);
      const bodyTop = Math.min(yOpen, yClose);
      const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));

      const wick = document.createElementNS(ns, 'line');
      wick.setAttribute('x1', c.x);
      wick.setAttribute('x2', c.x);
      wick.setAttribute('y1', yHigh.toFixed(1));
      wick.setAttribute('y2', yLow.toFixed(1));
      wick.setAttribute('class', cls);

      const body = document.createElementNS(ns, 'rect');
      body.setAttribute('x', c.x - 4);
      body.setAttribute('y', bodyTop.toFixed(1));
      body.setAttribute('width', '8');
      body.setAttribute('height', bodyHeight.toFixed(1));
      body.setAttribute('class', cls);

      candleGroup.appendChild(wick);
      candleGroup.appendChild(body);
    });

    // EMA 12 over closes
    const k = 2 / 13;
    let ema = candles[0].close;
    const points = candles.map((c, i) => {
      ema = i === 0 ? c.close : c.close * k + ema * (1 - k);
      return c.x + ',' + scale(ema).toFixed(1);
    });
    emaLine.setAttribute('points', points.join(' '));

    const last = candles[candles.length - 1];
    const prev = candles[candles.length - 2];
    const change = ((last.close - prev.open) / prev.open) * 100;
    const priceStr = fmt(last.close);
    quoteEl.textContent = priceStr;
    priceEl.textContent = priceStr;
    changeEl.textContent = (change >= 0 ? '+' : '') + change.toFixed(2).replace('.', ',') + '%';
    changeEl.style.color = change >= 0 ? '#43c98a' : '#f08a8a';
    tooltip.textContent = 'Temporalidad ' + tf + ' · pase el cursor sobre el gráfico';
    hideCrosshair();
  }

  function hideCrosshair() {
    crosshair.setAttribute('visibility', 'hidden');
    marker.setAttribute('visibility', 'hidden');
  }

  tfButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tf = btn.getAttribute('data-tf');
      tfButtons.forEach(b => {
        const active = b === btn;
        b.classList.toggle('on', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      dirButtons.forEach(b => b.classList.remove('selected'));
      resultEl.className = 'device-result';
      resultEl.textContent = 'Temporalidad ' + tf + ' seleccionada · demostración, sin dinero real';
      render();
    });
  });

  svg.addEventListener('mousemove', event => {
    if (!candles.length) return;
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 460;
    let index = Math.round((x - startX) / step);
    index = Math.max(0, Math.min(candles.length - 1, index));
    const c = candles[index];
    crosshair.setAttribute('x1', c.x);
    crosshair.setAttribute('x2', c.x);
    crosshair.setAttribute('visibility', 'visible');
    marker.setAttribute('cx', c.x);
    marker.setAttribute('cy', scale(c.close).toFixed(1));
    marker.setAttribute('visibility', 'visible');
    tooltip.textContent = 'A ' + fmt(c.open) + ' · M ' + fmt(c.high) + ' · m ' + fmt(c.low) + ' · C ' + fmt(c.close);
  });

  svg.addEventListener('mouseleave', () => {
    hideCrosshair();
    tooltip.textContent = 'Temporalidad ' + tf + ' · pase el cursor sobre el gráfico';
  });

  dirButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const dir = btn.getAttribute('data-dir');
      const last = candles[candles.length - 1];
      const actual = last.close >= last.open ? 'call' : 'put';
      const win = dir === actual;
      dirButtons.forEach(b => b.classList.toggle('selected', b === btn));
      resultEl.className = 'device-result ' + (win ? 'win' : 'loss');
      resultEl.textContent = win
        ? 'Simulación ' + (dir === 'call' ? 'SUBE' : 'BAJA') + ': operación ganadora sobre $10 · demostración'
        : 'Simulación ' + (dir === 'call' ? 'SUBE' : 'BAJA') + ': operación perdedora sobre $10 · demostración';
    });
  });

  render();
})();
