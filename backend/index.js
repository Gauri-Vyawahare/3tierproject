const express = require('express');
const cors = require('cors');
const mysql = require('mysql2');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// MySQL connection setup
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // change if your MySQL user is different
    password: 'linux1234', // add your MySQL password if set
    database: 'simple3tier'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
    } else {
        console.log('Connected to MySQL database.');
    }
});

// POST /users to insert into DB
app.post('/users', (req, res) => {
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ message: 'Name and email are required.' });
    }
    const sql = 'INSERT INTO users (name, email) VALUES (?, ?)';
    db.query(sql, [name, email], (err, result) => {
        if (err) {
            console.error('Error inserting user:', err);
            return res.status(500).json({ message: 'Database error.' });
        }
        res.json({ message: 'User added successfully!' });
    });
});

// GET /users - fetch users with search, pagination, and total count
app.get('/users', (req, res) => {
    const search = req.query.search || '';
    const offset = parseInt(req.query.offset) || 0;
    const limit = parseInt(req.query.limit) || 5;
    let where = '';
    let params = [];
    if (search) {
        where = 'WHERE name LIKE ? OR email LIKE ?';
        params.push(`%${search}%`, `%${search}%`);
    }
    // Get total count
    const countSql = `SELECT COUNT(*) as total FROM users ${where}`;
    db.query(countSql, params, (err, countResult) => {
        if (err) {
            console.error('Error counting users:', err);
            return res.status(500).json({ message: 'Database error.' });
        }
        const total = countResult[0].total;
        // Get paginated users
        const userSql = `SELECT * FROM users ${where} ORDER BY id DESC LIMIT ? OFFSET ?`;
        db.query(userSql, [...params, limit, offset], (err, users) => {
            if (err) {
                console.error('Error fetching users:', err);
                return res.status(500).json({ message: 'Database error.' });
            }
            res.json({ total, users });
        });
    });
});

// PUT /users/:id - update a user
app.put('/users/:id', (req, res) => {
    const { id } = req.params;
    const { name, email } = req.body;
    if (!name || !email) {
        return res.status(400).json({ message: 'Name and email are required.' });
    }
    const sql = 'UPDATE users SET name = ?, email = ? WHERE id = ?';
    db.query(sql, [name, email, id], (err, result) => {
        if (err) {
            console.error('Error updating user:', err);
            return res.status(500).json({ message: 'Database error.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.json({ message: 'User updated successfully!' });
    });
});

// DELETE /users/:id - delete a user
app.delete('/users/:id', (req, res) => {
    const { id } = req.params;
    const sql = 'DELETE FROM users WHERE id = ?';
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting user:', err);
            return res.status(500).json({ message: 'Database error.' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found.' });
        }
        res.json({ message: 'User deleted successfully!' });
    });
});

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
});