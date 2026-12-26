document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    try {
        const projects = await apiRequest('/projects');
        const select = document.getElementById('commentProject');

        select.innerHTML = projects.map(p =>
            `<option value="${p.id}">${escapeHTML(p.name)}</option>`
        ).join('');

        select.addEventListener('change', loadComments);

        document.getElementById('commentForm')
            .addEventListener('submit', addComment);

        if (projects.length) {
            loadComments();
        } else {
            document.getElementById('commentsList').innerHTML =
                '<p>No projects available.</p>';
        }

    } catch (error) {
        showMessage(error.message);
    }
});

async function loadComments() {
    const id = document.getElementById('commentProject').value;

    if (!id) return;

    try {
        const rows = await apiRequest(
            `/advanced/projects/${id}/comments`
        );

        document.getElementById('commentsList').innerHTML =
            rows.length
                ? rows.map(c => `
                    <div class="comment">
                        <strong>${escapeHTML(c.admin_name)}</strong>
                        <small>${formatDate(c.created_at)}</small>
                        <p>${escapeHTML(c.comment)}</p>
                    </div>
                `).join('')
                : '<p>No comments yet.</p>';

    } catch (error) {
        showMessage(error.message);
    }
}

async function addComment(e) {
    e.preventDefault();

    const id = document.getElementById('commentProject').value;

    try {
        await apiRequest(`/advanced/projects/${id}/comments`, {
            method: 'POST',
            body: JSON.stringify({
                comment: document.getElementById('projectComment').value
            })
        });

        document.getElementById('projectComment').value = '';

        await loadComments();
        showMessage('Comment added successfully!');

    } catch (error) {
        showMessage(error.message);
    }
}

// Convert special characters into safe HTML entities
function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[char]);
}
