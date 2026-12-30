function initHeader() {
    const header = document.querySelector('body > header');
    if (!header) return;

    // Ensure the main nav always exposes Comunidad after Historia
    const mainNav = header.querySelector('nav[aria-label="Navegación principal"]');
    if (mainNav && !mainNav.querySelector('a[href="comunidad.html"]')) {
        const a = document.createElement('a');
        a.href = 'comunidad.html';
        a.textContent = 'Comunidad';
        mainNav.appendChild(a);
    }

    if (header.classList.contains('top-bar')) return;

    // Group right-hand controls so the nav stays centered in a 1fr auto 1fr grid
    let actions = header.querySelector(':scope > .header-actions');
    if (!actions) {
        actions = document.createElement('div');
        actions.className = 'header-actions';
        const profile = header.querySelector(':scope > .user-profile');
        if (profile) {
            header.insertBefore(actions, profile);
        } else {
            header.appendChild(actions);
        }
    }

    const back = header.querySelector(':scope > .theme-back');
    if (back) actions.prepend(back);
    const profile = header.querySelector(':scope > .user-profile');
    if (profile) actions.appendChild(profile);

    // Highlight the current page link consistently
    const file = (location.pathname.split('/').pop() || 'Inicio.html').toLowerCase();
    const currentMap = {
        'inicio.html': 'Inicio.html',
        'contacto.html': 'contacto.html',
        'nosotros.html': 'nosotros.html',
        'historia.html': 'historia.html',
        'comunidad.html': 'comunidad.html'
    };
    const activeHref = currentMap[file];
    if (activeHref && mainNav) {
        mainNav.querySelectorAll('a').forEach((a) => {
            const href = (a.getAttribute('href') || '').split('#')[0];
            const isCurrent = href.toLowerCase() === activeHref.toLowerCase();
            a.classList.toggle('activo', isCurrent);
            if (isCurrent) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
    }
}

function initTheme() {
    const root = document.documentElement;
    const saved = localStorage.getItem('cm-theme');
    const theme = saved === 'light' || saved === 'dark' ? saved : 'light';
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

        const actions = header.querySelector('.header-actions');
        if (actions) {
            const profile = actions.querySelector('.user-profile');
            if (profile) actions.insertBefore(btn, profile);
            else actions.appendChild(btn);
        } else {
            const topRight = header.querySelector('.top-bar-right');
            const profile = header.querySelector('.user-profile');
            if (topRight) {
                const anchor = topRight.querySelector('.header-profile-btn, .btn-deposit-main');
                if (anchor) topRight.insertBefore(btn, anchor);
                else topRight.appendChild(btn);
            } else if (profile) {
                header.insertBefore(btn, profile);
            } else {
                header.appendChild(btn);
            }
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
    let canvas = document.getElementById(canvasId);
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = canvasId;
        document.body.prepend(canvas);
    }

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

/* ===== Profile characters & shared account preferences ===== */
const CM_AVATARS = [
    { id: 'ape-cool',      name: 'Mono Genial',     file: 'avatars/ape-cool.svg' },
    { id: 'ape-astronaut', name: 'Mono Astronauta', file: 'avatars/ape-astronaut.svg' },
    { id: 'fox-neon',      name: 'Zorro Neón',      file: 'avatars/fox-neon.svg' },
    { id: 'robot-friend',  name: 'Robot Amigo',     file: 'avatars/robot-friend.svg' },
    { id: 'panda-beats',   name: 'Panda Beats',     file: 'avatars/panda-beats.svg' },
    { id: 'cat-king',      name: 'Rey Gato',        file: 'avatars/cat-king.svg' },
    { id: 'bull-boss',     name: 'Toro Jefe',       file: 'avatars/bull-boss.svg' },
    { id: 'alien-chill',   name: 'Alien Chill',     file: 'avatars/alien-chill.svg' },
    { id: 'frog-hipster',  name: 'Rana Hipster',    file: 'avatars/frog-hipster.svg' },
    { id: 'wolf-rogue',    name: 'Lobo Rogue',      file: 'avatars/wolf-rogue.svg' }
];
window.CM_AVATARS = CM_AVATARS;

const CM_DEFAULT_PROFILE = {
    username: 'usuario_google',
    email: 'usuario_google@gmail.com',
    fullName: '',
    phone: '',
    country: 'Argentina',
    lang: 'es',
    bio: 'Aprendiendo a invertir con criterio y acompañado por IA.',
    avatar: 'ape-cool'
};
const CM_DEFAULT_VISUALS = {
    accent: '#ff9f43',
    particles: true,
    effects: true
};

function getCMProfile() {
    try {
        return Object.assign({}, CM_DEFAULT_PROFILE, JSON.parse(localStorage.getItem('cm-profile') || '{}'));
    } catch (e) {
        return Object.assign({}, CM_DEFAULT_PROFILE);
    }
}
function saveCMProfile(profile) {
    try { localStorage.setItem('cm-profile', JSON.stringify(profile)); } catch (e) { /* storage unavailable */ }
}
function getCMVisuals() {
    try {
        return Object.assign({}, CM_DEFAULT_VISUALS, JSON.parse(localStorage.getItem('cm-visuals') || '{}'));
    } catch (e) {
        return Object.assign({}, CM_DEFAULT_VISUALS);
    }
}
function saveCMVisuals(visuals) {
    try { localStorage.setItem('cm-visuals', JSON.stringify(visuals)); } catch (e) { /* storage unavailable */ }
}
function cmAvatarHTML(profile) {
    const item = CM_AVATARS.find(a => a.id === profile.avatar) || CM_AVATARS[0];
    return '<img class="cm-av-img" src="' + item.file + '" alt="">';
}
window.cmAvatarHTML = cmAvatarHTML;
window.getCMProfile = getCMProfile;
window.getCMVisuals = getCMVisuals;
window.saveCMProfile = saveCMProfile;
window.saveCMVisuals = saveCMVisuals;

function applyCMProfile() {
    const profile = getCMProfile();
    const nameEl = document.querySelector('header .user-name');
    const avatarEl = document.querySelector('header .user-avatar');
    if (nameEl) nameEl.textContent = profile.username || CM_DEFAULT_PROFILE.username;
    if (avatarEl) {
        avatarEl.innerHTML = cmAvatarHTML(profile);
        avatarEl.title = profile.username || CM_DEFAULT_PROFILE.username;
    }
}

function applyCMVisuals() {
    const v = getCMVisuals();
    const root = document.documentElement;
    root.classList.toggle('hide-particles', v.particles === false);
    root.classList.toggle('reduce-motion', v.effects === false);

    let accent = v.accent;
    if (!/^#[0-9a-fA-F]{6}$/.test(accent || '')) accent = CM_DEFAULT_VISUALS.accent;
    root.style.setProperty('--accent', accent);
    root.style.setProperty('--accent-hover', accent + 'dd');
    root.style.setProperty('--accent-soft', accent + '1f');
    root.style.setProperty('--accent-glow', accent + '47');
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
                const arrow = up
                    ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="18 15 12 9 6 15"/></svg>'
                    : '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
                changeEl.innerHTML = arrow + ' ' + Math.abs(change).toFixed(2) + '%';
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
    initHeader();
    initTheme();
    applyCMVisuals();
    applyCMProfile();
    initReveal();
    initParticles();
    initLivePrices();
    initDropdown();
    initFeatureTabs();
    initCarousel();
    initMiniCharts();
});

