// Settings page JavaScript
const menuToggle = document.getElementById('menu-toggle');
const dashboardMenu = document.getElementById('dashboard-menu');

// Get saved login token
function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

// Load saved settings
function loadSettings() {
    const settings = JSON.parse(localStorage.getItem('settings') || '{}');

    // Theme
    const theme = settings.theme || 'light';
    document.getElementById('theme-select').value = theme;

    // Font size
    const fontSize = settings.fontSize || 'medium';
    document.getElementById('font-size-select').value = fontSize;

    // Notifications
    const notificationsEnabled = settings.notificationsEnabled !== false;
    document.getElementById('notifications-enabled').checked = notificationsEnabled;

    const emailNotifications = settings.emailNotifications || false;
    document.getElementById('email-notifications').checked = emailNotifications;

    // Editor preferences
    const autoSave = settings.autoSave !== false;
    document.getElementById('auto-save').checked = autoSave;

    const spellCheck = settings.spellCheck !== false;
    document.getElementById('spell-check').checked = spellCheck;

    // Security
    const twoFactor = settings.twoFactor || false;
    document.getElementById('two-factor').checked = twoFactor;
}

// Save settings
function saveSettings() {
    const settings = {
        theme: document.getElementById('theme-select').value,
        fontSize: document.getElementById('font-size-select').value,
        notificationsEnabled: document.getElementById('notifications-enabled').checked,
        emailNotifications: document.getElementById('email-notifications').checked,
        autoSave: document.getElementById('auto-save').checked,
        spellCheck: document.getElementById('spell-check').checked,
        twoFactor: document.getElementById('two-factor').checked
    };

    localStorage.setItem('settings', JSON.stringify(settings));
    
    alert('Settings saved successfully!');
}

// Reset settings
function resetSettings() {
    if (confirm('Are you sure you want to reset all settings to default?')) {
        localStorage.removeItem('settings');
        loadSettings();
        alert('Settings reset to defaults!');
    }
}

// Save settings button
document.getElementById('save-settings-btn')?.addEventListener('click', saveSettings);

// Reset settings button
document.getElementById('reset-settings-btn')?.addEventListener('click', resetSettings);

// Theme change handler
document.getElementById('theme-select')?.addEventListener('change', (e) => {
    const theme = e.target.value;
    // Apply theme immediately (can be enhanced)
    document.body.dataset.theme = theme;
});

// Font size change handler
document.getElementById('font-size-select')?.addEventListener('change', (e) => {
    const fontSize = e.target.value;
    // Apply font size immediately (can be enhanced)
    document.body.dataset.fontSize = fontSize;
});

// Dashboard menu toggle
menuToggle?.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!isExpanded));
    if (dashboardMenu) {
        dashboardMenu.hidden = isExpanded;
    }
});

// Logout
document.getElementById('logout-button')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    window.location.href = 'login.html';
});

// Initialize
if (!getToken()) {
    window.location.href = 'login.html';
} else {
    loadSettings();
}
