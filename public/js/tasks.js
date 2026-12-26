let allTasks = [];
let projectOptions = [];
let memberOptions = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    await loadTaskOptions();
    await loadTasks();

    document.getElementById('taskForm')
        .addEventListener('submit', saveTask);

    document.getElementById('searchTask')
        .addEventListener('input', filterTasks);

    document.getElementById('statusFilter')
        .addEventListener('change', filterTasks);
});

async function loadTaskOptions() {
    try {
        [projectOptions, memberOptions] = await Promise.all([
            apiRequest('/projects'),
            apiRequest('/team')
        ]);

        document.getElementById('taskProject').innerHTML =
            '<option value="">Select project</option>' +
            projectOptions.map(project => `
                <option value="${project.id}">
                    ${escapeHTML(project.name)}
                </option>
            `).join('');

        document.getElementById('taskAssignee').innerHTML =
            '<option value="">Unassigned</option>' +
            memberOptions.map(member => `
                <option value="${member.id}">
                    ${escapeHTML(member.name)}
                </option>
            `).join('');

    } catch (error) {
        showMessage(error.message);
    }
}

async function loadTasks() {
    try {
        allTasks = await apiRequest('/tasks');
        renderTasks(allTasks);
    } catch (error) {
        showMessage(error.message);
    }
}

function renderTasks(tasks) {
    const container = document.getElementById('taskList');
    const visibleRows = paginateRows('tasks', tasks, container, 8);

    container.innerHTML = tasks.length
        ? visibleRows.map(task => `
            <tr>
                <td>
                    <strong>${escapeHTML(task.title)}</strong>
                    <small class="table-description">
                        ${escapeHTML(task.project_name)}
                    </small>
                </td>
                <td>${escapeHTML(task.assigned_name || 'Unassigned')}</td>
                <td>
                    <span class="status ${statusClass(task.status)}">
                        ${escapeHTML(task.status)}
                    </span>
                </td>
                <td>
                    <span class="priority ${String(task.priority).toLowerCase()}">
                        ${escapeHTML(task.priority)}
                    </span>
                </td>
                <td>${formatDate(task.due_date)}</td>
                <td>
                    <button class="action-btn edit-btn"
                        onclick="editTask(${task.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="action-btn delete-btn"
                        onclick="deleteTask(${task.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('')
        : '<tr><td colspan="6">No tasks found</td></tr>';
}

function openTaskModal(task = null) {
    document.getElementById('taskForm').reset();
    document.getElementById('taskId').value = task?.id || '';

    if (task) {
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value =
            task.description || '';
        document.getElementById('taskProject').value = task.project_id;
        document.getElementById('taskAssignee').value =
            task.assigned_to || '';
        document.getElementById('taskStatus').value = task.status;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value =
            task.due_date?.slice(0, 10) || '';
    }

    document.getElementById('taskModalTitle').textContent =
        task ? 'Edit Task' : 'Create New Task';

    document.getElementById('taskModal').classList.add('active');
}

function closeTaskModal() {
    document.getElementById('taskModal').classList.remove('active');
}

function editTask(id) {
    const task = allTasks.find(item => item.id === id);
    if (task) openTaskModal(task);
}

async function saveTask(event) {
    event.preventDefault();

    const id = document.getElementById('taskId').value;

    const task = {
        title: document.getElementById('taskTitle').value.trim(),
        description: document.getElementById('taskDescription').value,
        project_id: document.getElementById('taskProject').value,
        assigned_to: document.getElementById('taskAssignee').value || null,
        status: document.getElementById('taskStatus').value,
        priority: document.getElementById('taskPriority').value,
        due_date: document.getElementById('taskDueDate').value || null
    };

    try {
        await apiRequest(id ? `/tasks/${id}` : '/tasks', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(task)
        });

        closeTaskModal();
        await loadTasks();

        showMessage(id ? 'Task updated!' : 'Task created!');

    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;

    try {
        await apiRequest(`/tasks/${id}`, {
            method: 'DELETE'
        });

        await loadTasks();
        showMessage('Task deleted successfully');

    } catch (error) {
        showMessage(error.message);
    }
}

function filterTasks() {
    const search = document.getElementById('searchTask')
        .value.toLowerCase();

    const status = document.getElementById('statusFilter').value;

    const filtered = allTasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.project_name.toLowerCase().includes(search);

        const matchesStatus = !status || task.status === status;

        return matchesSearch && matchesStatus;
    });

    resetTablePage('tasks');
    renderTasks(filtered);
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
