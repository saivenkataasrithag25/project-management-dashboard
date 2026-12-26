document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    try {
        const data = await apiRequest('/dashboard');

        document.getElementById('totalProjects').textContent =
            data.projects.total;

        document.getElementById('completedProjects').textContent =
            data.projects.completed;

        document.getElementById('totalTasks').textContent =
            data.tasks.total;

        document.getElementById('pendingTasks').textContent =
            data.tasks.pending;

        document.getElementById('teamMembers').textContent =
            data.team.total;

        document.getElementById('overdueTasks').textContent =
            data.tasks.overdue;

        const completionRate = data.tasks.total
            ? Math.round(
                (data.tasks.completed / data.tasks.total) * 100
            )
            : 0;

        document.getElementById('completionRate').textContent =
            completionRate + '%';

        document.getElementById('activeProjects').textContent =
            Math.max(
                0,
                data.projects.total - data.projects.completed
            );

        renderRecentProjects(data.recentProjects);
        renderActivities(data.recentActivities);
        renderCharts(data);

    } catch (error) {
        showMessage(error.message);
    }
});

function renderRecentProjects(projects) {
    const container = document.getElementById('recentProjects');

    container.innerHTML = projects.length
        ? projects.map(project => {
            const total = Number(project.total_tasks || 0);
            const completed = Number(project.completed_tasks || 0);

            const progress = total
                ? Math.round(completed / total * 100)
                : 0;

            return `
                <tr>
                    <td>${escapeHTML(project.name)}</td>

                    <td>
                        <span class="status ${statusClass(project.status)}">
                            ${escapeHTML(project.status)}
                        </span>
                    </td>

                    <td>${progress}%</td>
                    <td>${formatDate(project.due_date)}</td>
                </tr>
            `;
        }).join('')
        : '<tr><td colspan="4">No projects available</td></tr>';
}

function renderActivities(activities) {
    const container = document.getElementById('activityList');

    container.innerHTML = activities.length
        ? activities.map(activity => `
            <div class="activity-item">
                <span class="activity-dot"></span>

                <div>
                    <p>${escapeHTML(activity.message)}</p>
                    <small>${formatDate(activity.created_at)}</small>
                </div>
            </div>
        `).join('')
        : '<p>No recent activities</p>';
}

function renderCharts(data) {
    const projectCanvas = document.getElementById('projectChart');
    const taskCanvas = document.getElementById('taskChart');

    new Chart(projectCanvas, {
        type: 'doughnut',

        data: {
            labels: data.projectChart.map(item => item.status),

            datasets: [{
                data: data.projectChart.map(item => Number(item.total)),

                backgroundColor: [
                    '#6366f1',
                    '#10b981',
                    '#f59e0b',
                    '#94a3b8'
                ],

                borderWidth: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    new Chart(taskCanvas, {
        type: 'bar',

        data: {
            labels: data.taskChart.map(item => item.status),

            datasets: [{
                label: 'Tasks',
                data: data.taskChart.map(item => Number(item.total)),
                backgroundColor: '#6366f1',
                borderRadius: 7
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        precision: 0
                    }
                }
            }
        }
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

function statusClass(status) {
    return String(status || '')
        .toLowerCase()
        .replace(/\s+/g, '-');
}
