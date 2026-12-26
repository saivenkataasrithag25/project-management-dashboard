document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    const input = document.getElementById('globalSearch');
    let timer;

    input.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(runSearch, 250);
    });
});

async function runSearch() {
    const q = document.getElementById('globalSearch').value.trim();
    const box = document.getElementById('searchResults');

    if (!q) {
        box.innerHTML = '<p>Start typing to search.</p>';
        return;
    }

    try {
        const data = await apiRequest(
            `/advanced/search?q=${encodeURIComponent(q)}`
        );

        const parts = [
            ...data.projects.map(x => ({
                type: 'Project',
                name: x.name,
                meta: x.status,
                link: '/projects.html'
            })),
            ...data.tasks.map(x => ({
                type: 'Task',
                name: x.title,
                meta: x.project_name + ' · ' + x.status,
                link: '/tasks.html'
            })),
            ...data.members.map(x => ({
                type: 'Team member',
                name: x.name,
                meta: x.role,
                link: '/team.html'
            }))
        ];

        box.innerHTML = parts.length
            ? parts.map(x => `
                <a class="search-result" href="${x.link}">
                    <span>
                        <strong>${escapeHTML(x.name)}</strong>
                        <small>
                            ${escapeHTML(x.type)} ·
                            ${escapeHTML(x.meta || '')}
                        </small>
                    </span>
                    <i class="bi bi-arrow-up-right"></i>
                </a>
            `).join('')
            : '<p>No matching results.</p>';

    } catch (e) {
        box.textContent = e.message;
    }
}
