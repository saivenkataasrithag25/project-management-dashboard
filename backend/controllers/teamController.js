const db = require('../config/db');

exports.getMembers = async (req, res) => {
    try {
        const [members] = await db.query(`
            SELECT tm.*,
                COUNT(t.id) AS assigned_tasks
            FROM team_members tm
            LEFT JOIN tasks t ON tm.id = t.assigned_to
            GROUP BY tm.id
            ORDER BY tm.created_at DESC
        `);

        res.json(members);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to fetch team members' });
    }
};

exports.createMember = async (req, res) => {
    try {
        const { name, email, role, department } = req.body;

        if (!name || !email || !role) {
            return res.status(400).json({
                message: 'Name, email and role are required'
            });
        }

        const [result] = await db.query(
            `INSERT INTO team_members
            (name, email, role, department)
            VALUES (?, ?, ?, ?)`,
            [name.trim(), email.trim(), role, department || null]
        );

        await db.query(
            'INSERT INTO activities (message) VALUES (?)',
            [`New team member added: ${name}`]
        );

        res.status(201).json({
            message: 'Team member added successfully',
            id: result.insertId
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                message: 'Email already exists'
            });
        }

        console.error(error);
        res.status(500).json({ message: 'Unable to add team member' });
    }
};

exports.updateMember = async (req, res) => {
    try {
        const { name, email, role, department } = req.body;

        const [result] = await db.query(
            `UPDATE team_members
            SET name = ?, email = ?, role = ?, department = ?
            WHERE id = ?`,
            [name, email, role, department || null, req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Team member not found' });
        }

        res.json({ message: 'Team member updated successfully' });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Email already exists' });
        }

        console.error(error);
        res.status(500).json({ message: 'Unable to update team member' });
    }
};

exports.deleteMember = async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM team_members WHERE id = ?',
            [req.params.id]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ message: 'Team member not found' });
        }

        res.json({ message: 'Team member deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Unable to delete team member' });
    }
};