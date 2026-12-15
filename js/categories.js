// Categories page JavaScript
const categoriesList = document.getElementById('categories-list');
const menuToggle = document.getElementById('menu-toggle');
const dashboardMenu = document.getElementById('dashboard-menu');

// Get saved login token
function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

// API request helper
async function apiRequest(url, options = {}) {
    const token = getToken();

    if (!token) {
        window.location.href = 'login.html';
        throw new Error('Please log in to continue.');
    }

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || data.error || 'Request failed.');
    }

    return data;
}

// Load categories
async function loadCategories() {
    try {
        const result = await apiRequest('/api/notes');

        const allNotes = Array.isArray(result)
            ? result
            : Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.notes)
                    ? result.notes
                    : [];

        // Filter out archived notes
        const activeNotes = allNotes.filter(note => !note.isArchived);

        // Get unique categories with note counts
        const categoryMap = {};
        
        activeNotes.forEach(note => {
            const category = note.category || 'Uncategorized';
            if (!categoryMap[category]) {
                categoryMap[category] = 0;
            }
            categoryMap[category]++;
        });

        const categories = Object.keys(categoryMap);

        if (categories.length === 0) {
            categoriesList.innerHTML = `
                <div class="empty-state">
                    <h3>No categories yet!</h3>
                    <p>Categories will appear as you create notes with different categories.</p>
                    <a href="editor.html" class="new-note-button">+ Create Your First Note</a>
                </div>
            `;
            return;
        }

        categoriesList.innerHTML = categories.map(category => `
            <div class="category-card" data-category="${escapeHTML(category)}">
                <h3>${escapeHTML(category)}</h3>
                <span class="count">${categoryMap[category]}</span>
                <p>${categoryMap[category]} ${categoryMap[category] === 1 ? 'note' : 'notes'}</p>
            </div>
        `).join('');

        // Add click handlers
        document.querySelectorAll('.category-card').forEach(card => {
            card.addEventListener('click', () => {
                const category = card.dataset.category;
                window.location.href = `dashboard.html?category=${encodeURIComponent(category)}`;
            });
        });

    } catch (error) {
        categoriesList.innerHTML = `
            <div class="empty-state">
                <h3>Error loading categories</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}

// Safely display text
function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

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
    loadCategories();
}
