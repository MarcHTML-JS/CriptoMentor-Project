document.addEventListener("DOMContentLoaded", () => {
  const state = {
    isDemo: true,
    balances: { demo: 10000.00, real: 0.00 },
    asset: { pair: 'BTC/USD', payout: 87, price: 62150.00 },
    trade: { amount: 100, seconds: 30 },
    activeTrades: [],
    history: []
  };

  const els = {
    accDropdownBtn: document.getElementById('accountDropdownBtn'),
    accMenu: document.getElementById('accountMenu'),
    accTypeDisplay: document.getElementById('accTypeDisplay'),
    accBalanceDisplay: document.getElementById('accBalanceDisplay'),
    selectDemoAcc: document.getElementById('selectDemoAcc'),
    selectRealAcc: document.getElementById('selectRealAcc'),
    demoBalanceVal: document.getElementById('demoBalanceVal'),
    realBalanceVal: document.getElementById('realBalanceVal'),
    btnRefreshDemo: document.getElementById('btnRefreshDemo'),
    
    chartMainTitle: document.getElementById('chartMainTitle'),
    chartLivePrice: document.getElementById('chartLivePrice'),
    chartLiveChange: document.getElementById('chartLiveChange'),
    tabBtc: document.getElementById('tab-btc'),
    btnAddAsset: document.getElementById('btnAddAsset'),
    
    assetModal: document.getElementById('assetMenuModal'),
    btnCloseAssetModal: document.getElementById('btnCloseAssetModal'),
    assetCards: document.querySelectorAll('.asset-card'),

    btnTimeSub: document.getElementById('btnTimeSub'),
    btnTimeAdd: document.getElementById('btnTimeAdd'),
    tradeTimeValue: document.getElementById('tradeTimeValue'),
    
    btnAmountSub: document.getElementById('btnAmountSub'),
    btnAmountAdd: document.getElementById('btnAmountAdd'),
    tradeAmountInput: document.getElementById('tradeAmountInput'),
    quickBtns: document.querySelectorAll('.quick-btn'),
    
    payoutPercentText: document.getElementById('payoutPercentText'),
    payoutAmountText: document.getElementById('payoutAmountText'),
    callProfitTag: document.getElementById('callProfitTag'),
    putProfitTag: document.getElementById('putProfitTag'),
    
    btnExecuteCall: document.getElementById('btnExecuteCall'),
    btnExecutePut: document.getElementById('btnExecutePut'),
    
    floatingTradesBox: document.getElementById('floatingTradesBox'),
    miniHistoryList: document.getElementById('miniHistoryList')
  };

  const canvas = document.getElementById('mainChartCanvas');
  const ctx = canvas.getContext('2d');
  const chartWrapper = document.getElementById('chartWrapper');

  let priceData = [];
  const MAX_DATA_POINTS = 500;
  let currentZoom = 80;

  // Redimensionar Canvas
  function resize() {
    canvas.width = chartWrapper.clientWidth;
    canvas.height = chartWrapper.clientHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  let simPrice = state.asset.price;
  for (let i = 0; i < MAX_DATA_POINTS; i++) {
    simPrice += (Math.random() - 0.49) * (simPrice * 0.001);
    priceData.push(simPrice);
  }
  state.asset.price = priceData[priceData.length - 1];

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      currentZoom = Math.max(20, currentZoom - 5);
    } else {
      currentZoom = Math.min(300, currentZoom + 5);
    }
  }, { passive: false });

  function renderChart() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const w = canvas.width;
    const h = canvas.height;
    const paddingRight = 90;
    
    const visibleData = priceData.slice(-currentZoom);
    if (visibleData.length === 0) return requestAnimationFrame(renderChart);

    const minPrice = Math.min(...visibleData) * 0.9995;
    const maxPrice = Math.max(...visibleData) * 1.0005;
    const stepX = (w - paddingRight) / (visibleData.length - 1 || 1);

    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 1;
    for (let i = 0; i < h; i += 50) {
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(w, i); ctx.stroke();
    }
    for (let i = 0; i < w; i += 100) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke();
    }

    state.activeTrades.forEach(trade => {
      if (trade.asset !== state.asset.pair) return;
      const y = h - ((trade.entryPrice - minPrice) / (maxPrice - minPrice)) * h;
      
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = trade.type === 'call' ? '#00c354' : '#ff5a4d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w - paddingRight, y);
      ctx.stroke();
      ctx.setLineDash([]); // Reset
    });

    ctx.beginPath();
    visibleData.forEach((price, idx) => {
      const x = idx * stepX;
      const y = h - ((price - minPrice) / (maxPrice - minPrice)) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    
    const lastX = (visibleData.length - 1) * stepX;
    const lastY = h - ((visibleData[visibleData.length - 1] - minPrice) / (maxPrice - minPrice)) * h;
    
    ctx.lineTo(lastX, h);
    ctx.lineTo(0, h);
    ctx.closePath();

    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    const trendUp = visibleData[visibleData.length-1] >= visibleData[visibleData.length-10];
    if (trendUp) {
      gradient.addColorStop(0, 'rgba(0, 195, 84, 0.25)');
      gradient.addColorStop(1, 'rgba(0, 195, 84, 0)');
    } else {
      gradient.addColorStop(0, 'rgba(255, 90, 77, 0.25)');
      gradient.addColorStop(1, 'rgba(255, 90, 77, 0)');
    }
    
    ctx.fillStyle = gradient;
    ctx.fill();

    ctx.beginPath();
    visibleData.forEach((price, idx) => {
      const x = idx * stepX;
      const y = h - ((price - minPrice) / (maxPrice - minPrice)) * h;
      if (idx === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = trendUp ? '#00c354' : '#ff5a4d';
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.setLineDash([2, 4]);
    ctx.strokeStyle = trendUp ? 'rgba(0, 195, 84, 0.5)' : 'rgba(255, 90, 77, 0.5)';
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(w, lastY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Punto brillante
    ctx.beginPath();
    ctx.arc(lastX, lastY, 6, 0, Math.PI * 2);
    ctx.fillStyle = trendUp ? '#00c354' : '#ff5a4d';
    ctx.fill();
    ctx.shadowBlur = 10;
    ctx.shadowColor = trendUp ? '#00c354' : '#ff5a4d';
    ctx.fill();
    ctx.shadowBlur = 0; // Reset

    ctx.fillStyle = trendUp ? '#00c354' : '#ff5a4d';
    ctx.beginPath();
    ctx.roundRect(w - paddingRight + 5, lastY - 14, 80, 28, 4);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.asset.price.toFixed(2), w - paddingRight + 45, lastY + 4);

    requestAnimationFrame(renderChart);
  }

  // Iniciar Loop de Renderizado
  requestAnimationFrame(renderChart);


  setInterval(() => {

    const volatility = state.asset.price * 0.0008;
    const delta = (Math.random() - 0.49) * volatility;
    state.asset.price += delta;

    priceData.push(state.asset.price);
    if (priceData.length > MAX_DATA_POINTS) priceData.shift();

    
    els.chartLivePrice.textContent = `$${state.asset.price.toFixed(2)}`;
    if (delta >= 0) {
      els.chartLiveChange.textContent = "+0.85%";
      els.chartLiveChange.className = "live-change up";
    } else {
      els.chartLiveChange.textContent = "-0.42%";
      els.chartLiveChange.className = "live-change down";
    }

    processTrades();
  }, 1000); // 

  els.accDropdownBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.accMenu.classList.toggle('show');
  });
  
  document.addEventListener('click', () => els.accMenu.classList.remove('show'));

  function updateBalanceUI() {
    const bal = state.isDemo ? state.balances.demo : state.balances.real;
    els.accBalanceDisplay.textContent = `$${bal.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    els.accTypeDisplay.textContent = state.isDemo ? "CUENTA DE PRÁCTICA" : "CUENTA REAL";
    
    els.demoBalanceVal.textContent = `$${state.balances.demo.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
    els.realBalanceVal.textContent = `$${state.balances.real.toLocaleString('en-US', {minimumFractionDigits: 2})}`;
  }

  els.selectDemoAcc.addEventListener('click', () => { state.isDemo = true; updateBalanceUI(); });
  els.selectRealAcc.addEventListener('click', () => { state.isDemo = false; updateBalanceUI(); });
  els.btnRefreshDemo.addEventListener('click', (e) => { 
    e.stopPropagation(); 
    state.balances.demo = 10000; 
    updateBalanceUI(); 
  });

  els.btnAddAsset.addEventListener('click', () => els.assetModal.classList.add('active'));
  els.btnCloseAssetModal.addEventListener('click', () => els.assetModal.classList.remove('active'));

  els.assetCards.forEach(card => {
    card.addEventListener('click', () => {
      state.asset.pair = card.dataset.pair;
      state.asset.payout = parseInt(card.dataset.payout);
      state.asset.price = parseFloat(card.dataset.price);
      
      priceData = Array(MAX_DATA_POINTS).fill(state.asset.price).map(p => p + (Math.random()-0.5)*10);
      
      els.chartMainTitle.textContent = state.asset.pair;
      els.tabBtc.querySelector('.tab-name').textContent = state.asset.pair;
      els.tabBtc.querySelector('.tab-payout').textContent = `${state.asset.payout}%`;
      
      updatePayoutUI();
      els.assetModal.classList.remove('active');
    });
  });

  // Controles Panel Trading
  function formatTime(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  els.btnTimeSub.addEventListener('click', () => { state.trade.seconds = Math.max(15, state.trade.seconds - 15); els.tradeTimeValue.textContent = formatTime(state.trade.seconds); });
  els.btnTimeAdd.addEventListener('click', () => { state.trade.seconds += 15; els.tradeTimeValue.textContent = formatTime(state.trade.seconds); });

  function updatePayoutUI() {
    const profit = state.trade.amount * (state.asset.payout / 100);
    const total = state.trade.amount + profit;
    const txt = `+$${total.toFixed(2)}`;
    
    els.payoutPercentText.textContent = `${state.asset.payout}%`;
    els.payoutAmountText.textContent = txt;
    els.callProfitTag.textContent = txt;
    els.putProfitTag.textContent = txt;
  }

  els.tradeAmountInput.addEventListener('input', (e) => {
    state.trade.amount = parseFloat(e.target.value) || 0;
    updatePayoutUI();
  });
  
  els.btnAmountSub.addEventListener('click', () => {
    state.trade.amount = Math.max(1, state.trade.amount - 10);
    els.tradeAmountInput.value = state.trade.amount;
    updatePayoutUI();
  });
  
  els.btnAmountAdd.addEventListener('click', () => {
    state.trade.amount += 10;
    els.tradeAmountInput.value = state.trade.amount;
    updatePayoutUI();
  });

  els.quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.trade.amount = parseInt(btn.dataset.val);
      els.tradeAmountInput.value = state.trade.amount;
      updatePayoutUI();
    });
  });

  function openTrade(direction) {
    const currentBal = state.isDemo ? state.balances.demo : state.balances.real;
    if (state.trade.amount > currentBal || state.trade.amount <= 0) {
      alert("Fondos insuficientes o monto inválido.");
      return;
    }

    if (state.isDemo) state.balances.demo -= state.trade.amount;
    else state.balances.real -= state.trade.amount;
    updateBalanceUI();

    const newTrade = {
      id: Date.now(),
      asset: state.asset.pair,
      type: direction, // 
      amount: state.trade.amount,
      payout: state.asset.payout,
      entryPrice: state.asset.price,
      timeLeft: state.trade.seconds
    };

    state.activeTrades.push(newTrade);
    renderFloatingTrades();
  }

  els.btnExecuteCall.addEventListener('click', () => openTrade('call'));
  els.btnExecutePut.addEventListener('click', () => openTrade('put'));

  function processTrades() {
    state.activeTrades.forEach(t => t.timeLeft--);
    
    const finished = state.activeTrades.filter(t => t.timeLeft <= 0);
    state.activeTrades = state.activeTrades.filter(t => t.timeLeft > 0);

    finished.forEach(t => {
      let isWin = false;
      if (t.type === 'call' && state.asset.price > t.entryPrice) isWin = true;
      if (t.type === 'put' && state.asset.price < t.entryPrice) isWin = true;

      let profitNum = -t.amount;
      if (isWin) {
        const winAmount = t.amount + (t.amount * (t.payout / 100));
        profitNum = winAmount - t.amount;
        if (state.isDemo) state.balances.demo += winAmount;
        else state.balances.real += winAmount;
        updateBalanceUI();
      }

      state.history.unshift({
        ...t, exitPrice: state.asset.price, isWin, profitNum
      });
    });

    if (finished.length > 0) renderHistory();
    renderFloatingTrades();
  }

  function renderFloatingTrades() {
    els.floatingTradesBox.innerHTML = '';
    state.activeTrades.forEach(t => {
      const el = document.createElement('div');
      el.className = `trade-badge ${t.type}`;
      el.innerHTML = `
        <div style="display:flex; flex-direction:column;">
          <span>${t.asset}</span>
          <span style="font-size:0.7rem; opacity:0.7">${t.type.toUpperCase()} - $${t.amount}</span>
        </div>
        <span class="timer-pill">${formatTime(t.timeLeft)}</span>
      `;
      els.floatingTradesBox.appendChild(el);
    });
  }

  function renderHistory() {
    if (state.history.length === 0) return;
    els.miniHistoryList.innerHTML = '';
    
    state.history.slice(0, 10).forEach(h => {
      const el = document.createElement('div');
      el.className = `history-card ${h.isWin ? 'win' : 'loss'}`;
      el.innerHTML = `
        <div style="display:flex; flex-direction:column;">
          <strong>${h.asset}</strong>
          <span style="font-size:0.65rem; color:var(--color-text-muted)">In: ${h.entryPrice.toFixed(2)} | Out: ${h.exitPrice.toFixed(2)}</span>
        </div>
        <strong style="color: ${h.isWin ? 'var(--color-green)' : 'var(--color-red)'}">
          ${h.isWin ? '+' : ''}$${h.profitNum.toFixed(2)}
        </strong>
      `;
      els.miniHistoryList.appendChild(el);
    });
  }

  updateBalanceUI();
  updatePayoutUI();
});