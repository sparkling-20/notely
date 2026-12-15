const loginForm = document.getElementById('login-form');
const loginSubmit = document.getElementById('login-submit');

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    container.innerHTML = '';
    const toast = document.createElement('div');
    toast.className = `auth-toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 5000);
}

loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    if (!email || !password) {
        showToast('Enter both your email address and password.', 'error');
        return;
    }

    try {
        loginSubmit.disabled = true;
        loginSubmit.textContent = 'Logging in…';

        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Login failed.');
        }

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('token', data.token);
        storage.setItem('user', JSON.stringify(data.user));

        showToast('Login successful. Opening your workspace…');

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 700);

    } catch (error) {
        showToast(error.message || 'Unable to log in.', 'error');
        loginSubmit.disabled = false;
        loginSubmit.textContent = 'Log In';
    }
});

// Password visibility control
document.querySelectorAll('.password-toggle').forEach((button) => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = '';
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        input.focus();
    });
});
