let allProjects = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    loadProjects();

    document.getElementById('projectForm')
        .addEventListener('submit', saveProject);

    document.getElementById('searchProject')
        .addEventListener('input', filterProjects);

    document.getElementById('projectStatusFilter')
        .addEventListener('change', filterProjects);
});

async function loadProjects() {
    try {
        allProjects = await apiRequest('/projects');
        renderProjects(allProjects);
    } catch (error) {
        showMessage(error.message);
    }
}

function renderProjects(projects) {
    const container = document.getElementById('projectList');
    const visibleRows = paginateRows('projects', projects, container, 8);

    container.innerHTML = projects.length
        ? visibleRows.map(project => {
            const total = Number(project.total_tasks || 0);
            const completed = Number(project.completed_tasks || 0);

            const progress = total
                ? Math.round(completed / total * 100)
                : 0;

            return `
                <tr>
                    <td>
                        <strong>${escapeHTML(project.name)}</strong>
                        <small class="table-description">
                            ${escapeHTML(project.description || '')}
                        </small>
                    </td>
                    <td>${escapeHTML(project.priority)}</td>
                    <td>
                        <span class="status ${statusClass(project.status)}">
                            ${escapeHTML(project.status)}
                        </span>
                    </td>
                    <td>
                        <div class="progress">
                            <div class="progress-bar"
                                style="width:${progress}%"></div>
                        </div>
                        ${progress}%
                    </td>
                    <td>${formatDate(project.due_date)}</td>
                    <td>
                        <button class="action-btn edit-btn"
                            onclick="editProject(${project.id})">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="action-btn delete-btn"
                            onclick="deleteProject(${project.id})">
                            <i class="bi bi-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('')
        : '<tr><td colspan="6">No projects found</td></tr>';
}

function openProjectModal(project = null) {
    const form = document.getElementById('projectForm');
    form.reset();

    document.getElementById('projectId').value = project?.id || '';

    if (project) {
        document.getElementById('projectName').value = project.name;
        document.getElementById('description').value =
            project.description || '';
        document.getElementById('projectStatus').value = project.status;
        document.getElementById('projectPriority').value = project.priority;
        document.getElementById('startDate').value =
            project.start_date?.slice(0, 10) || '';
        document.getElementById('dueDate').value =
            project.due_date?.slice(0, 10) || '';
    }

    document.getElementById('modalTitle').textContent =
        project ? 'Edit Project' : 'Create New Project';

    document.getElementById('projectModal').classList.add('active');
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
}

function editProject(id) {
    const project = allProjects.find(item => item.id === id);
    if (project) openProjectModal(project);
}

async function saveProject(event) {
    event.preventDefault();

    const id = document.getElementById('projectId').value;

    const project = {
        name: document.getElementById('projectName').value.trim(),
        description: document.getElementById('description').value,
        status: document.getElementById('projectStatus').value,
        priority: document.getElementById('projectPriority').value,
        start_date: document.getElementById('startDate').value || null,
        due_date: document.getElementById('dueDate').value || null
    };

    try {
        await apiRequest(id ? `/projects/${id}` : '/projects', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(project)
        });

        closeProjectModal();
        await loadProjects();

        showMessage(id ? 'Project updated!' : 'Project created!');

    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteProject(id) {
    if (!confirm('Delete this project and all its tasks?')) return;

    try {
        await apiRequest(`/projects/${id}`, {
            method: 'DELETE'
        });

        await loadProjects();
        showMessage('Project deleted successfully');

    } catch (error) {
        showMessage(error.message);
    }
}

function filterProjects() {
    const search = document.getElementById('searchProject')
        .value.toLowerCase();

    const status = document.getElementById('projectStatusFilter').value;

    const filtered = allProjects.filter(project =>
        (
            project.name.toLowerCase().includes(search) ||
            project.status.toLowerCase().includes(search)
        ) &&
        (!status || project.status === status)
    );

    resetTablePage('projects');
    renderProjects(filtered);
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
    return String(status || '').toLowerCase().replace(/\s+/g, '-');
}
