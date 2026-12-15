
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('note-search');
const menuToggle = document.getElementById('menu-toggle');
const dashboardMenu = document.getElementById('dashboard-menu');

let allNotes = [];
let currentFilter = 'all';

// Get saved login token
function getToken() {
    return localStorage.getItem('token') ||
           sessionStorage.getItem('token');
}

// Toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');

    if (!container) {
        alert(message);
        return;
    }

    const title = document.getElementById('toast-title');
    const text = document.getElementById('toast-message');

    if (title && text) {
        title.textContent = type === 'error' ? 'Error' : 'Success';
        text.textContent = message;
        container.hidden = false;

        setTimeout(() => {
            container.hidden = true;
        }, 4000);

        return;
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => toast.remove(), 4000);
}

// Close toast
document.getElementById('toast-close')?.addEventListener('click', () => {
    document.getElementById('toast-container').hidden = true;
});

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

// Load notes
async function loadNotes() {
    try {
        const result = await apiRequest('/api/notes');

        allNotes = Array.isArray(result)
            ? result
            : Array.isArray(result.data)
                ? result.data
                : Array.isArray(result.notes)
                    ? result.notes
                    : [];

        displayNotes();
        updateSummary();

    } catch (error) {
        showToast(error.message, 'error');
    }
}

// Display notes
function displayNotes() {
    if (!notesContainer) return;

    const searchTerm = searchInput?.value.trim().toLowerCase() || '';

    let filteredNotes = [...allNotes];

    if (currentFilter === 'recent') {
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

        filteredNotes = filteredNotes.filter(note =>
            new Date(note.createdAt).getTime() >= sevenDaysAgo
        );
    }

    if (currentFilter === 'pinned') {
        filteredNotes = filteredNotes.filter(note => note.isPinned);
    }

    if (currentFilter === 'favourite') {
        filteredNotes = filteredNotes.filter(note => note.isFavourite);
    }

    if (currentFilter === 'archived') {
        filteredNotes = filteredNotes.filter(note => note.isArchived);
    } else if (currentFilter !== 'all') {
        filteredNotes = filteredNotes.filter(note => !note.isArchived);
    } else {
        filteredNotes = filteredNotes.filter(note => !note.isArchived);
    }

    if (searchTerm) {
        filteredNotes = filteredNotes.filter(note =>
            `${note.title} ${note.content} ${note.category || ''} ${(note.tags || []).join(' ')}`
                .toLowerCase()
                .includes(searchTerm)
        );
    }

    if (filteredNotes.length === 0) {
        notesContainer.innerHTML = `
            <p class="empty-state">
                No notes found. Create a note to get started!
            </p>
        `;
        return;
    }

    notesContainer.innerHTML = filteredNotes.map(note => `
        <article class="note-card" data-id="${escapeHTML(note._id)}">
            <div class="note-card-header">
                <h3>${escapeHTML(note.title)}</h3>
                <span>${note.isPinned ? '📌' : ''}</span>
            </div>

            <p>${escapeHTML(note.content)}</p>

            <small>
                ${escapeHTML(note.category || 'Uncategorised')}
            </small>

            <div class="note-tags">
                ${(note.tags || []).map(tag =>
                    `<span>${escapeHTML(tag)}</span>`
                ).join(' ')}
            </div>

            <div class="note-actions">
                <button type="button" data-action="edit">Edit</button>
                <button type="button" data-action="pin">
                    ${note.isPinned ? 'Unpin' : 'Pin'}
                </button>
                <button type="button" data-action="favourite">
                    ${note.isFavourite ? 'Unfavourite' : 'Favourite'}
                </button>
                <button type="button" data-action="archive">
                    ${note.isArchived ? 'Unarchive' : 'Archive'}
                </button>
                <button type="button" data-action="duplicate">Duplicate</button>
                <button type="button" data-action="delete">Delete</button>
            </div>
        </article>
    `).join('');
}

// Safely display text supplied by the API
function escapeHTML(value = '') {
    return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[character]);
}

// Update dashboard summary
function updateSummary() {
    const activeNotes = allNotes.filter(note => !note.isArchived);
    const totalAllNotes = allNotes.length; // Total including archived

    const totalNotes = document.getElementById('total-notes');
    const recentNotes = document.getElementById('recent-notes-count');
    const totalCategories = document.getElementById('total-categories');

    if (totalNotes) {
        // Show total notes including archived
        totalNotes.textContent = totalAllNotes;
    }

    if (recentNotes) {
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

        recentNotes.textContent = activeNotes.filter(note =>
            new Date(note.createdAt).getTime() >= sevenDaysAgo
        ).length;
    }

    if (totalCategories) {
        const categories = new Set(
            activeNotes.map(note => note.category).filter(Boolean)
        );

        totalCategories.textContent = categories.size;
    }

    const categoriesContainer = document.getElementById('categories-container');

    if (categoriesContainer) {
        const categories = [...new Set(
            activeNotes.map(note => note.category).filter(Boolean)
        )];

        categoriesContainer.innerHTML = categories.length
            ? categories.map(category =>
                `<span>${escapeHTML(category)}</span>`
              ).join(' ')
            : '<p>No categories yet.</p>';
    }

    const statisticsContainer = document.getElementById('statistics-container');

    if (statisticsContainer) {
        const pinned = activeNotes.filter(note => note.isPinned).length;
        const favourite = activeNotes.filter(note => note.isFavourite).length;

        statisticsContainer.innerHTML = `
            <p>Total active notes: ${activeNotes.length}</p>
            <p>Pinned notes: ${pinned}</p>
            <p>Favourite notes: ${favourite}</p>
        `;
    }
}

