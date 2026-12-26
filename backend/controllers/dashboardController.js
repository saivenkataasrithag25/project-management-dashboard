const db = require('../config/db');

exports.getDashboard = async (req, res) => {
    try {
        const [[projectStats]] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'Completed') AS completed,
                SUM(status = 'In Progress') AS in_progress,
                SUM(status = 'Planning') AS planning
            FROM projects
        `);

        const [[taskStats]] = await db.query(`
            SELECT
                COUNT(*) AS total,
                SUM(status = 'Completed') AS completed,
                SUM(status = 'In Progress') AS in_progress,
                SUM(status = 'To Do') AS pending,
                SUM(due_date < CURDATE() AND status != 'Completed') AS overdue
            FROM tasks
        `);

        const [[teamStats]] = await db.query(`
            SELECT COUNT(*) AS total FROM team_members
        `);

        const [recentProjects] = await db.query(`
            SELECT p.*,
                COUNT(t.id) AS total_tasks,
                COALESCE(SUM(t.status = 'Completed'), 0) AS completed_tasks
            FROM projects p
            LEFT JOIN tasks t ON t.project_id = p.id
            GROUP BY p.id
            ORDER BY p.created_at DESC LIMIT 5
        `);

        const [recentActivities] = await db.query(`
            SELECT * FROM activities
            ORDER BY created_at DESC LIMIT 6
        `);

        const [projectChart] = await db.query(`
            SELECT status, COUNT(*) AS total
            FROM projects GROUP BY status
        `);

        const [taskChart] = await db.query(`
            SELECT status, COUNT(*) AS total
            FROM tasks GROUP BY status
        `);

        res.json({
            projects: {
                total: Number(projectStats.total || 0),
                completed: Number(projectStats.completed || 0),
                in_progress: Number(projectStats.in_progress || 0),
                planning: Number(projectStats.planning || 0)
            },
            tasks: {
                total: Number(taskStats.total || 0),
                completed: Number(taskStats.completed || 0),
                in_progress: Number(taskStats.in_progress || 0),
                pending: Number(taskStats.pending || 0),
                overdue: Number(taskStats.overdue || 0)
            },
            team: {
                total: Number(teamStats.total || 0)
            },
            recentProjects,
            recentActivities,
            projectChart,
            taskChart
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Unable to load dashboard analytics'
        });
    }
};