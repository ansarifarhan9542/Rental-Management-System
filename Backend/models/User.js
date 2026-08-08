const db = require('../config/db');

const User = {
    // Find a user by their email address
    findByEmail: async (email) => {
        const [rows] = await db.execute('SELECT * FROM Users WHERE email = ?', [email]);
        return rows[0];
    },

    // Create a new user
    create: async (userData) => {
        const { name, email, phone, password_hash, role } = userData;
        const [result] = await db.execute(
            'INSERT INTO Users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
            [name, email, phone, password_hash, role || 'PORTAL_USER']
        );
        return result.insertId;
    },

    // Find a user by ID (useful for middleware later)
    findById: async (id) => {
        const [rows] = await db.execute('SELECT id, name, email, phone, role, created_at FROM Users WHERE id = ?', [id]);
        return rows[0];
    }
};

module.exports = User;