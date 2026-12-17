function initTheme() {
    const root = document.documentElement;
    const saved = localStorage.getItem('cm-theme');
    const theme = saved === 'light' || saved === 'dark' ? saved : 'dark';
    root.setAttribute('data-theme', theme);

    const header = document.querySelector('header');
    if (header && !document.getElementById('themeToggle')) {
        const btn = document.createElement('button');
        btn.id = 'themeToggle';
        btn.className = 'theme-toggle';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Cambiar tema');
        btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        btn.innerHTML = getThemeIcon(theme);
        btn.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('cm-theme', next);
            btn.innerHTML = getThemeIcon(next);
            btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
            btn.title = next === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        });
        btn.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';

        const profile = header.querySelector('.user-profile');
        if (profile) {
            header.insertBefore(btn, profile);
        } else {
            header.appendChild(btn);
        }
    } else if (!document.getElementById('themeToggle')) {
        // Floating fallback for pages without header
        const btn = document.createElement('button');
        btn.id = 'themeToggle';
        btn.className = 'theme-toggle theme-toggle-float';
        btn.type = 'button';
        btn.setAttribute('aria-label', 'Cambiar tema');
        btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        btn.innerHTML = getThemeIcon(theme);
        btn.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        btn.addEventListener('click', () => {
            const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            root.setAttribute('data-theme', next);
            localStorage.setItem('cm-theme', next);
            btn.innerHTML = getThemeIcon(next);
            btn.setAttribute('aria-pressed', next === 'dark' ? 'true' : 'false');
            btn.title = next === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        });
        document.body.appendChild(btn);
    }
}

function getThemeIcon(theme) {
    if (theme === 'dark') {
        return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg><span class="theme-toggle-label">Claro</span>';
    }
    return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg><span class="theme-toggle-label">Oscuro</span>';
}

function initReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    items.forEach((item) => observer.observe(item));
}

function initParticles(canvasId = 'particles-bg') {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w, h, particles = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();

    const count = window.innerWidth < 700 ? 28 : 55;
    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: Math.random() * 1.8 + 0.3,
            vy: Math.random() * 0.22 + 0.04,
            vx: (Math.random() - 0.5) * 0.15,
            alpha: Math.random() * 0.35 + 0.15,
            color: Math.random() > 0.4 ? '255,159,67' : '255,210,140'
        });
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        particles.forEach((p) => {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            const a = isLight ? p.alpha * 0.55 : p.alpha;
            ctx.fillStyle = `rgba(${p.color},${a})`;
            ctx.fill();
            if (!reduceMotion) {
                p.y -= p.vy;
                p.x += p.vx;
                if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
                if (p.x < -10) p.x = w + 10;
                if (p.x > w + 10) p.x = -10;
            }
        });
        if (!reduceMotion) requestAnimationFrame(draw);
    }
    draw();

    window.addEventListener('resize', resize);
}

const COIN_IDS = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple', 'cardano', 'dogecoin', 'tether', 'usd-coin', 'tron', 'avalanche-2', 'polkadot'];

async function fetchLivePrices() {
    const ids = COIN_IDS.join(',');
    const url = `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`;

    try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('Error de red al pedir precios');
        const data = await res.json();
        updatePriceElements(data);
    } catch (err) {
        console.warn('No se pudieron traer precios en vivo:', err);
    }
}

