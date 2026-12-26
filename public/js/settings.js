document.addEventListener('DOMContentLoaded', async () => {
    if (!await protectPage()) return;

    const admin = await apiRequest('/auth/me');

    document.getElementById('profileName').value = admin.name;
    document.getElementById('profileEmail').value = admin.email;

    document.getElementById('profileForm')
        .addEventListener('submit', saveProfile);

    document.getElementById('passwordForm')
        .addEventListener('submit', changePassword);
});

async function saveProfile(e) {
    e.preventDefault();

    try {
        const result = await apiRequest('/advanced/profile', {
            method: 'PUT',
            body: JSON.stringify({
                name: document.getElementById('profileName').value,
                email: document.getElementById('profileEmail').value
            })
        });

        localStorage.setItem('pmAdmin', JSON.stringify(result));

        showMessage('Profile updated successfully');

        document.querySelectorAll('#adminName').forEach(x => {
            x.textContent = result.name;
        });

    } catch (e) {
        showMessage(e.message);
    }
}

async function changePassword(e) {
    e.preventDefault();

    try {
        await apiRequest('/advanced/password', {
            method: 'PUT',
            body: JSON.stringify({
                currentPassword:
                    document.getElementById('currentPassword').value,
                newPassword:
                    document.getElementById('newPassword').value
            })
        });

        showMessage('Password changed. Please log in again.');
        logout();

    } catch (e) {
        showMessage(e.message);
    }
}
