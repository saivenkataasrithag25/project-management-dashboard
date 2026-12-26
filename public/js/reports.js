document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    const [projects, tasks] = await Promise.all([
        apiRequest('/projects'),
        apiRequest('/tasks')
    ]);

    document.getElementById('reportProjects').textContent =
        projects.length;

    document.getElementById('reportTasks').textContent =
        tasks.length;

    document.getElementById('reportCompleted').textContent =
        tasks.filter(t => t.status === 'Completed').length;

    document.getElementById('reportRows').innerHTML =
        projects.map(p => {
            const related = tasks.filter(
                t => Number(t.project_id) === Number(p.id)
            );

            const done = related.filter(
                t => t.status === 'Completed'
            ).length;

            const progress = related.length
                ? Math.round(done / related.length * 100)
                : 0;

            return `
                <tr>
                    <td>${escapeHTML(p.name)}</td>
                    <td>${escapeHTML(p.status)}</td>
                    <td>${escapeHTML(p.priority)}</td>
                    <td>${related.length}</td>
                    <td>${progress}%</td>
                </tr>
            `;
        }).join('');

    document.getElementById('exportProjects').onclick =
        () => downloadCSV('projects.csv', projects);

    document.getElementById('exportTasks').onclick =
        () => downloadCSV('tasks.csv', tasks);

    document.getElementById('printReport').onclick =
        () => window.print();
});

function downloadCSV(name, rows) {
    if (!rows.length) {
        return showMessage('No data to export');
    }

    const cols = Object.keys(rows[0]);

    const csv = [
        cols.join(','),
        ...rows.map(r =>
            cols.map(k =>
                `"${String(r[k] ?? '').replace(/"/g, '""')}"`
            ).join(',')
        )
    ].join('\r\n');

    const blob = new Blob(
        ['\ufeff' + csv],
        { type: 'text/csv;charset=utf-8' }
    );

    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();

    URL.revokeObjectURL(a.href);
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