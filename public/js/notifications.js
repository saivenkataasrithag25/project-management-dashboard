document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    document.getElementById('refreshNotifications')
        .onclick = loadNotifications;

    loadNotifications();
});

async function loadNotifications() {
    const rows = await apiRequest('/advanced/notifications');

    document.getElementById('notificationList').innerHTML =
        rows.length
            ? rows.map(n => `
                <div class="notification-row ${n.kind}">
                    <i class="bi ${
                        n.kind === 'overdue'
                            ? 'bi-exclamation-circle'
                            : 'bi-calendar-event'
                    }"></i>

                    <div>
                        <strong>${escapeHTML(n.title)}</strong>

                        <small>
                            ${n.kind === 'overdue' ? 'Overdue' : 'Due soon'}
                            · ${formatDate(n.due_date)}
                            · ${escapeHTML(n.status)}
                        </small>
                    </div>

                    <a href="/tasks.html">View tasks</a>
                </div>
            `).join('')
            : '<p>No overdue or upcoming deadlines. You are all caught up!</p>';
}