// Search notes
searchInput?.addEventListener('input', displayNotes);

// Dashboard menu
menuToggle?.addEventListener('click', () => {
    const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';

    menuToggle.setAttribute('aria-expanded', String(!isExpanded));

    if (dashboardMenu) {
        dashboardMenu.hidden = isExpanded;
    }
});

// Handle menu navigation clicks
dashboardMenu?.addEventListener('click', event => {
    const link = event.target.closest('a');
    
    if (!link) return;

    // Check if it's a filter link
    const filter = link.dataset.filter;
    if (filter) {
        event.preventDefault();
        currentFilter = filter;
        displayNotes();

        // Scroll to notes section
        const notesSection = document.getElementById('notes');
        if (notesSection) {
            notesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }

        dashboardMenu.hidden = true;
        menuToggle?.setAttribute('aria-expanded', 'false');
    } else {
        // For other links, let them navigate normally
        dashboardMenu.hidden = true;
        menuToggle?.setAttribute('aria-expanded', 'false');
    }
});

// Handle hash navigation on page load
function handleHashNavigation() {
    const hash = window.location.hash;
    
    if (hash === '#notes') {
        const notesSection = document.getElementById('notes');
        if (notesSection) {
            setTimeout(() => {
                notesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    } else if (hash === '#categories') {
        const categoriesSection = document.getElementById('categories');
        if (categoriesSection) {
            categoriesSection.style.display = 'block';
            setTimeout(() => {
                categoriesSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    } else if (hash === '#account') {
        const accountSection = document.getElementById('account');
        if (accountSection) {
            accountSection.style.display = 'block';
            setTimeout(() => {
                accountSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    } else if (hash === '#settings') {
        const settingsSection = document.getElementById('settings');
        if (settingsSection) {
            settingsSection.style.display = 'block';
            setTimeout(() => {
                settingsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    }
}

// Handle hash changes
window.addEventListener('hashchange', handleHashNavigation);

// Note actions
notesContainer?.addEventListener('click', async event => {
    const button = event.target.closest('[data-action]');

    if (!button) return;

    const card = button.closest('[data-id]');
    const noteId = card?.dataset.id;
    const action = button.dataset.action;

    if (!noteId) return;

    const note = allNotes.find(item => item._id === noteId);

    if (!note) return;

    try {
        if (action === 'edit') {
            window.location.href = `editor.html?id=${encodeURIComponent(noteId)}`;
            return;
        }

        if (action === 'delete') {
            if (!confirm('Are you sure you want to delete this note?')) {
                return;
            }

            await apiRequest(`/api/notes/${noteId}`, {
                method: 'DELETE'
            });

            showToast('Note deleted successfully!');
        }

        if (action === 'pin') {
            await apiRequest(`/api/notes/${noteId}/${note.isPinned ? 'unpin' : 'pin'}`, {
                method: 'PATCH'
            });

            showToast(note.isPinned ? 'Note unpinned.' : 'Note pinned.');
        }

        if (action === 'favourite') {
            await apiRequest(`/api/notes/${noteId}/${note.isFavourite ? 'unfavourite' : 'favourite'}`, {
                method: 'PATCH'
            });

            showToast(note.isFavourite ? 'Removed from favourites.' : 'Added to favourites.');
        }

        if (action === 'archive') {
            await apiRequest(`/api/notes/${noteId}/${note.isArchived ? 'unarchive' : 'archive'}`, {
                method: 'PATCH'
            });

            showToast(note.isArchived ? 'Note restored from archive.' : 'Note archived successfully.');
            
            // Reload notes to reflect the change
            await loadNotes();
            return; // Exit early to prevent duplicate reload
        }

        if (action === 'duplicate') {
            await apiRequest(`/api/notes/${noteId}/duplicate`, {
                method: 'POST'
            });

            showToast('Note duplicated successfully!');
            await loadNotes();
            return;
        }

        if (action === 'delete') {
            // Delete without extra reload
            await loadNotes();
            return;
        }

        await loadNotes();

    } catch (error) {
        showToast(error.message, 'error');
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

// Start dashboard
if (!getToken()) {
    window.location.href = 'login.html';
} else {
    loadNotes();
    // Handle hash navigation after notes are loaded
    setTimeout(handleHashNavigation, 500);
}
