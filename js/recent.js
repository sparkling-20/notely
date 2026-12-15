// Recent Notes page JavaScript
const notesContainer = document.getElementById('notes-container');
const searchInput = document.getElementById('note-search');
const notesCount = document.getElementById('notes-count');
const menuToggle = document.getElementById('menu-toggle');
const dashboardMenu = document.getElementById('dashboard-menu');

let allNotes = [];

// Get saved login token
function getToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

// Toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const title = document.getElementById('toast-title');
    const text = document.getElementById('toast-message');

    if (title && text) {
        title.textContent = type === 'error' ? 'Error' : 'Success';
        text.textContent = message;
        container.hidden = false;

        setTimeout(() => {
            container.hidden = true;
        }, 4000);
    }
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

// Load recent notes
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

    } catch (error) {
        showToast(error.message, 'error');
        notesContainer.innerHTML = `
            <div class="empty-state">
                <h3>Error loading notes</h3>
                <p>${escapeHTML(error.message)}</p>
            </div>
        `;
    }
}

// Display recent notes
function displayNotes() {
    if (!notesContainer) return;

    const searchTerm = searchInput?.value.trim().toLowerCase() || '';
    const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);

    // Filter recent notes (not archived, within last 7 days)
    let filteredNotes = allNotes.filter(note => 
        !note.isArchived && 
        new Date(note.createdAt).getTime() >= sevenDaysAgo
    );

    // Apply search
    if (searchTerm) {
        filteredNotes = filteredNotes.filter(note =>
            `${note.title} ${note.content} ${note.category || ''} ${(note.tags || []).join(' ')}`
                .toLowerCase()
                .includes(searchTerm)
        );
    }

    // Sort by date (newest first)
    filteredNotes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Update count
    if (notesCount) {
        notesCount.textContent = `${filteredNotes.length} ${filteredNotes.length === 1 ? 'note' : 'notes'} in the last 7 days`;
    }

    if (filteredNotes.length === 0) {
        notesContainer.innerHTML = `
            <div class="empty-state">
                <h3>No recent notes</h3>
                <p>${searchTerm ? 'Try a different search term.' : 'You haven\'t created any notes in the last 7 days.'}</p>
                <a href="editor.html" class="new-note-button">+ Create a Note</a>
            </div>
        `;
        return;
    }

    notesContainer.innerHTML = filteredNotes.map(note => {
        const createdDate = new Date(note.createdAt);
        const timeAgo = getTimeAgo(createdDate);

        return `
        <article class="note-card" data-id="${escapeHTML(note._id)}">
            <div class="note-card-header">
                <h3>${escapeHTML(note.title)}</h3>
                <span>${note.isPinned ? '📌' : ''}</span>
            </div>

            <p>${escapeHTML(note.content.substring(0, 150))}${note.content.length > 150 ? '...' : ''}</p>

            <small>
                ${escapeHTML(note.category || 'Uncategorised')} • ${timeAgo}
            </small>

            <div class="note-tags">
                ${(note.tags || []).map(tag =>
                    `<span>${escapeHTML(tag)}</span>`
                ).join('')}
            </div>

            <div class="note-actions">
                <button type="button" data-action="edit">Edit</button>
                <button type="button" data-action="pin">
                    ${note.isPinned ? 'Unpin' : 'Pin'}
                </button>
                <button type="button" data-action="favourite">
                    ${note.isFavourite ? 'Unfavourite' : 'Favourite'}
                </button>
                <button type="button" data-action="archive">Archive</button>
                <button type="button" data-action="delete">Delete</button>
            </div>
        </article>
    `}).join('');
}

// Get time ago string
function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return date.toLocaleDateString();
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

// Search notes
searchInput?.addEventListener('input', displayNotes);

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
    loadNotes();
}
