require('dotenv').config();

const db = require('./config/db');
const bcrypt = require('bcryptjs');

async function createAdmin() {
    try {
        const name = process.env.ADMIN_NAME;
        const email = process.env.ADMIN_EMAIL;
        const password = process.env.ADMIN_PASSWORD;

        if (!name || !email || !password) {
            throw new Error(
                'Admin environment variables are missing'
            );
        }

        const [existing] = await db.query(
            'SELECT id FROM admins WHERE email = ?',
            [email]
        );

        const hashedPassword = await bcrypt.hash(
            password,
            12
        );

        if (existing.length) {
            await db.query(
                'UPDATE admins SET name = ?, password = ? WHERE email = ?',
                [name, hashedPassword, email]
            );

            console.log('Admin password updated');

        } else {
            await db.query(
                'INSERT INTO admins (name, email, password) VALUES (?, ?, ?)',
                [name, email, hashedPassword]
            );

            console.log('Admin created successfully');
        }

    } catch (error) {
        console.error(error);

    } finally {
        await db.end();
    }
}

createAdmin();