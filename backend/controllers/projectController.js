const db = require('../config/db');

exports.getProjects = async (req, res) => {
    try {
        const [projects] = await db.query(`
            SELECT p.*,
                COUNT(t.id) AS total_tasks,
                SUM(CASE WHEN t.status = 'Completed' THEN 1 ELSE 0 END) AS completed_tasks
            FROM projects p
            LEFT JOIN tasks t ON p.id = t.project_id
            GROUP BY p.id
            ORDER BY p.created_at DESC
        `);

        res.json(projects);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to fetch projects' });
    }
};

exports.createProject = async (req, res) => {
    try {
        const {
            name, description, status, priority,
            start_date, due_date
        } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({ message: 'Project name is required' });
        }

        const [result] = await db.query(
            `INSERT INTO projects
            (name, description, status, priority, start_date, due_date)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                name.trim(),
                description || null,
                status || 'Planning',
                priority || 'Medium',
                start_date || null,
                due_date || null
            ]
        );

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`New project created: ${name}`]
        );

        res.status(201).json({
            message: 'Project created successfully',
            id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to create project' });
    }
};

exports.updateProject = async (req, res) => {
    try {
        const {
            name, description, status, priority,
            start_date, due_date
        } = req.body;

        const [result] = await db.query(
            `UPDATE projects SET
            name = ?, description = ?, status = ?,
            priority = ?, start_date = ?, due_date = ?
            WHERE id = ?`,
            [
                name, description || null, status,
                priority, start_date || null,
                due_date || null, req.params.id
            ]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`Project updated: ${name}`]
        );

        res.json({ message: 'Project updated successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to update project' });
    }
};

exports.deleteProject = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM projects WHERE id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Project not found' });
        }

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            ['A project was deleted']
        );

        res.json({ message: 'Project deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to delete project' });
    }
};