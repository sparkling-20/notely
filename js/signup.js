const signupForm = document.getElementById('signup-form');
const signupSubmit = document.getElementById('signup-submit');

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

signupForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (name.length < 2) {
        showToast('Please enter at least two characters for your name.', 'error');
        document.getElementById('name').focus();
        return;
    }

    if (password.length < 6) {
        showToast('Your password must contain at least 6 characters.', 'error');
        document.getElementById('password').focus();
        return;
    }

    if (password !== confirmPassword) {
        showToast('Passwords do not match.', 'error');
        document.getElementById('confirmPassword').focus();
        return;
    }

    try {
        signupSubmit.disabled = true;
        signupSubmit.textContent = 'Creating account…';

        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || data.error || 'Registration failed.');
        }

        showToast('Account created successfully. Signing you in…');

        setTimeout(() => {
            window.location.href = 'login.html';
        }, 900);

    } catch (error) {
        showToast(error.message || 'Unable to create account.', 'error');
        signupSubmit.disabled = false;
        signupSubmit.textContent = 'Create account';
    }
});

// Password visibility controls
document.querySelectorAll('.password-toggle').forEach((button) => {
    button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.target);
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        button.textContent = show ? 'Hide' : 'Show';
        button.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        input.focus();
    });
});
