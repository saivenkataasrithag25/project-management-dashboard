let allMembers = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    loadMembers();

    document.getElementById('memberForm')
        .addEventListener('submit', saveMember);

    document.getElementById('searchMember')
        .addEventListener('input', filterMembers);
});

async function loadMembers() {
    try {
        allMembers = await apiRequest('/team');
        renderMembers(allMembers);
    } catch (error) {
        showMessage(error.message);
    }
}

function renderMembers(members) {
    const container = document.getElementById('memberList');

    const visibleRows = paginateRows(
        'members',
        members,
        container,
        8
    );

    container.innerHTML = members.length
        ? visibleRows.map(member => `
            <tr>
                <td>
                    <div class="member-info">
                        <div class="avatar">
                            ${escapeHTML(member.name.charAt(0).toUpperCase())}
                        </div>
                        <strong>${escapeHTML(member.name)}</strong>
                    </div>
                </td>

                <td>${escapeHTML(member.email)}</td>
                <td>${escapeHTML(member.role)}</td>
                <td>${escapeHTML(member.department || 'Not specified')}</td>
                <td>${member.assigned_tasks}</td>

                <td>
                    <button class="action-btn edit-btn"
                        onclick="editMember(${member.id})">
                        <i class="bi bi-pencil"></i>
                    </button>

                    <button class="action-btn delete-btn"
                        onclick="deleteMember(${member.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `).join('')
        : '<tr><td colspan="6">No team members found</td></tr>';
}

function openMemberModal(member = null) {
    document.getElementById('memberForm').reset();
    document.getElementById('memberId').value = member?.id || '';

    if (member) {
        document.getElementById('memberName').value = member.name;
        document.getElementById('memberEmail').value = member.email;
        document.getElementById('memberRole').value = member.role;
        document.getElementById('memberDepartment').value =
            member.department || '';
    }

    document.getElementById('memberModalTitle').textContent =
        member ? 'Edit Team Member' : 'Add Team Member';

    document.getElementById('memberModal').classList.add('active');
}

function closeMemberModal() {
    document.getElementById('memberModal').classList.remove('active');
}

function editMember(id) {
    const member = allMembers.find(item => item.id === id);

    if (member) openMemberModal(member);
}

async function saveMember(event) {
    event.preventDefault();

    const id = document.getElementById('memberId').value;

    const member = {
        name: document.getElementById('memberName').value.trim(),
        email: document.getElementById('memberEmail').value.trim(),
        role: document.getElementById('memberRole').value,
        department: document.getElementById('memberDepartment').value
    };

    try {
        await apiRequest(id ? `/team/${id}` : '/team', {
            method: id ? 'PUT' : 'POST',
            body: JSON.stringify(member)
        });

        closeMemberModal();
        await loadMembers();

        showMessage(id ? 'Member updated!' : 'Member added!');

    } catch (error) {
        showMessage(error.message);
    }
}

async function deleteMember(id) {
    if (!confirm('Delete this team member?')) return;

    try {
        await apiRequest(`/team/${id}`, {
            method: 'DELETE'
        });

        await loadMembers();
        showMessage('Team member deleted');

    } catch (error) {
        showMessage(error.message);
    }
}

function filterMembers() {
    const search = document.getElementById('searchMember')
        .value.toLowerCase();

    resetTablePage('members');

    renderMembers(allMembers.filter(member =>
        member.name.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search) ||
        member.role.toLowerCase().includes(search)
    ));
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
