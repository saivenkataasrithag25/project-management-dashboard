const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.search = async (req, res) => {
    try {
        const q = String(req.query.q || '').trim().slice(0, 100);
        if (!q) return res.json({ projects: [], tasks: [], members: [] });

        const like = `%${q}%`;

        const [[projects], [tasks], [members]] = await Promise.all([
            db.query(
                'SELECT id, name, status FROM projects WHERE name LIKE ? OR description LIKE ? ORDER BY created_at DESC LIMIT 8',
                [like, like]
            ),
            db.query(
                'SELECT t.id, t.title, t.status, p.name AS project_name FROM tasks t JOIN projects p ON p.id=t.project_id WHERE t.title LIKE ? OR p.name LIKE ? ORDER BY t.created_at DESC LIMIT 8',
                [like, like]
            ),
            db.query(
                'SELECT id, name, role FROM team_members WHERE name LIKE ? OR role LIKE ? ORDER BY created_at DESC LIMIT 8',
                [like, like]
            )
        ]);

        res.json({ projects, tasks, members });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Search failed' });
    }
};

exports.notifications = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT id, title, status, due_date, 'overdue' AS kind
            FROM tasks
            WHERE status <> 'Completed' AND due_date < CURDATE()
            UNION ALL
            SELECT id, title, status, due_date, 'upcoming' AS kind
            FROM tasks
            WHERE status <> 'Completed' AND due_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 7 DAY)
            ORDER BY due_date ASC LIMIT 50
        `);

        res.json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to load notifications' });
    }
};

exports.getComments = async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT c.id, c.project_id, c.comment, c.created_at, a.name AS admin_name
            FROM project_comments c JOIN admins a ON a.id=c.admin_id
            WHERE c.project_id=? ORDER BY c.created_at DESC
        `, [req.params.projectId]);

        res.json(rows);
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to load comments' });
    }
};

exports.addComment = async (req, res) => {
    try {
        const comment = String(req.body.comment || '').trim();

        if (!comment) {
            return res.status(400).json({ message: 'Comment is required' });
        }

        if (comment.length > 2000) {
            return res.status(400).json({ message: 'Comment is too long' });
        }

        const [result] = await db.query(
            'INSERT INTO project_comments (project_id, admin_id, comment) VALUES (?, ?, ?)',
            [req.params.projectId, req.user.id, comment]
        );

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`Comment added to project #${req.params.projectId}`]
        );

        res.status(201).json({ id: result.insertId, message: 'Comment added' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to add comment' });
    }
};

exports.getSettings = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT theme FROM admin_settings WHERE admin_id=?',
            [req.user.id]
        );

        res.json({ theme: rows[0]?.theme || 'light' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to load settings' });
    }
};

exports.saveSettings = async (req, res) => {
    try {
        const theme = req.body.theme === 'dark' ? 'dark' : 'light';

        await db.query(`
            INSERT INTO admin_settings (admin_id, theme) VALUES (?, ?)
            ON DUPLICATE KEY UPDATE theme=VALUES(theme)
        `, [req.user.id, theme]);

        res.json({ message: 'Settings saved', theme });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to save settings' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const name = String(req.body.name || '').trim();
        const email = String(req.body.email || '').trim().toLowerCase();

        if (!name || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: 'Enter a valid name and email' });
        }

        await db.query(
            'UPDATE admins SET name=?, email=? WHERE id=?',
            [name, email, req.user.id]
        );

        res.json({ message: 'Profile updated', name, email });
    } catch (e) {
        console.error(e);

        res.status(e.code === 'ER_DUP_ENTRY' ? 409 : 500).json({
            message: e.code === 'ER_DUP_ENTRY'
                ? 'Email already exists'
                : 'Unable to update profile'
        });
    }
};

exports.changePassword = async (req, res) => {
    try {
        const current = String(req.body.currentPassword || '');
        const next = String(req.body.newPassword || '');

        if (next.length < 10) {
            return res.status(400).json({
                message: 'New password must contain at least 10 characters'
            });
        }

        const [rows] = await db.query(
            'SELECT password FROM admins WHERE id=?',
            [req.user.id]
        );

        if (!rows.length || !(await bcrypt.compare(current, rows[0].password))) {
            return res.status(400).json({
                message: 'Current password is incorrect'
            });
        }

        const hash = await bcrypt.hash(next, 12);

        await db.query(
            'UPDATE admins SET password=? WHERE id=?',
            [hash, req.user.id]
        );

        res.json({ message: 'Password changed. Please log in again.' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to change password' });
    }
};

exports.patchTaskStatus = async (req, res) => {
    try {
        const allowed = ['To Do', 'In Progress', 'Completed'];
        const status = req.body.status;

        if (!allowed.includes(status)) {
            return res.status(400).json({ message: 'Invalid task status' });
        }

        const [result] = await db.query(
            'UPDATE tasks SET status=? WHERE id=?',
            [status, req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Task not found' });
        }

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`Task #${req.params.id} moved to ${status}`]
        );

        res.json({ message: 'Task status updated' });
    } catch (e) {
        console.error(e);
        res.status(500).json({ message: 'Unable to update task status' });
    }
};