function updatePriceElements(data) {
    Object.keys(data).forEach((id) => {
        const priceEls = document.querySelectorAll(`[data-coin-price="${id}"]`);
        const changeEls = document.querySelectorAll(`[data-coin-change="${id}"]`);
        const price = data[id].usd;
        const change = data[id].usd_24h_change;

        priceEls.forEach((priceEl) => {
            priceEl.textContent = price >= 1
                ? `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                : `$${price.toFixed(4)}`;
        });
        if (typeof change === 'number') {
            const up = change >= 0;
            changeEls.forEach((changeEl) => {
                changeEl.textContent = `${up ? '▲' : '▼'} ${Math.abs(change).toFixed(2)}%`;
                changeEl.classList.remove('up', 'down');
                changeEl.classList.add(up ? 'up' : 'down');
            });
        }
    });
}

function initLivePrices(refreshSeconds = 30) {
    if (!document.querySelector('[data-coin-price]')) return;
    fetchLivePrices();
    setInterval(fetchLivePrices, refreshSeconds * 1000);
}

function initDropdown() {
    const btn = document.getElementById('userProfileBtn');
    const menu = document.getElementById('userDropdown');
    if (!btn || !menu) return;
    if (btn.dataset.bound === 'true') return;
    btn.dataset.bound = 'true';

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = menu.classList.toggle('show');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('click', (e) => {
        if (!btn.contains(e.target)) {
            menu.classList.remove('show');
            btn.setAttribute('aria-expanded', 'false');
        }
    });
}

function initFeatureTabs() {
    const tabs = Array.from(document.querySelectorAll('.feature-tab[data-target]'));
    if (!tabs.length) return;
    const contents = Array.from(document.querySelectorAll('.feature-content'));
    const images = Array.from(document.querySelectorAll('.feature-img'));
    let current = Math.max(0, tabs.findIndex(t => t.classList.contains('active')));
    let timer;

    function activate(index) {
        tabs.forEach((t, i) => t.classList.toggle('active', i === index));
        contents.forEach((c) => c.classList.toggle('active', c.id === tabs[index].dataset.target));
        images.forEach((img) => img.classList.toggle('active', img.id === 'img-' + tabs[index].dataset.target));
        current = index;
    }

    function start() {
        clearInterval(timer);
        timer = setInterval(() => activate((current + 1) % tabs.length), 5000);
    }

    tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => { activate(i); start(); });
    });

    activate(current);
    start();
}

function initCarousel() {
    const track = document.getElementById('miniChartsTrack');
    const left = document.getElementById('btnSlideLeft');
    const right = document.getElementById('btnSlideRight');
    if (!track || !left || !right) return;
    const amount = () => Math.max(260, track.clientWidth * 0.6);
    left.addEventListener('click', () => track.scrollBy({ left: -amount(), behavior: 'smooth' }));
    right.addEventListener('click', () => track.scrollBy({ left: amount(), behavior: 'smooth' }));
}

function initMiniCharts() {
    if (typeof Chart === 'undefined') return;
    const configs = [
        { id: 'miniBtcChart', color: '#f7931a', points: [64200, 64800, 63900, 65100, 64700, 65500, 65000, 65800, 66200, 65700, 66300, 67100] },
        { id: 'miniEthChart', color: '#627eea', points: [3200, 3240, 3180, 3270, 3310, 3290, 3340, 3320, 3380, 3410, 3390, 3450] },
        { id: 'miniSolChart', color: '#14c97d', points: [142, 145, 143, 148, 151, 149, 153, 156, 154, 159, 162, 165] },
        { id: 'miniAdaChart', color: '#2f8fdf', points: [0.42, 0.43, 0.41, 0.44, 0.43, 0.45, 0.46, 0.45, 0.47, 0.48, 0.47, 0.49] }
    ];

    configs.forEach((cfg) => {
        const canvas = document.getElementById(cfg.id);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const gradient = ctx.createLinearGradient(0, 0, 0, 60);
        gradient.addColorStop(0, cfg.color + '33');
        gradient.addColorStop(1, cfg.color + '00');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: cfg.points.map((_, i) => i),
                datasets: [{
                    data: cfg.points,
                    borderColor: cfg.color,
                    backgroundColor: gradient,
                    borderWidth: 2,
                    pointRadius: 0,
                    pointHoverRadius: 0,
                    fill: true,
                    tension: 0.42
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false }, tooltip: { enabled: false } },
                scales: {
                    x: { display: false, grid: { display: false } },
                    y: { display: false, grid: { display: false } }
                },
                elements: { line: { capBezierPoints: true } },
                animation: { duration: 800 }
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initReveal();
    initParticles();
    initLivePrices();
    initDropdown();
    initFeatureTabs();
    initCarousel();
    initMiniCharts();
});

