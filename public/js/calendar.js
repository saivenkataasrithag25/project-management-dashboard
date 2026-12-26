document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    const m = document.getElementById('calendarMonth');

    m.value = new Date().toISOString().slice(0, 7);
    m.addEventListener('change', loadCalendar);

    loadCalendar();
});

async function loadCalendar() {
    const month = document.getElementById('calendarMonth').value;

    const [projects, tasks] = await Promise.all([
        apiRequest('/projects'),
        apiRequest('/tasks')
    ]);

    const events = [
        ...projects
            .filter(x => x.due_date)
            .map(x => ({
                date: x.due_date,
                title: x.name,
                type: 'Project',
                status: x.status
            })),

        ...tasks
            .filter(x => x.due_date)
            .map(x => ({
                date: x.due_date,
                title: x.title,
                type: 'Task',
                status: x.status
            }))
    ]
        .filter(x => String(x.date).slice(0, 7) === month)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

    document.getElementById('calendarEvents').innerHTML =
        events.length
            ? events.map(e => `
                <div class="calendar-event">
                    <div>
                        <strong>${escapeHTML(e.title)}</strong>
                        <small>
                            ${e.type} · ${escapeHTML(e.status)}
                        </small>
                    </div>
                    <time>${formatDate(e.date)}</time>
                </div>
            `).join('')
            : '<p>No deadlines in this month.</p>';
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