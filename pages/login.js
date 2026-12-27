document.addEventListener('DOMContentLoaded', () => {
    const pwdInput = document.getElementById('passwordInput');
    const togglePwd = document.getElementById('togglePwd');
    const eyeIcon = document.getElementById('eyeIcon');
    const form = document.getElementById('loginForm');
    const status = document.getElementById('loginStatus');

    if (pwdInput && togglePwd && eyeIcon) {
        togglePwd.addEventListener('click', () => {
            const show = pwdInput.type === 'password';
            pwdInput.type = show ? 'text' : 'password';
            togglePwd.setAttribute('aria-label', show ? 'Ocultar contraseña' : 'Mostrar contraseña');
            eyeIcon.innerHTML = show
                ? '<path d="M17.94 17.94A10 10 0 0 1 12 20c-6.4 0-10-8-10-8a18.5 18.5 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.4 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>'
                : '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>';
        });
    }

    function showStatus(msg) {
        if (!status) return;
        status.textContent = msg;
        status.classList.add('show');
        status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    document.querySelectorAll('.social-btn[data-provider]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const provider = btn.dataset.provider;
            if (provider === 'Cuenta demo') {
                window.location.href = 'Inicio.html';
                return;
            }
            showStatus(`Conexión con ${provider} lista para configurar. Agregá tus credenciales de OAuth para habilitar el ingreso real.`);
        });
    });

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            showStatus('Modo demostración: el formulario validó tus datos. Conectá un backend de autenticación para habilitar el acceso real.');
        });
    }
});
