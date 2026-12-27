/* ===== CriptoMentor PRO · Trading terminal (simulación educativa) ===== */
document.addEventListener('DOMContentLoaded', () => {
  const $ = (id) => document.getElementById(id);
  const ASSETS = [
    { symbol: 'BTC', name: 'BTC/USD', category: 'Cripto', price: 62150.00, payout: 87, decimals: 2, trend: 0.4 },
    { symbol: 'ETH', name: 'ETH/USD', category: 'Cripto', price: 3240.50, payout: 85, decimals: 2, trend: 0.3 },
    { symbol: 'SOL', name: 'SOL/USD', category: 'Cripto', price: 148.20, payout: 82, decimals: 2, trend: -0.2 },
    { symbol: 'XRP', name: 'XRP/USD', category: 'Cripto', price: 0.6240, payout: 80, decimals: 4, trend: 0.1 },
    { symbol: 'LTC', name: 'LTC/USD', category: 'Cripto', price: 82.40, payout: 81, decimals: 2, trend: -0.3 },
    { symbol: 'EUR/USD', name: 'EUR/USD', category: 'Forex', price: 1.0864, payout: 76, decimals: 4, trend: 0.05 },
    { symbol: 'GBP/USD', name: 'GBP/USD', category: 'Forex', price: 1.2712, payout: 76, decimals: 4, trend: -0.05 },
    { symbol: 'USD/JPY', name: 'USD/JPY', category: 'Forex', price: 151.42, payout: 75, decimals: 2, trend: 0.08 },
    { symbol: 'AAPL', name: 'AAPL', category: 'Acciones', price: 189.30, payout: 72, decimals: 2, trend: 0.25 },
    { symbol: 'TSLA', name: 'TSLA', category: 'Acciones', price: 174.80, payout: 74, decimals: 2, trend: -0.35 },
    { symbol: 'NVDA', name: 'NVDA', category: 'Acciones', price: 878.40, payout: 73, decimals: 2, trend: 0.45 },
    { symbol: 'GOLD', name: 'Oro', category: 'Materias primas', price: 2142.60, payout: 70, decimals: 2, trend: 0.12 }
  ];
  const TIMEFRAMES = { '30s': 30, '1m': 60, '5m': 300, '15m': 900, '1h': 3600 };
  const MAX_CANDLES = 110;

  const state = {
    isDemo: true,
    balances: { demo: 10000.00, real: 0.00 },
    openTabs: ['BTC', 'ETH', 'SOL'],
    activeTab: 'BTC',
    timeframe: '30s',
    chartType: 'candles',
    showEMA: true,
    showVolume: true,
    zoom: 56,
    offset: 0,
    expiry: 30,
    amount: 100,
    activeTrades: [],
    history: [],
    dock: 'positions',
    hoverX: null,
    candles: {},
    lastTick: 0,
    buyers: 62
  };

  const els = {
    accDropdownBtn: $('accountDropdownBtn'), accMenu: $('accountMenu'),
    accTypeDisplay: $('accTypeDisplay'), accBalanceDisplay: $('accBalanceDisplay'),
    selectDemoAcc: $('selectDemoAcc'), selectRealAcc: $('selectRealAcc'),
    demoBalanceVal: $('demoBalanceVal'), realBalanceVal: $('realBalanceVal'),
    btnRefreshDemo: $('btnRefreshDemo'),
    assetTabs: $('assetTabs'), btnAddAsset: $('btnAddAsset'), btnOpenAssetsFromRail: $('btnOpenAssetsFromRail'),
    chartAssetBadge: $('chartAssetBadge'), chartMainTitle: $('chartMainTitle'), chartAssetCategory: $('chartAssetCategory'),
    chartLivePrice: $('chartLivePrice'), chartLiveChange: $('chartLiveChange'),
    statHigh: $('statHigh'), statLow: $('statLow'), statPayout: $('statPayout'),
    timeframeGroup: $('timeframeGroup'), chartTypeGroup: $('chartTypeGroup'),
    btnToggleEMA: $('btnToggleEMA'), btnToggleVolume: $('btnToggleVolume'),
    btnZoomIn: $('btnZoomIn'), btnZoomOut: $('btnZoomOut'), btnZoomReset: $('btnZoomReset'),
    mainChartCanvas: $('mainChartCanvas'), chartStage: $('chartStage'), chartLegend: $('chartLegend'),
    sentBuyers: $('sentBuyers'), sentSellers: $('sentSellers'),
    sentBuyersVal: $('sentBuyersVal'), sentSellersVal: $('sentSellersVal'),
    floatingTradesBox: $('floatingTradesBox'), chartToast: $('chartToast'),
    dockTabs: $('dockTabs'), dockBody: $('dockBody'), openTradesCount: $('openTradesCount'),
    expiryChips: $('expiryChips'), tradeTimeValue: $('tradeTimeValue'),
    btnTimeSub: $('btnTimeSub'), btnTimeAdd: $('btnTimeAdd'),
    availableLabel: $('availableLabel'), tradeAmountInput: $('tradeAmountInput'),
    btnAmountSub: $('btnAmountSub'), btnAmountAdd: $('btnAmountAdd'), quickAmounts: $('quickAmounts'),
    payoutPercentText: $('payoutPercentText'), payoutAmountText: $('payoutAmountText'),
    callProfitTag: $('callProfitTag'), putProfitTag: $('putProfitTag'),
    btnExecuteCall: $('btnExecuteCall'), btnExecutePut: $('btnExecutePut'),
    summaryBalance: $('summaryBalance'), summaryInvested: $('summaryInvested'),
    summaryNet: $('summaryNet'), summaryWinrate: $('summaryWinrate'),
    assetMenuModal: $('assetMenuModal'), btnCloseAssetModal: $('btnCloseAssetModal'),
    assetSearch: $('assetSearch'), assetCategories: $('assetCategories'), assetListGrid: $('assetListGrid'),
    btnDepositMain: $('btnDepositMain'), btnOpenGuide: $('btnOpenGuide'),
    modeTag: $('modeTag')
  };

  const fmt = (value, decimals) => Number(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals, maximumFractionDigits: decimals
  });
  const money = (value, decimals = 2) => '$' + fmt(value, decimals);
  const getAsset = (symbol) => ASSETS.find((a) => a.symbol === symbol) || ASSETS[0];
  const currentAsset = () => getAsset(state.activeTab);
  const balance = () => state.balances[state.isDemo ? 'demo' : 'real'];
  const escapeHTML = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const UP_ARROW = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>';
  const DOWN_ARROW = '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
  const EMPTY_ICON = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><polyline points="7 14 11 10 14 13 19 7"/></svg>';

  let toastTimer = null;
  function showToast(message, kind = '') {
    if (!els.chartToast) return;
    els.chartToast.textContent = message;
    els.chartToast.className = 'chart-toast show ' + kind;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { els.chartToast.className = 'chart-toast'; }, 2800);
  }

  /* ---------- Generación de velas ---------- */
  function seedCandles(symbol) {
    const asset = getAsset(symbol);
    const step = TIMEFRAMES[state.timeframe];
    const now = Math.floor(Date.now() / 1000);
    const start = now - (MAX_CANDLES - 1) * step;
    const volatility = asset.price * 0.0014;
    let price = asset.price * (1 - asset.trend * 0.02);
    const list = [];
    for (let i = 0; i < MAX_CANDLES; i++) {
      const drift = (asset.trend * volatility * 0.25) + (Math.random() - 0.5) * volatility;
      const open = price;
      const close = Math.max(0.0001, open + drift);
      const wick = volatility * (0.2 + Math.random() * 0.55);
      const high = Math.max(open, close) + Math.random() * wick;
      const low = Math.min(open, close) - Math.random() * wick;
      list.push({ time: start + i * step, open, high, low, close, volume: 30 + Math.random() * 70 });
      price = close;
    }
    state.candles[symbol] = list;
    asset.price = list[list.length - 1].close;
  }

  function getCandles(symbol) {
    if (!state.candles[symbol]) seedCandles(symbol);
    return state.candles[symbol];
  }

  function tickMarket() {
    const now = Math.floor(Date.now() / 1000);
    if (now - state.lastTick < 1) return;
    state.lastTick = now;
    const step = TIMEFRAMES[state.timeframe];

    ASSETS.forEach((asset) => {
      const list = state.candles[asset.symbol];
      if (!list) return;
      const last = list[list.length - 1];
      const volatility = asset.price * 0.00045;
      const drift = (asset.trend * volatility * 0.18) + (Math.random() - 0.5) * volatility;
      const next = Math.max(0.0001, last.close + drift);
      if (now >= last.time + step) {
        list.push({ time: last.time + step, open: last.close, high: Math.max(last.close, next) + volatility * 0.3, low: Math.min(last.close, next) - volatility * 0.3, close: next, volume: 30 + Math.random() * 70 });
        if (list.length > MAX_CANDLES + 20) list.shift();
      } else {
        last.close = next;
        last.high = Math.max(last.high, next);
        last.low = Math.min(last.low, next);
        last.volume = Math.min(100, last.volume + Math.random() * 2);
      }
      asset.price = next;
    });

    state.buyers = Math.max(32, Math.min(78, state.buyers + (Math.random() - 0.5) * 3.5));
    settleTrades();
    updateLiveView();
    if (state.dock === 'positions' || state.dock === 'history' || state.dock === 'watchlist') renderDock();
    renderFloatingTrades();
  }

  /* ---------- Render header de activos ---------- */
  function renderAssetTabs() {
    els.assetTabs.innerHTML = state.openTabs.map((symbol) => {
      const a = getAsset(symbol);
      const active = symbol === state.activeTab;
      return '<button type="button" class="asset-tab' + (active ? ' active' : '') + '" data-tab="' + symbol + '" role="tab" aria-selected="' + active + '">' +
        '<span class="tab-symbol">' + escapeHTML(a.symbol.slice(0, 4)) + '</span>' +
        '<span class="tab-name">' + money(a.price, a.decimals) + '</span>' +
        '<span class="tab-payout">' + a.payout + '%</span>' +
        '<span class="tab-close" data-close-tab="' + symbol + '" aria-label="Cerrar ' + escapeHTML(a.name) + '">' +
          '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '</span>' +
      '</button>';
    }).join('');
  }

  function selectAsset(symbol, addIfMissing = false) {
    if (addIfMissing && !state.openTabs.includes(symbol)) state.openTabs.push(symbol);
    if (!state.openTabs.includes(symbol)) state.openTabs.unshift(symbol);
    state.activeTab = symbol;
    state.offset = 0;
    const asset = currentAsset();
    els.chartAssetBadge.textContent = asset.symbol.slice(0, 4);
    els.chartMainTitle.textContent = asset.name;
    els.chartAssetCategory.textContent = asset.category;
    seedCandles(symbol);
    renderAssetTabs();
    updateLiveView();
    renderDock();
    closeModal('assetMenuModal');
  }

  function updateLiveView() {
    const asset = currentAsset();
    const list = getCandles(asset.symbol);
    const first = list[0];
    const change = ((asset.price - first.open) / first.open) * 100;
    const up = change >= 0;
    els.chartLivePrice.textContent = money(asset.price, asset.decimals);
    els.chartLiveChange.className = 'live-change ' + (up ? 'up' : 'down');
    els.chartLiveChange.innerHTML = (up ? UP_ARROW : DOWN_ARROW) + ' ' + Math.abs(change).toFixed(2) + '%';
    const window = list.slice(-30);
    els.statHigh.textContent = money(Math.max(...window.map((c) => c.high)), asset.decimals);
    els.statLow.textContent = money(Math.min(...window.map((c) => c.low)), asset.decimals);
    els.statPayout.textContent = asset.payout + '%';
    const buyers = Math.round(state.buyers);
    els.sentBuyers.style.width = buyers + '%';
    els.sentSellers.style.width = (100 - buyers) + '%';
    els.sentBuyersVal.textContent = buyers + '%';
    els.sentSellersVal.textContent = (100 - buyers) + '%';
    renderAssetTabs();
  }

  /* ---------- Canvas ---------- */
  let chartMetrics = { left: 12, right: 62, top: 22, bottom: 26, width: 0, height: 0 };
  function resizeCanvas() {
    const canvas = els.mainChartCanvas;
    const rect = els.chartStage.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    chartMetrics = { left: 12, right: 66, top: 26, bottom: 28, width: rect.width, height: rect.height };
    drawChart();
  }

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function drawChart() {
    const canvas = els.mainChartCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx || !chartMetrics.width) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const W = chartMetrics.width;
    const H = chartMetrics.height;
    const L = chartMetrics.left;
    const R = W - chartMetrics.right;
    const T = chartMetrics.top;
    const B = H - chartMetrics.bottom;
    const plotW = Math.max(10, R - L);
    const plotH = Math.max(10, B - T);
    ctx.clearRect(0, 0, W, H);

    const styles = {
      grid: cssVar('--tr-grid'), text: cssVar('--tr-muted'), panel: cssVar('--tr-panel'),
      up: cssVar('--tr-candle-up'), down: cssVar('--tr-candle-down'),
      blue: cssVar('--tr-blue'), accent: cssVar('--accent'), border: cssVar('--tr-border-strong')
    };
    const asset = currentAsset();
    const list = getCandles(asset.symbol);
    const count = Math.max(16, Math.min(state.zoom, list.length));
    const end = Math.max(count, list.length - state.offset);
    const visible = list.slice(Math.max(0, end - count), end);
    if (!visible.length) return;

    const volH = state.showVolume ? 42 : 0;
    const priceBottom = B - volH - (state.showVolume ? 8 : 0);
    const priceH = priceBottom - T;
    const min = Math.min(...visible.map((c) => c.low));
    const max = Math.max(...visible.map((c) => c.high));
    const pad = (max - min) * 0.12 || asset.price * 0.002;
    const lo = min - pad;
    const hi = max + pad;
    const yOf = (v) => T + ((hi - v) / (hi - lo)) * priceH;
    const slot = plotW / visible.length;
    const candleW = Math.max(2, Math.min(12, slot * 0.62));

    // Grid y escala de precios
    ctx.font = '11px Inter, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    for (let i = 0; i <= 5; i++) {
      const y = T + (priceH / 5) * i;
      const value = hi - ((hi - lo) / 5) * i;
      ctx.strokeStyle = styles.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(L, Math.round(y) + 0.5);
      ctx.lineTo(R, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillStyle = styles.text;
      ctx.textAlign = 'left';
      ctx.fillText(fmt(value, asset.decimals), R + 8, y);
    }

    // Volumen
    if (state.showVolume) {
      const maxVol = Math.max(...visible.map((c) => c.volume));
      visible.forEach((c, i) => {
        const x = L + slot * (i + 0.5);
        const h = (c.volume / maxVol) * (volH - 6);
        ctx.fillStyle = (c.close >= c.open ? styles.up : styles.down) + '38';
        ctx.fillRect(x - candleW / 2, B - h, candleW, h);
      });
      ctx.strokeStyle = styles.grid;
      ctx.beginPath();
      ctx.moveTo(L, Math.round(B - volH) + 0.5);
      ctx.lineTo(R, Math.round(B - volH) + 0.5);
      ctx.stroke();
    }

    // EMA
    if (state.showEMA) {
      const period = 12;
      const k = 2 / (period + 1);
      let ema = visible[0].close;
      ctx.beginPath();
      ctx.strokeStyle = styles.accent;
      ctx.lineWidth = 1.6;
      visible.forEach((c, i) => {
        ema = c.close * k + ema * (1 - k);
        const x = L + slot * (i + 0.5);
        const y = yOf(ema);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Precio o velas
    if (state.chartType === 'candles') {
      visible.forEach((c, i) => {
        const x = L + slot * (i + 0.5);
        const up = c.close >= c.open;
        ctx.strokeStyle = up ? styles.up : styles.down;
        ctx.fillStyle = up ? styles.up : styles.down;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(Math.round(x) + 0.5, yOf(c.high));
        ctx.lineTo(Math.round(x) + 0.5, yOf(c.low));
        ctx.stroke();
        const y1 = yOf(Math.max(c.open, c.close));
        const y2 = yOf(Math.min(c.open, c.close));
        ctx.fillRect(x - candleW / 2, y1, candleW, Math.max(1.5, y2 - y1));
      });
    } else {
      const drawPath = (fill) => {
        ctx.beginPath();
        visible.forEach((c, i) => {
          const x = L + slot * (i + 0.5);
          const y = yOf(c.close);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        });
        if (fill) {
          ctx.lineTo(L + slot * (visible.length - 0.5), priceBottom);
          ctx.lineTo(L + slot * 0.5, priceBottom);
          ctx.closePath();
          const grad = ctx.createLinearGradient(0, T, 0, priceBottom);
          grad.addColorStop(0, styles.blue + '55');
          grad.addColorStop(1, styles.blue + '00');
          ctx.fillStyle = grad;
          ctx.fill();
        } else {
          ctx.strokeStyle = styles.blue;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      };
      if (state.chartType === 'area') drawPath(true);
      drawPath(false);
    }

    // Línea de precio actual + etiqueta
    const lastY = yOf(visible[visible.length - 1].close);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = styles.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, Math.round(lastY) + 0.5);
    ctx.lineTo(R, Math.round(lastY) + 0.5);
    ctx.stroke();
    ctx.restore();
    const priceLabel = fmt(visible[visible.length - 1].close, asset.decimals);
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    const pillW = ctx.measureText(priceLabel).width + 14;
    ctx.fillStyle = styles.blue;
    ctx.beginPath();
    ctx.roundRect(R + 4, lastY - 10, pillW, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText(priceLabel, R + 11, lastY + 0.5);

    // Eje de tiempo
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.fillStyle = styles.text;
    ctx.textAlign = 'center';
    for (let i = 0; i < visible.length; i += Math.max(1, Math.floor(visible.length / 6))) {
      const c = visible[i];
      const d = new Date(c.time * 1000);
      const label = d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      ctx.fillText(label, L + slot * (i + 0.5), H - 10);
    }

    // Crosshair
    if (state.hoverX !== null && state.hoverX >= L && state.hoverX <= R) {
      const idx = Math.max(0, Math.min(visible.length - 1, Math.floor((state.hoverX - L) / slot)));
      const c = visible[idx];
      const x = L + slot * (idx + 0.5);
      const y = yOf(c.close);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = styles.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, T); ctx.lineTo(x, B);
      ctx.moveTo(L, y); ctx.lineTo(R, y);
      ctx.stroke();
      ctx.restore();
      els.chartLegend.innerHTML =
        '<span class="' + (c.close >= c.open ? 'up' : 'down') + '">A ' + fmt(c.open, asset.decimals) + '</span> &nbsp;' +
        '<span class="' + (c.close >= c.open ? 'up' : 'down') + '">C ' + fmt(c.close, asset.decimals) + '</span> &nbsp;' +
        'M ' + fmt(c.high, asset.decimals) + ' &nbsp; B ' + fmt(c.low, asset.decimals);
    } else {
      const prev = visible[visible.length - 2] || visible[0];
      const last = visible[visible.length - 1];
      const up = last.close >= prev.close;
      els.chartLegend.innerHTML =
        '<span class="' + (up ? 'up' : 'down') + '">A ' + fmt(last.open, asset.decimals) + '</span> &nbsp;' +
        '<span class="' + (up ? 'up' : 'down') + '">C ' + fmt(last.close, asset.decimals) + '</span> &nbsp;' +
        'M ' + fmt(last.high, asset.decimals) + ' &nbsp; B ' + fmt(last.low, asset.decimals);
    }
  }

  /* ---------- Operaciones ---------- */
  function formatDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }

  function updateOrderPanel() {
    const asset = currentAsset();
    const payout = asset.payout;
    const estimated = state.amount * (1 + payout / 100);
    const profit = estimated - state.amount;
    els.tradeTimeValue.textContent = formatDuration(state.expiry);
    els.availableLabel.textContent = 'Disponible ' + money(balance());
    els.payoutPercentText.textContent = payout + '%';
    els.payoutAmountText.textContent = money(estimated);
    els.callProfitTag.textContent = '+' + money(profit);
    els.putProfitTag.textContent = '+' + money(profit);
    els.modeTag.textContent = state.isDemo ? 'DEMO' : 'REAL';
    els.modeTag.classList.toggle('real', !state.isDemo);
    els.summaryBalance.textContent = money(balance());
    const invested = state.activeTrades.reduce((sum, t) => sum + t.amount, 0);
    const closed = state.history.reduce((sum, t) => sum + t.amount, 0);
    const net = state.history.reduce((sum, t) => sum + t.profit, 0);
    const wins = state.history.filter((t) => t.result === 'win').length;
    els.summaryInvested.textContent = money(invested + closed);
    els.summaryNet.textContent = (net >= 0 ? '+' : '') + money(net);
    els.summaryNet.className = net > 0 ? 'value-up' : net < 0 ? 'value-down' : '';
    els.summaryWinrate.textContent = state.history.length ? Math.round((wins / state.history.length) * 100) + '%' : '—';
  }

  function executeTrade(direction) {
    const asset = currentAsset();
    if (!Number.isFinite(state.amount) || state.amount < 1) {
      showToast('Ingresá un monto válido de al menos $1.', 'error');
      return;
    }
    if (state.amount > balance()) {
      showToast('Saldo insuficiente para esta operación.', 'error');
      return;
    }
    state.balances[state.isDemo ? 'demo' : 'real'] -= state.amount;
    const entry = asset.price;
    const trade = {
      id: Date.now() + Math.random(),
      symbol: asset.symbol, name: asset.name, direction,
      amount: state.amount, payout: asset.payout, entry,
      created: Date.now(), expires: Date.now() + state.expiry * 1000,
      duration: state.expiry
    };
    state.activeTrades.push(trade);
    showToast('Operación ' + (direction === 'call' ? 'SUBE' : 'BAJA') + ' abierta en ' + asset.name, 'success');
    updateBalances();
    updateOrderPanel();
    renderDock();
    renderFloatingTrades();
  }

  function settleTrades() {
    const now = Date.now();
    const remaining = [];
    state.activeTrades.forEach((trade) => {
      if (now < trade.expires) { remaining.push(trade); return; }
      const asset = getAsset(trade.symbol);
      const won = trade.direction === 'call' ? asset.price > trade.entry : asset.price < trade.entry;
      const payout = won ? trade.amount * (1 + trade.payout / 100) : 0;
      const profit = won ? payout - trade.amount : -trade.amount;
      state.balances[trade.demo ? 'demo' : 'real'] += payout;
      state.history.unshift({
        ...trade, closePrice: asset.price, result: won ? 'win' : 'loss', profit,
        closedAt: now
      });
      if (state.history.length > 60) state.history.pop();
      showToast((won ? 'Operación ganadora' : 'Operación cerrada') + ' · ' + (profit >= 0 ? '+' : '') + money(profit), won ? 'success' : 'error');
    });
    state.activeTrades = remaining;
    if (remaining.length !== state.activeTrades.length) {
      updateBalances();
      updateOrderPanel();
    }
  }

  function updateBalances() {
    els.demoBalanceVal.textContent = money(state.balances.demo);
    els.realBalanceVal.textContent = money(state.balances.real);
    els.accBalanceDisplay.textContent = money(balance());
    els.accTypeDisplay.textContent = state.isDemo ? 'CUENTA DE PRÁCTICA' : 'CUENTA REAL';
  }

  /* ---------- Dock inferior ---------- */
  function renderDock() {
    els.openTradesCount.textContent = state.activeTrades.length;
    if (state.dock === 'positions') {
      if (!state.activeTrades.length) {
        els.dockBody.innerHTML = '<div class="dock-empty">' + EMPTY_ICON + '<span>No hay operaciones abiertas. Configurá expiración e inversión y elegí SUBE o BAJA.</span></div>';
        return;
      }
      const rows = state.activeTrades.map((t) => {
        const left = Math.max(0, (t.expires - Date.now()) / 1000);
        const pct = Math.max(0, Math.min(100, (1 - left / t.duration) * 100));
        return '<tr><td><strong>' + escapeHTML(t.name) + '</strong></td>' +
          '<td><span class="dir-pill ' + t.direction + '">' + (t.direction === 'call' ? 'SUBE' : 'BAJA') + '</span></td>' +
          '<td>' + money(t.amount) + '</td>' +
          '<td>' + money(t.entry, getAsset(t.symbol).decimals) + '</td>' +
          '<td>' + t.payout + '%</td>' +
          '<td><div class="progress-track"><div class="progress-fill" style="width:' + pct.toFixed(1) + '%"></div></div></td>' +
          '<td class="timer-pill" style="display:inline-block;text-align:center">' + Math.ceil(left) + ' s</td></tr>';
      }).join('');
      els.dockBody.innerHTML = '<table class="dock-table"><thead><tr><th>Activo</th><th>Dirección</th><th>Inversión</th><th>Entrada</th><th>Retorno</th><th>Progreso</th><th>Vence</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else if (state.dock === 'history') {
      if (!state.history.length) {
        els.dockBody.innerHTML = '<div class="dock-empty">' + EMPTY_ICON + '<span>Todavía no hay operaciones finalizadas.</span></div>';
        return;
      }
      const rows = state.history.slice(0, 30).map((t) => {
        const d = new Date(t.closedAt).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        return '<tr><td>' + d + '</td><td><strong>' + escapeHTML(t.name) + '</strong></td>' +
          '<td><span class="dir-pill ' + t.direction + '">' + (t.direction === 'call' ? 'SUBE' : 'BAJA') + '</span></td>' +
          '<td>' + money(t.amount) + '</td>' +
          '<td>' + money(t.closePrice, getAsset(t.symbol).decimals) + '</td>' +
          '<td class="' + (t.result === 'win' ? 'value-up' : 'value-down') + '">' + (t.profit >= 0 ? '+' : '') + money(t.profit) + '</td></tr>';
      }).join('');
      els.dockBody.innerHTML = '<table class="dock-table"><thead><tr><th>Hora</th><th>Activo</th><th>Dirección</th><th>Inversión</th><th>Cierre</th><th>Resultado</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else if (state.dock === 'watchlist') {
      const rows = ASSETS.map((a) => {
        const c = getCandles(a.symbol);
        const change = ((a.price - c[0].open) / c[0].open) * 100;
        const up = change >= 0;
        return '<tr class="watchlist-row" data-watch="' + a.symbol + '">' +
          '<td><strong>' + escapeHTML(a.name) + '</strong></td>' +
          '<td>' + escapeHTML(a.category) + '</td>' +
          '<td>' + money(a.price, a.decimals) + '</td>' +
          '<td class="' + (up ? 'value-up' : 'value-down') + '">' + (up ? UP_ARROW : DOWN_ARROW) + ' ' + Math.abs(change).toFixed(2) + '%</td>' +
          '<td class="value-up">' + a.payout + '%</td></tr>';
      }).join('');
      els.dockBody.innerHTML = '<table class="dock-table"><thead><tr><th>Activo</th><th>Categoría</th><th>Último precio</th><th>Variación</th><th>Retorno</th></tr></thead><tbody>' + rows + '</tbody></table>';
    } else {
      const asset = currentAsset();
      const list = getCandles(asset.symbol);
      const recent = list.slice(-20);
      const avg = recent.reduce((s, c) => s + c.close, 0) / recent.length;
      const hi = Math.max(...recent.map((c) => c.high));
      const lo = Math.min(...recent.map((c) => c.low));
      const momentum = (asset.price - avg) / avg * 100;
      const trend = momentum > 0.02 ? 'Alcista' : momentum < -0.02 ? 'Bajista' : 'Lateral';
      els.dockBody.innerHTML = '<div class="analysis-grid">' +
        '<div class="analysis-card"><span>Activo</span><strong>' + escapeHTML(asset.name) + '</strong><small>' + escapeHTML(asset.category) + '</small></div>' +
        '<div class="analysis-card"><span>EMA 12</span><strong>' + money(avg, asset.decimals) + '</strong><small>Promedio reciente</small></div>' +
        '<div class="analysis-card"><span>Rango 20 velas</span><strong>' + money(hi - lo, asset.decimals) + '</strong><small>' + money(lo, asset.decimals) + ' – ' + money(hi, asset.decimals) + '</small></div>' +
        '<div class="analysis-card"><span>Momentum</span><strong class="' + (momentum >= 0 ? 'value-up' : 'value-down') + '">' + (momentum >= 0 ? '+' : '') + momentum.toFixed(2) + '%</strong><small>Tendencia ' + trend + '</small></div>' +
        '<div class="analysis-card"><span>Retorno</span><strong class="value-up">' + asset.payout + '%</strong><small>Por operación acertada</small></div>' +
      '</div>';
    }
  }

  function renderFloatingTrades() {
    els.floatingTradesBox.innerHTML = state.activeTrades.map((t) => {
      const left = Math.max(0, Math.ceil((t.expires - Date.now()) / 1000));
      return '<div class="trade-badge ' + t.direction + '">' +
        '<div><span>' + escapeHTML(t.name) + ' · ' + (t.direction === 'call' ? 'SUBE' : 'BAJA') + '</span>' +
        '<div class="badge-sub">' + money(t.amount) + ' · ' + t.payout + '%</div></div>' +
        '<span class="timer-pill">' + left + 's</span>' +
      '</div>';
    }).join('');
  }

  /* ---------- Modal de activos ---------- */
  let assetFilter = 'todos';
  let assetQuery = '';
  function renderAssetList() {
    const q = assetQuery.trim().toLowerCase();
    const list = ASSETS.filter((a) =>
      (assetFilter === 'todos' || a.category === assetFilter) &&
      (!q || a.name.toLowerCase().includes(q) || a.symbol.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
    );
    if (!list.length) {
      els.assetListGrid.innerHTML = '<div class="asset-list-empty">No se encontraron activos para esa búsqueda.</div>';
      return;
    }
    els.assetListGrid.innerHTML = list.map((a) => {
      const c = getCandles(a.symbol);
      const change = ((a.price - c[0].open) / c[0].open) * 100;
      const up = change >= 0;
      return '<button type="button" class="asset-card" data-asset="' + a.symbol + '">' +
        '<span class="card-left"><span class="card-icon">' + escapeHTML(a.symbol.slice(0, 4)) + '</span>' +
        '<span class="card-text"><span class="card-name">' + escapeHTML(a.name) + '</span>' +
        '<span class="card-meta">' + escapeHTML(a.category) + ' · ' + money(a.price, a.decimals) + '</span></span></span>' +
        '<span class="card-right"><span class="card-payout">' + a.payout + '%</span>' +
        '<span class="card-change ' + (up ? 'up' : 'down') + '">' + (up ? '+' : '') + change.toFixed(2) + '%</span></span>' +
      '</button>';
    }).join('');
  }

  function openModal(id) {
    const modal = $(id);
    if (modal) { modal.hidden = false; if (id === 'assetMenuModal') renderAssetList(); }
  }
  function closeModal(id) {
    const modal = $(id);
    if (modal) modal.hidden = true;
  }

  /* ---------- Eventos ---------- */
  els.accDropdownBtn.addEventListener('click', (e) => {
    if (e.target.closest('#btnRefreshDemo')) return;
    els.accMenu.classList.toggle('show');
    els.accDropdownBtn.setAttribute('aria-expanded', els.accMenu.classList.contains('show') ? 'true' : 'false');
  });
  document.addEventListener('click', (e) => {
    if (!els.accDropdownBtn.contains(e.target)) {
      els.accMenu.classList.remove('show');
      els.accDropdownBtn.setAttribute('aria-expanded', 'false');
    }
  });
  els.selectDemoAcc.addEventListener('click', (e) => {
    if (e.target.closest('#btnRefreshDemo')) return;
    state.isDemo = true;
    els.selectDemoAcc.classList.add('active');
    els.selectRealAcc.classList.remove('active');
    updateBalances(); updateOrderPanel();
  });
  els.selectRealAcc.addEventListener('click', () => {
    state.isDemo = false;
    els.selectRealAcc.classList.add('active');
    els.selectDemoAcc.classList.remove('active');
    updateBalances(); updateOrderPanel();
  });
  els.btnRefreshDemo.addEventListener('click', (e) => {
    e.stopPropagation();
    state.balances.demo = 10000.00;
    state.activeTrades = state.activeTrades.filter((t) => !t.demo);
    updateBalances(); updateOrderPanel(); renderDock(); renderFloatingTrades();
    showToast('Saldo de práctica restablecido a $10,000.00', 'success');
  });

  els.assetTabs.addEventListener('click', (e) => {
    const close = e.target.closest('[data-close-tab]');
    if (close) {
      e.stopPropagation();
      const symbol = close.dataset.closeTab;
      if (state.openTabs.length <= 1) { showToast('Mantené al menos un activo abierto.', 'error'); return; }
      state.openTabs = state.openTabs.filter((s) => s !== symbol);
      if (state.activeTab === symbol) state.activeTab = state.openTabs[0];
      renderAssetTabs(); updateLiveView(); renderDock();
      return;
    }
    const tab = e.target.closest('[data-tab]');
    if (tab) selectAsset(tab.dataset.tab);
  });
  els.btnAddAsset.addEventListener('click', () => openModal('assetMenuModal'));
  els.btnOpenAssetsFromRail.addEventListener('click', () => openModal('assetMenuModal'));
  els.btnCloseAssetModal.addEventListener('click', () => closeModal('assetMenuModal'));
  els.assetMenuModal.addEventListener('click', (e) => { if (e.target === els.assetMenuModal) closeModal('assetMenuModal'); });
  els.assetSearch.addEventListener('input', (e) => { assetQuery = e.target.value; renderAssetList(); });
  els.assetCategories.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    assetFilter = btn.dataset.category;
    els.assetCategories.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    renderAssetList();
  });
  els.assetListGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-asset]');
    if (card) selectAsset(card.dataset.asset, true);
  });
  els.btnDepositMain.addEventListener('click', () => openModal('depositModal'));
  els.btnOpenGuide.addEventListener('click', () => openModal('guideModal'));
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
  });
  document.querySelectorAll('.modal-overlay').forEach((overlay) => {
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(overlay.id); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') document.querySelectorAll('.modal-overlay').forEach((m) => { m.hidden = true; });
  });

  els.timeframeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tf]');
    if (!btn) return;
    state.timeframe = btn.dataset.tf;
    state.offset = 0;
    els.timeframeGroup.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    Object.keys(state.candles).forEach((s) => delete state.candles[s]);
    ASSETS.forEach((a) => seedCandles(a.symbol));
    updateLiveView(); drawChart();
  });
  els.chartTypeGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-type]');
    if (!btn) return;
    state.chartType = btn.dataset.type;
    els.chartTypeGroup.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    drawChart();
  });
  els.btnToggleEMA.addEventListener('click', () => {
    state.showEMA = !state.showEMA;
    els.btnToggleEMA.classList.toggle('active', state.showEMA);
    drawChart();
  });
  els.btnToggleVolume.addEventListener('click', () => {
    state.showVolume = !state.showVolume;
    els.btnToggleVolume.classList.toggle('active', state.showVolume);
    drawChart();
  });
  els.btnZoomIn.addEventListener('click', () => { state.zoom = Math.max(16, state.zoom - 10); drawChart(); });
  els.btnZoomOut.addEventListener('click', () => { state.zoom = Math.min(MAX_CANDLES, state.zoom + 10); drawChart(); });
  els.btnZoomReset.addEventListener('click', () => { state.zoom = 56; state.offset = 0; drawChart(); });
  els.mainChartCanvas.addEventListener('mousemove', (e) => {
    state.hoverX = e.clientX - els.mainChartCanvas.getBoundingClientRect().left;
    drawChart();
  });
  els.mainChartCanvas.addEventListener('mouseleave', () => { state.hoverX = null; drawChart(); });
  els.mainChartCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    state.zoom = Math.max(16, Math.min(MAX_CANDLES, state.zoom + (e.deltaY > 0 ? 6 : -6)));
    drawChart();
  }, { passive: false });

  els.expiryChips.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-seconds]');
    if (!btn) return;
    state.expiry = Number(btn.dataset.seconds);
    els.expiryChips.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
    updateOrderPanel();
  });
  const stepTime = (delta) => {
    const steps = [15, 30, 60, 120, 300, 600, 900];
    let idx = steps.indexOf(state.expiry);
    if (idx < 0) idx = 1;
    idx = Math.max(0, Math.min(steps.length - 1, idx + delta));
    state.expiry = steps[idx];
    els.expiryChips.querySelectorAll('button').forEach((b) => b.classList.toggle('active', Number(b.dataset.seconds) === state.expiry));
    updateOrderPanel();
  };
  els.btnTimeSub.addEventListener('click', () => stepTime(-1));
  els.btnTimeAdd.addEventListener('click', () => stepTime(1));

  function setAmount(value) {
    state.amount = Math.max(1, Math.round(Number(value) || 1));
    els.tradeAmountInput.value = state.amount;
    els.quickAmounts.querySelectorAll('button').forEach((b) => b.classList.toggle('active', Number(b.dataset.val) === state.amount));
    updateOrderPanel();
  }
  els.tradeAmountInput.addEventListener('input', (e) => setAmount(e.target.value));
  els.btnAmountSub.addEventListener('click', () => setAmount(state.amount - 10));
  els.btnAmountAdd.addEventListener('click', () => setAmount(state.amount + 10));
  els.quickAmounts.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-val]');
    if (btn) setAmount(btn.dataset.val);
  });
  els.btnExecuteCall.addEventListener('click', () => executeTrade('call'));
  els.btnExecutePut.addEventListener('click', () => executeTrade('put'));

  function setDock(name) {
    state.dock = name;
    els.dockTabs.querySelectorAll('button').forEach((b) => {
      const active = b.dataset.dock === name;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    document.querySelectorAll('.sidebar-btn[data-dock]').forEach((b) => b.classList.toggle('active', b.dataset.dock === name));
    renderDock();
  }
  els.dockTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dock]');
    if (btn) setDock(btn.dataset.dock);
  });
  document.querySelectorAll('.sidebar-btn[data-dock]').forEach((btn) => {
    btn.addEventListener('click', () => setDock(btn.dataset.dock));
  });
  els.dockBody.addEventListener('click', (e) => {
    const row = e.target.closest('[data-watch]');
    if (row) selectAsset(row.dataset.watch, true);
  });

  window.addEventListener('resize', resizeCanvas);
  if (window.ResizeObserver) new ResizeObserver(resizeCanvas).observe(els.chartStage);

  /* ---------- Inicio ---------- */
  ASSETS.forEach((asset) => seedCandles(asset.symbol));
  updateBalances();
  updateOrderPanel();
  renderAssetTabs();
  updateLiveView();
  renderDock();
  resizeCanvas();
  setInterval(tickMarket, 1000);
  setInterval(() => {
    if (state.activeTrades.length) { renderDock(); renderFloatingTrades(); }
  }, 250);
});
