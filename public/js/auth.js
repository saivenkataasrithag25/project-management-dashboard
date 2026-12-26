const API_URL = '/api';

const token = localStorage.getItem('pmToken');

let currentAdmin = null;

try {
    currentAdmin = JSON.parse(
        localStorage.getItem('pmAdmin') || 'null'
    );
} catch {
    currentAdmin = null;
}

async function apiRequest(endpoint, options = {}) {
    const headers = {
        'Content-Type': 'application/json',
        ...(options.headers || {})
    };

    if (localStorage.getItem('pmToken')) {
        headers.Authorization =
            `Bearer ${localStorage.getItem('pmToken')}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
        logout();
        throw new Error(data.message || 'Session expired');
    }

    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }

    return data;
}

async function loginAdmin(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const message = document.getElementById('loginMessage');

    try {
        const result = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });

        localStorage.setItem('pmToken', result.token);
        localStorage.setItem('pmAdmin', JSON.stringify(result.admin));

        window.location.href = '/dashboard';

    } catch (error) {
        message.textContent = error.message;
        message.style.color = '#dc2626';
    }
}

function logout() {
    localStorage.removeItem('pmToken');
    localStorage.removeItem('pmAdmin');
    window.location.href = '/login';
}

async function protectPage() {
    if (!localStorage.getItem('pmToken')) {
        window.location.href = '/login';
        return false;
    }

    try {
        currentAdmin = await apiRequest('/auth/me');

        localStorage.setItem('pmAdmin', JSON.stringify(currentAdmin));

        document.querySelectorAll('#adminName, #profileAdminName')
            .forEach(element => {
                element.textContent = currentAdmin.name;
            });

        try {
            const preferences = await apiRequest('/advanced/settings');

            localStorage.setItem(
                'pmTheme',
                preferences.theme || 'light'
            );

            applyTheme(preferences.theme || 'light');

        } catch (_) {
            applyTheme(localStorage.getItem('pmTheme') || 'light');
        }

        return true;

    } catch (error) {
        return false;
    }
}

function formatDate(date) {
    if (!date) return 'Not set';

    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function showMessage(message) {
    alert(message);
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    if (loginForm) {
        loginForm.addEventListener('submit', loginAdmin);
    }

    document.querySelectorAll('.logoutBtn').forEach(button => {
        button.addEventListener('click', logout);
    });
});

// ProjectFlow theme preference

function applyTheme(theme) {
    document.documentElement.dataset.theme =
        theme === 'dark' ? 'dark' : 'light';
}

function toggleTheme() {
    const next =
        document.documentElement.dataset.theme === 'dark'
            ? 'light'
            : 'dark';

    localStorage.setItem('pmTheme', next);
    applyTheme(next);

    const button = document.getElementById('themeToggle');

    if (button) {
        button.innerHTML = next === 'dark'
            ? '<i class="bi bi-sun"></i> Light mode'
            : '<i class="bi bi-moon"></i> Dark mode';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    applyTheme(localStorage.getItem('pmTheme') || 'light');

    const button = document.getElementById('themeToggle');

    if (button) {
        button.addEventListener('click', async () => {
            toggleTheme();

            try {
                await apiRequest('/advanced/settings', {
                    method: 'PUT',
                    body: JSON.stringify({
                        theme: document.documentElement.dataset.theme
                    })
                });
            } catch (_) {}
        });

        const theme = document.documentElement.dataset.theme;

        button.innerHTML = theme === 'dark'
            ? '<i class="bi bi-sun"></i> Light mode'
            : '<i class="bi bi-moon"></i> Dark mode';
    }
});

// Table pagination

const tablePages = {};

function paginateRows(key, rows, container, pageSize = 8) {
    const totalPages = Math.max(
        1,
        Math.ceil(rows.length / pageSize)
    );

    const page = Math.min(tablePages[key] || 1, totalPages);
    tablePages[key] = page;

    const host = container.closest('.table-wrapper');

    if (host) {
        let controls = host.parentElement.querySelector(
            `[data-pagination="${key}"]`
        );

        if (!controls) {
            controls = document.createElement('div');
            controls.className = 'pagination-controls';
            controls.dataset.pagination = key;

            host.insertAdjacentElement('afterend', controls);
        }

        controls.innerHTML = `
            <span>${rows.length} records · Page ${page} of ${totalPages}</span>

            <div>
                <button type="button" ${page <= 1 ? 'disabled' : ''}
                    data-page-prev>Previous</button>

                <button type="button" ${page >= totalPages ? 'disabled' : ''}
                    data-page-next>Next</button>
            </div>
        `;

        controls.querySelector('[data-page-prev]')
            .addEventListener('click', () => {
                tablePages[key] = Math.max(1, page - 1);

                window[
                    `render${key[0].toUpperCase() + key.slice(1)}`
                ](rows);
            });

        controls.querySelector('[data-page-next]')
            .addEventListener('click', () => {
                tablePages[key] = Math.min(totalPages, page + 1);

                window[
                    `render${key[0].toUpperCase() + key.slice(1)}`
                ](rows);
            });
    }

    return rows.slice(
        (page - 1) * pageSize,
        page * pageSize
    );
}

function resetTablePage(key) {
    tablePages[key] = 1;
}

function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}