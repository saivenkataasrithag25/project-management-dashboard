document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    await loadBoard();
});

async function loadBoard() {
    const tasks = await apiRequest('/tasks');
    const board = document.getElementById('kanbanBoard');

    const columns = ['To Do', 'In Progress', 'Completed'];

    board.innerHTML = columns.map(status => `
        <section class="kanban-column" data-status="${status}">
            <h3>
                ${status}
                <span>${tasks.filter(t => t.status === status).length}</span>
            </h3>

            <div class="kanban-drop" data-status="${status}">
                ${tasks.filter(t => t.status === status).map(t => `
                    <article class="kanban-card"
                        draggable="true"
                        data-id="${t.id}">

                        <strong>${escapeHTML(t.title)}</strong>
                        <p>${escapeHTML(t.project_name || '')}</p>

                        <small>
                            ${escapeHTML(t.assigned_name || 'Unassigned')}
                            · ${escapeHTML(t.priority)}
                        </small>

                        <small>Due: ${formatDate(t.due_date)}</small>
                    </article>
                `).join('') || '<p class="muted">No tasks</p>'}
            </div>
        </section>
    `).join('');

    board.querySelectorAll('.kanban-card').forEach(card => {
        card.addEventListener('dragstart', e => {
            e.dataTransfer.setData('text/plain', card.dataset.id);
        });
    });

    board.querySelectorAll('.kanban-drop').forEach(zone => {
        zone.addEventListener('dragover', e => {
            e.preventDefault();
            zone.classList.add('drag-over');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('drag-over');
        });

        zone.addEventListener('drop', async e => {
            e.preventDefault();
            zone.classList.remove('drag-over');

            const id = e.dataTransfer.getData('text/plain');

            try {
                await apiRequest(`/advanced/tasks/${id}/status`, {
                    method: 'PATCH',
                    body: JSON.stringify({
                        status: zone.dataset.status
                    })
                });

                await loadBoard();

            } catch (err) {
                showMessage(err.message);
            }
        });
    });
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