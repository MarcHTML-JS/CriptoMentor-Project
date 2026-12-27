/* ===== Configuración de Cuenta · CriptoMentor ===== */
document.addEventListener('DOMContentLoaded', () => {
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => Array.from(document.querySelectorAll(sel));
    const AVATARS = window.CM_AVATARS || [];
    const DEFAULT_PROFILE = {
        username: 'usuario_google',
        email: 'usuario_google@gmail.com',
        fullName: '',
        phone: '',
        country: 'Argentina',
        lang: 'es',
        bio: 'Aprendiendo a invertir con criterio y acompañado por IA.',
        avatar: 'ape-cool'
    };
    const DEFAULT_SETTINGS = {
        twoFactor: false,
        loginAlerts: true,
        recoveryEmail: 'usuario_google@gmail.com',
        quietFrom: '22:00',
        quietTo: '08:00',
        visibility: 'publico',
        portfolio: true,
        trades: false,
        mentions: true,
        analytics: true,
        currency: 'USD',
        chart: 'area',
        risk: 'moderado',
        favorites: ['BTC', 'ETH', 'SOL'],
        notifications: { price: true, ai: true, chat: true, weekly: false, news: false }
    };

    function load(key, defaults) {
        try {
            return Object.assign({}, defaults, JSON.parse(localStorage.getItem(key) || '{}'));
        } catch (e) {
            return Object.assign({}, defaults);
        }
    }
    function store(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage unavailable */ }
    }

    let profile = window.getCMProfile();
    let visuals = window.getCMVisuals();
    let settings = load('cm-settings', DEFAULT_SETTINGS);
    settings.notifications = Object.assign({}, DEFAULT_SETTINGS.notifications, settings.notifications || {});

    /* ---------- Toast ---------- */
    const toast = $('#toast');
    const toastText = $('#toastText');
    let toastTimer;
    function showToast(message) {
        if (!toast || !toastText) return;
        toastText.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
    }

    /* ---------- Tabs ---------- */
    const tabs = $$('.settings-tab');
    const panels = $$('.settings-panel');
    function activateTab(name) {
        tabs.forEach((tab) => {
            const on = tab.dataset.panel === name;
            tab.classList.toggle('active', on);
            tab.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panels.forEach((panel) => panel.classList.toggle('active', panel.id === 'panel-' + name));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activateTab(tab.dataset.panel));
        tab.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
                e.preventDefault();
                tabs[(index + 1) % tabs.length].focus();
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
                e.preventDefault();
                tabs[(index - 1 + tabs.length) % tabs.length].focus();
            }
        });
    });

    /* ---------- Avatar picker menu ---------- */
    const picker = $('#avatarPicker');
    const pickerGrid = $('#pickerGrid');
    function closePicker() { if (picker) picker.hidden = true; }
    function renderPicker() {
        if (!pickerGrid) return;
        pickerGrid.innerHTML = AVATARS.map((a, i) => {
            const selected = profile.avatar === a.id;
            return '<button type="button" role="option" aria-selected="' + (selected ? 'true' : 'false') + '" class="picker-option' + (selected ? ' selected' : '') + '" data-avatar="' + a.id + '" title="' + a.name + '" style="animation-delay:' + (i * 0.02).toFixed(3) + 's">' +
                '<span class="picker-check"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg></span>' +
                '<span class="picker-tile"><img src="' + a.file + '" alt="' + a.name + '" loading="lazy"></span>' +
                '<span class="picker-name">' + a.name + '</span>' +
                '</button>';
        }).join('');
        pickerGrid.querySelectorAll('.picker-option').forEach((btn) => {
            btn.addEventListener('click', () => chooseAvatar(btn.dataset.avatar));
        });
    }
    function openPicker() {
        renderPicker();
        if (picker) picker.hidden = false;
    }
    function chooseAvatar(id) {
        const item = AVATARS.find((a) => a.id === id);
        if (!item) return;
        profile.avatar = id;
        window.saveCMProfile(profile);
        updateProfileDisplay();
        renderPicker();
        closePicker();
        showToast('Foto «' + item.name + '» aplicada en todo el sitio.');
    }
    $('#changePhotoBtn')?.addEventListener('click', openPicker);
    $('#pickerClose')?.addEventListener('click', closePicker);
    picker?.addEventListener('click', (e) => { if (e.target === picker) closePicker(); });

    function updateProfileDisplay() {
        const name = profile.username || DEFAULT_PROFILE.username;
        const email = profile.email || DEFAULT_PROFILE.email;
        const bio = profile.bio || '';
        if ($('#avatarPreview')) $('#avatarPreview').innerHTML = window.cmAvatarHTML(profile);
        if ($('#sideAvatar')) $('#sideAvatar').innerHTML = window.cmAvatarHTML(profile);
        if ($('#previewName')) $('#previewName').textContent = name;
        if ($('#sideName')) $('#sideName').textContent = name;
        if ($('#previewEmail')) $('#previewEmail').textContent = email;
        if ($('#previewBio')) $('#previewBio').textContent = bio || 'Sin biografía todavía.';
        if ($('#recoveryEmailText')) $('#recoveryEmailText').textContent = settings.recoveryEmail || email;
        const headerName = document.querySelector('header .user-name');
        const headerAvatar = document.querySelector('header .user-avatar');
        if (headerName) headerName.textContent = name;
        if (headerAvatar) {
            headerAvatar.innerHTML = window.cmAvatarHTML(profile);
            headerAvatar.title = name;
        }
        if ($('#bioCount')) $('#bioCount').textContent = String(bio.length);
    }

    /* ---------- Profile form ---------- */
    const fields = {
        username: $('#usernameInput'),
        email: $('#emailInput'),
        fullName: $('#fullNameInput'),
        phone: $('#phoneInput'),
        country: $('#countryInput'),
        lang: $('#langInput'),
        bio: $('#bioInput')
    };
    function fillForm() {
        Object.keys(fields).forEach((k) => {
            if (fields[k]) fields[k].value = profile[k] != null ? profile[k] : '';
        });
        if ($('#bioCount')) $('#bioCount').textContent = String(profile.bio.length);
    }
    Object.keys(fields).forEach((k) => {
        const el = fields[k];
        if (!el) return;
        el.addEventListener('input', () => {
            profile[k] = el.value;
            if (k === 'bio' && $('#bioCount')) $('#bioCount').textContent = String(el.value.length);
            if (k === 'username' || k === 'email' || k === 'bio') updateProfileDisplay();
        });
    });

    $('#saveBtn')?.addEventListener('click', () => {
        const username = (fields.username?.value || '').trim();
        const email = (fields.email?.value || '').trim();
        if (username.length < 3) { showToast('El nombre de usuario debe tener al menos 3 caracteres.'); fields.username?.focus(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showToast('Ingresá un correo electrónico válido.'); fields.email?.focus(); return; }
        profile = Object.assign({}, profile, {
            username, email,
            fullName: (fields.fullName?.value || '').trim(),
            phone: (fields.phone?.value || '').trim(),
            country: fields.country?.value || 'Argentina',
            lang: fields.lang?.value || 'es',
            bio: (fields.bio?.value || '').trim()
        });
        window.saveCMProfile(profile);
        updateProfileDisplay();
        fillForm();
        showToast('Cambios guardados correctamente.');
    });

    $('#resetBtn')?.addEventListener('click', () => {
        profile = window.getCMProfile();
        visuals = window.getCMVisuals();
        settings = load('cm-settings', DEFAULT_SETTINGS);
        settings.notifications = Object.assign({}, DEFAULT_SETTINGS.notifications, settings.notifications || {});
        fillForm();
        syncControls();
        updateProfileDisplay();
        showToast('Se restauraron los últimos cambios guardados.');
    });

    /* ---------- Appearance ---------- */
    const themeColorMeta = $('meta[name="theme-color"]');
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('cm-theme', theme);
        if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'light' ? '#f7f8fa' : '#0f1115');
        const toggle = document.getElementById('themeToggle');
        if (toggle && typeof getThemeIcon === 'function') {
            toggle.innerHTML = getThemeIcon(theme);
            toggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
            toggle.title = theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro';
        }
        syncThemeCards();
    }
    function syncThemeCards() {
        const current = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
        $$('.theme-card').forEach((c) => c.classList.toggle('selected', c.dataset.themeChoice === current));
    }
    $$('.theme-card').forEach((card) => {
        card.addEventListener('click', () => {
            setTheme(card.dataset.themeChoice);
            showToast(card.dataset.themeChoice === 'light' ? 'Modo claro activado.' : 'Modo oscuro activado.');
        });
    });
    $$('.swatch').forEach((sw) => {
        sw.addEventListener('click', () => {
            visuals.accent = sw.dataset.accent;
            window.saveCMVisuals(visuals);
            window.applyCMVisuals();
            syncControls();
            showToast('Color de acento actualizado.');
        });
    });
    const visualToggles = [
        ['#particlesToggle', 'particles'],
        ['#effectsToggle', 'effects']
    ];
    visualToggles.forEach(([sel, key]) => {
        $(sel)?.addEventListener('change', (e) => {
            visuals[key] = e.target.checked;
            window.saveCMVisuals(visuals);
            window.applyCMVisuals();
            showToast('Preferencia visual guardada.');
        });
    });

    /* ---------- Security ---------- */
    const newPwd = $('#newPwd');
    const confirmPwd = $('#confirmPwd');
    function updateStrength() {
        const val = newPwd ? newPwd.value : '';
        const fill = $('#strengthFill');
        const label = $('#strengthLabel');
        if (!fill || !label) return;
        let score = 0;
        if (val.length >= 8) score++;
        if (/[A-Z]/.test(val)) score++;
        if (/[0-9]/.test(val)) score++;
        if (/[^A-Za-z0-9]/.test(val)) score++;
        const colors = ['#ff6b6b', '#ff9f43', '#ffd28c', '#35d07f'];
        const labels = ['Muy débil', 'Débil', 'Aceptable', 'Fuerte'];
        fill.style.width = val ? (score + 1) * 25 + '%' : '0';
        fill.style.background = colors[Math.max(0, score - 1)];
        label.textContent = val ? labels[Math.max(0, score - 1)] : 'Sin ingresar';
        label.style.color = val ? colors[Math.max(0, score - 1)] : '';
    }
    newPwd?.addEventListener('input', updateStrength);
    $('#passwordForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!newPwd || newPwd.value.length < 8) { showToast('La nueva contraseña debe tener al menos 8 caracteres.'); return; }
        if (confirmPwd && newPwd.value !== confirmPwd.value) { showToast('Las contraseñas no coinciden.'); return; }
        e.target.reset();
        updateStrength();
        showToast('Modo demostración: contraseña validada. Conectá un backend para aplicarla.');
    });

    $('#twoFactorToggle')?.addEventListener('change', (e) => {
        settings.twoFactor = e.target.checked;
        store('cm-settings', settings);
        showToast(e.target.checked ? 'Verificación en dos pasos activada (demo).' : 'Verificación en dos pasos desactivada.');
    });
    $('#loginAlertsToggle')?.addEventListener('change', (e) => {
        settings.loginAlerts = e.target.checked;
        store('cm-settings', settings);
        showToast('Preferencia de alertas guardada.');
    });
    $('#editRecoveryBtn')?.addEventListener('click', () => {
        const textEl = $('#recoveryEmailText');
        if (!textEl) return;
        const input = document.createElement('input');
        input.type = 'email';
        input.value = settings.recoveryEmail || profile.email;
        input.style.cssText = 'max-width:240px;padding:.35rem .6rem;font-size:.78rem;margin-top:.35rem;border-radius:8px;border:1px solid var(--border-strong);background:var(--input-bg);color:var(--text);';
        textEl.replaceWith(input);
        input.focus();
        const finish = (save) => {
            const val = input.value.trim();
            if (save && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
                settings.recoveryEmail = val;
                store('cm-settings', settings);
                showToast('Correo de recuperación actualizado.');
            }
            const newText = document.createElement('p');
            newText.id = 'recoveryEmailText';
            newText.textContent = settings.recoveryEmail || profile.email;
            input.replaceWith(newText);
        };
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') { e.preventDefault(); finish(true); }
            if (e.key === 'Escape') finish(false);
        });
        input.addEventListener('blur', () => finish(true));
    });
    $$('.session-close').forEach((btn) => {
        btn.addEventListener('click', () => showToast('Sesión de ' + btn.dataset.session + ' cerrada (demo).'));
    });
    $('#closeAllSessionsBtn')?.addEventListener('click', () => {
        showToast('Se cerraron las demás sesiones (demo).');
    });

    /* ---------- Notifications & Privacy & Preferences ---------- */
    const settingSwitches = [
        ['#notifPrice', 'notifications', 'price'],
        ['#notifAI', 'notifications', 'ai'],
        ['#notifChat', 'notifications', 'chat'],
        ['#notifWeekly', 'notifications', 'weekly'],
        ['#notifNews', 'notifications', 'news'],
        ['#privPortfolio', 'portfolio'],
        ['#privTrades', 'trades'],
        ['#privMentions', 'mentions'],
        ['#privAnalytics', 'analytics']
    ];
    settingSwitches.forEach(([sel, group, key]) => {
        $(sel)?.addEventListener('change', (e) => {
            if (key) settings[group][key] = e.target.checked;
            else settings[group] = e.target.checked;
            store('cm-settings', settings);
            showToast('Preferencia guardada.');
        });
    });
    $('#quietFrom')?.addEventListener('change', (e) => { settings.quietFrom = e.target.value; store('cm-settings', settings); });
    $('#quietTo')?.addEventListener('change', (e) => { settings.quietTo = e.target.value; store('cm-settings', settings); });
    const VISIBILITY_HELP = {
        publico: 'Tu perfil, avatar y actividad son visibles para cualquier persona en CriptoMentor.',
        amigos: 'Solo las personas de tu lista de contactos pueden ver tu perfil y actividad.',
        privado: 'Tu perfil y actividad permanecen ocultos para el resto de la comunidad.'
    };
    function updateVisibilityHelp(value) {
        const help = $('#visibilityHelp');
        if (help) help.textContent = VISIBILITY_HELP[value] || VISIBILITY_HELP.publico;
    }
    $$('#visibilityOptions button').forEach((btn) => {
        btn.addEventListener('click', () => {
            settings.visibility = btn.dataset.visibility;
            store('cm-settings', settings);
            $$('#visibilityOptions button').forEach((b) => b.classList.toggle('active', b === btn));
            updateVisibilityHelp(settings.visibility);
            showToast('Visibilidad del perfil: ' + (btn.dataset.label || 'Público') + '.');
        });
    });
    $$('#riskCards button').forEach((btn) => {
        btn.addEventListener('click', () => {
            settings.risk = btn.dataset.risk;
            store('cm-settings', settings);
            $$('#riskCards button').forEach((b) => b.classList.toggle('active', b === btn));
            showToast('Perfil de riesgo actualizado.');
        });
    });
    $$('.asset-chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            const asset = chip.dataset.asset;
            const list = settings.favorites || [];
            settings.favorites = list.includes(asset) ? list.filter((x) => x !== asset) : list.concat(asset);
            chip.classList.toggle('active', settings.favorites.includes(asset));
            store('cm-settings', settings);
        });
    });
    $('#currencyInput')?.addEventListener('change', (e) => { settings.currency = e.target.value; store('cm-settings', settings); showToast('Moneda principal: ' + e.target.value + '.'); });
    $('#chartInput')?.addEventListener('change', (e) => { settings.chart = e.target.value; store('cm-settings', settings); });

    $('#exportDataBtn')?.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify({ profile, visuals, settings }, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'criptomentor-mis-datos.json';
        a.click();
        URL.revokeObjectURL(url);
        showToast('Descarga de datos iniciada.');
    });

    /* ---------- Modal ---------- */
    const modal = $('#confirmModal');
    function closeModal() { if (modal) modal.hidden = true; }
    $('#deleteAccountBtn')?.addEventListener('click', () => { if (modal) modal.hidden = false; });
    $('#modalCancel')?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeModal(); closePicker(); } });
    $('#modalConfirm')?.addEventListener('click', () => {
        closeModal();
        ['cm-profile', 'cm-visuals', 'cm-settings'].forEach((k) => localStorage.removeItem(k));
        profile = Object.assign({}, DEFAULT_PROFILE);
        visuals = { accent: '#ff9f43', particles: true, effects: true };
        settings = Object.assign({}, DEFAULT_SETTINGS, { notifications: Object.assign({}, DEFAULT_SETTINGS.notifications) });
        window.saveCMProfile(profile);
        window.saveCMVisuals(visuals);
        store('cm-settings', settings);
        window.applyCMVisuals();
        fillForm();
        syncControls();
        updateProfileDisplay();
        showToast('Datos de demostración restablecidos.');
    });

    /* ---------- Initial sync ---------- */
    function syncControls() {
        syncThemeCards();
        $$('.swatch').forEach((s) => s.classList.toggle('selected', s.dataset.accent.toLowerCase() === (visuals.accent || '').toLowerCase()));
        $('#particlesToggle') && ($('#particlesToggle').checked = visuals.particles !== false);
        $('#effectsToggle') && ($('#effectsToggle').checked = visuals.effects !== false);
        $('#twoFactorToggle') && ($('#twoFactorToggle').checked = !!settings.twoFactor);
        $('#loginAlertsToggle') && ($('#loginAlertsToggle').checked = settings.loginAlerts !== false);
        $('#notifPrice') && ($('#notifPrice').checked = settings.notifications.price !== false);
        $('#notifAI') && ($('#notifAI').checked = settings.notifications.ai !== false);
        $('#notifChat') && ($('#notifChat').checked = settings.notifications.chat !== false);
        $('#notifWeekly') && ($('#notifWeekly').checked = !!settings.notifications.weekly);
        $('#notifNews') && ($('#notifNews').checked = !!settings.notifications.news);
        $('#privPortfolio') && ($('#privPortfolio').checked = settings.portfolio !== false);
        $('#privTrades') && ($('#privTrades').checked = !!settings.trades);
        $('#privMentions') && ($('#privMentions').checked = settings.mentions !== false);
        $('#privAnalytics') && ($('#privAnalytics').checked = settings.analytics !== false);
        $('#quietFrom') && ($('#quietFrom').value = settings.quietFrom || '22:00');
        $('#quietTo') && ($('#quietTo').value = settings.quietTo || '08:00');
        $('#currencyInput') && ($('#currencyInput').value = settings.currency || 'USD');
        $('#chartInput') && ($('#chartInput').value = settings.chart || 'area');
        $$('#visibilityOptions button').forEach((b) => b.classList.toggle('active', b.dataset.visibility === settings.visibility));
        updateVisibilityHelp(settings.visibility);
        $$('#riskCards button').forEach((b) => b.classList.toggle('active', b.dataset.risk === settings.risk));
        $$('.asset-chip').forEach((c) => c.classList.toggle('active', (settings.favorites || []).includes(c.dataset.asset)));
    }

    fillForm();
    syncControls();
    updateProfileDisplay();
});
