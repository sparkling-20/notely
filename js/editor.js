const noteForm = document.getElementById('note-form');
const saveButton = document.getElementById('save-note-button');
const formMessage = document.getElementById('form-message');

const API_URL = '/api/notes';

// Get authentication token
function getToken() {
    return localStorage.getItem('token') ||
           sessionStorage.getItem('token');
}

// Display toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');

    if (!container) {
        alert(message);
        return;
    }

    // Update the existing toast content
    const toastTitle = document.getElementById('toast-title');
    const toastMessage = document.getElementById('toast-message');
    
    if (toastTitle && toastMessage) {
        toastTitle.textContent = type === 'success' ? 'Success!' : 'Error';
        toastMessage.textContent = message;
    }

    // Show the toast
    container.hidden = false;

    // Auto-hide after 4 seconds
    setTimeout(() => {
        container.hidden = true;
    }, 4000);
}

// Close toast manually
const toastClose = document.getElementById('toast-close');
if (toastClose) {
    toastClose.addEventListener('click', () => {
        const container = document.getElementById('toast-container');
        if (container) {
            container.hidden = true;
        }
    });
}

// Make authenticated API requests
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
        throw new Error(
            data.message || data.error || 'Something went wrong.'
        );
    }

    return data;
}

// Get note ID from the page URL
const urlParams = new URLSearchParams(window.location.search);
const noteId = urlParams.get('id');

// Load existing note for editing
async function loadNote() {
    try {
        const result = await apiRequest(`${API_URL}/${noteId}`);

        const note = result.data || result.note || result;

        document.getElementById('title').value = note.title || '';
        document.getElementById('category').value = note.category || '';
        document.getElementById('tags').value =
            (note.tags || []).join(', ');
        document.getElementById('content').value = note.content || '';

        saveButton.textContent = 'Update note';
        updateEditorCounts();
        const editorHeading = document.querySelector('.editor-heading h1');
        if (editorHeading) editorHeading.textContent = 'Edit your note';
        const editorStatus = document.querySelector('.editor-status');
        if (editorStatus) editorStatus.innerHTML = '<span></span> Editing';

    } catch (error) {
        showToast(error.message, 'error');
        saveButton.disabled = true;
    }
}

// Editor field feedback
const titleInput = document.getElementById('title');
const contentInput = document.getElementById('content');
const titleCount = document.getElementById('title-count');
const contentCount = document.getElementById('content-count');

function updateEditorCounts() {
    if (titleInput && titleCount) {
        titleCount.textContent = `${titleInput.value.length} / 150`;
    }

    if (contentInput && contentCount) {
        const words = contentInput.value.trim()
            ? contentInput.value.trim().split(/\s+/).length
            : 0;
        contentCount.textContent = `${words} ${words === 1 ? 'word' : 'words'}`;
    }
}

titleInput?.addEventListener('input', updateEditorCounts);
contentInput?.addEventListener('input', updateEditorCounts);
updateEditorCounts();

// Handle form submission
noteForm?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const title = document.getElementById('title').value.trim();
    const category = document.getElementById('category').value.trim();
    const content = document.getElementById('content').value.trim();

    const tags = document.getElementById('tags').value
        .split(',')
        .map(tag => tag.trim())
        .filter(Boolean);

    if (title.length < 5) {
        showToast('Title must contain at least 5 characters.', 'error');
        return;
    }

    if (content.length < 20) {
        showToast('Note content must contain at least 20 characters.', 'error');
        return;
    }

    const noteData = {
        title,
        content,
        category,
        tags
    };

    try {
        saveButton.disabled = true;
        saveButton.textContent = noteId ? 'Updating...' : 'Saving...';

        if (formMessage) {
            formMessage.textContent = '';
        }

        if (noteId) {
            await apiRequest(`${API_URL}/${noteId}`, {
                method: 'PUT',
                body: JSON.stringify(noteData)
            });

            showToast('Note updated successfully!');
        } else {
            await apiRequest(API_URL, {
                method: 'POST',
                body: JSON.stringify(noteData)
            });

            showToast('Note created successfully!');
        }

        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1200);

    } catch (error) {
        showToast(error.message, 'error');

        if (formMessage) {
            formMessage.textContent = error.message;
        }

        saveButton.disabled = false;
        saveButton.textContent = noteId ? 'Update Note' : 'Save Note';
    }
});

// Check login and load note if editing
if (!getToken()) {
    window.location.href = 'login.html';
} else if (noteId) {
    loadNote();
}
