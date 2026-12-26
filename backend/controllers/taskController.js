const db = require('../config/db');

exports.getTasks = async (req, res) => {
    try {
        const [tasks] = await db.query(`
            SELECT t.*,
                p.name AS project_name,
                tm.name AS assigned_name
            FROM tasks t
            JOIN projects p ON t.project_id = p.id
            LEFT JOIN team_members tm ON t.assigned_to = tm.id
            ORDER BY t.created_at DESC
        `);

        res.json(tasks);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to fetch tasks' });
    }
};

exports.createTask = async (req, res) => {
    try {
        const {
            project_id, assigned_to, title, description,
            status, priority, due_date
        } = req.body;

        if (!project_id || !title || !title.trim()) {
            return res.status(400).json({
                message: 'Project and task title are required'
            });
        }

        const [result] = await db.query(
            `INSERT INTO tasks
            (project_id, assigned_to, title, description,
             status, priority, due_date)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                project_id,
                assigned_to || null,
                title.trim(),
                description || null,
                status || 'To Do',
                priority || 'Medium',
                due_date || null
            ]
        );

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`New task created: ${title}`]
        );

        res.status(201).json({
            message: 'Task created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to create task' });
    }
};

exports.updateTask = async (req, res) => {
    try {
        const {
            project_id, assigned_to, title, description,
            status, priority, due_date
        } = req.body;

        const [result] = await db.query(
            `UPDATE tasks SET
            project_id = ?, assigned_to = ?, title = ?,
            description = ?, status = ?, priority = ?, due_date = ?
            WHERE id = ?`,
            [
                project_id,
                assigned_to || null,
                title,
                description || null,
                status,
                priority,
                due_date || null,
                req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Task not found' });
        }

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`Task updated: ${title}`]
        );

        res.json({ message: 'Task updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to update task' });
    }
};

exports.deleteTask = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM tasks WHERE id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Task not found' });
        }

        res.json({ message: 'Task deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to delete task' });
    }
};