const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required'
            });
        }

        const [admins] = await db.query(
            'SELECT * FROM admins WHERE email = ?',
            [email]
        );

        if (!admins.length) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const admin = admins[0];

        const valid = await bcrypt.compare(
            password,
            admin.password
        );

        if (!valid) {
            return res.status(401).json({
                message: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: admin.id,
                email: admin.email,
                role: 'admin'
            },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            message: 'Login successful',
            token,
            admin: {
                id: admin.id,
                name: admin.name,
                email: admin.email
            }
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Login failed'
        });
    }
};

exports.me = async (req, res) => {
    try {
        const [rows] = await db.query(
            'SELECT id, name, email FROM admins WHERE id = ?',
            [req.user.id]
        );

        if (!rows.length) {
            return res.status(404).json({
                message: 'Admin not found'
            });
        }

        res.json(rows[0]);

    } catch (error) {
        console.error('Fetch Admin Error:', error);

        res.status(500).json({
            message: 'Unable to fetch admin'
        });
    }
};