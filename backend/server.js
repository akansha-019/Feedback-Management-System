const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
const port = 5000;
const secretKey = 'your-secret-key'; // Replace with a strong, unique secret key

app.use(cors());
app.use(express.json());

const db = new sqlite3.Database('./feedback.db', (err) => {
    if (err) {
        console.error('Failed to connect to the database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'student' NOT NULL
            )
        `, (createErr) => {
            if (createErr) console.error("Error creating users table:", createErr.message);
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS courses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL
            )
        `, (createErr) => {
            if (createErr) console.error("Error creating courses table:", createErr.message);
            else {
                // Insert initial courses only after successful table creation
                db.get("SELECT COUNT(*) as count FROM courses", (countErr, row) => {
                    if (countErr) {
                        console.error("Error counting courses:", countErr.message);
                    } else if (row && row.count === 0) {
                        db.run("INSERT INTO courses (name) VALUES (?)", ['Mathematics']);
                        db.run("INSERT INTO courses (name) VALUES (?)", ['Science']);
                        db.run("INSERT INTO courses (name) VALUES (?)", ['History']);
                        console.log('Initial courses added.');
                    }
                });
            }
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS teachers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL
            )
        `, (createErr) => {
            if (createErr) console.error("Error creating teachers table:", createErr.message);
            else {
                // Insert initial teachers only after successful table creation
                db.get("SELECT COUNT(*) as count FROM teachers", (countErr, row) => {
                    if (countErr) {
                        console.error("Error counting teachers:", countErr.message);
                    } else if (row && row.count === 0) {
                        db.run("INSERT INTO teachers (name) VALUES (?)", ['Mr. Smith']);
                        db.run("INSERT INTO teachers (name) VALUES (?)", ['Ms. Jones']);
                        db.run("INSERT INTO teachers (name) VALUES (?)", ['Mr. Anderson']);
                        console.log('Initial teachers added.');
                    }
                });
            }
        });

        db.run(`
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                studentId INTEGER,
                courseId INTEGER,
                teacherId INTEGER,
                rating INTEGER NOT NULL,
                comments TEXT,
                createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (courseId) REFERENCES courses(id),
                FOREIGN KEY (teacherId) REFERENCES teachers(id),
                FOREIGN KEY (studentId) REFERENCES users(id)
            )
        `, (createErr) => {
            if (createErr) console.error("Error creating feedback table:", createErr.message);
        });
    }
});

// Function to generate JWT token
const generateToken = (user) => {
    return jwt.sign({ id: user.id, username: user.username, role: user.role }, secretKey, { expiresIn: '1h' });
};

// Middleware to verify JWT token
const verifyToken = (req, res, next) => {
    const token = req.header('Authorization')?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'No token provided.' });
    }

    jwt.verify(token, secretKey, (err, decoded) => {
        if (err) {
            return res.status(401).json({ message: 'Invalid token.' });
        }
        req.user = decoded;
        next();
    });
};

// User Registration Endpoint
app.post('/api/register', async (req, res) => {
    const { username, password, role } = req.body; // Get role from request

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        db.run(
            'INSERT INTO Users (username, password, role) VALUES (?, ?, ?)', // Include role in insert
            [username, hashedPassword, role],
            function (err) {
                if (err) {
                    if (err.code === 'SQLITE_CONSTRAINT' && err.message.includes('UNIQUE constraint failed: Users.username')) {
                        return res.status(409).json({ message: 'Username already exists.' });
                    }
                    console.error('Registration error:', err.message);
                    return res.status(500).json({ message: 'Failed to register user.' });
                }
                const userId = this.lastID;
                db.get('SELECT id, username, role FROM Users WHERE id = ?', [userId], (err, user) => {
                    if (err) {
                        console.error('Error fetching user after registration:', err.message);
                        return res.status(500).json({ message: 'Failed to retrieve user data.' });
                    }
                    const token = generateToken(user);
                    res.status(201).json({ message: 'User registered successfully.', token, user });
                }); 
            }
        );
    } catch (error) {
        console.error('Password hashing error:', error);
        res.status(500).json({ message: 'Failed to hash password.' });
    }
});

// User Login Endpoint
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required.' });
    }

    db.get('SELECT * FROM Users WHERE username = ?', [username], async (err, user) => {
        if (err) {
            console.error('Login error:', err.message);
            return res.status(500).json({ message: 'Failed to login.' });
        }

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials.' });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (passwordMatch) {
            const token = generateToken(user);
            res.status(200).json({ message: 'Login successful.', token, user });
        } else {
            res.status(401).json({ message: 'Invalid credentials.' });
        }
    });
});

// Endpoint to get all feedback (for admin)
app.get('/api/feedback', verifyToken, (req, res) => {
    if (req.user.role === 'admin') {
        const query = `
            SELECT
                f.id,
                u.username AS studentUsername,
                c.name AS courseName,
                t.name AS teacherName,
                f.rating,
                f.comments,
                f.createdAt
            FROM
                feedback f
            JOIN
                users u ON f.studentId = u.id
            JOIN
                courses c ON f.courseId = c.id
            JOIN
                teachers t ON f.teacherId = t.id
            ORDER BY
                f.createdAt DESC;
        `;

        db.all(query, [], (err, rows) => {
            if (err) {
                console.error('Error fetching feedback:', err.message);
                return res.status(500).json({ message: 'Failed to fetch feedback.' });
            }
            res.json(rows);
        });
    } else {
        res.status(403).json({ message: 'Unauthorized access.' });
    }
});

// Endpoint to get courses
app.get('/api/courses', verifyToken, (req, res) => {
    db.all('SELECT id, name FROM courses', [], (err, rows) => {
        if (err) {
            console.error('Error fetching courses:', err.message);
            return res.status(500).json({ message: 'Failed to fetch courses.' });
        }
        res.json(rows);
    });
});

// Endpoint to get teachers
app.get('/api/teachers', verifyToken, (req, res) => {
    db.all('SELECT id, name FROM teachers', [], (err, rows) => {
        if (err) {
            console.error('Error fetching teachers:', err.message);
            return res.status(500).json({ message: 'Failed to fetch teachers.' });
        }
        res.json(rows);
    });
});

// Endpoint to submit feedback
app.post('/api/feedback', verifyToken, async (req, res) => {
    const { courseId, teacherId, rating, comments } = req.body;
    const studentId = req.user.id;

    if (!courseId && !teacherId) {
        return res.status(400).json({ message: 'Please select at least a course or a teacher.' });
    }
    if (!rating) {
        return res.status(400).json({ message: 'Rating is required.' });
    }

    db.run(
        'INSERT INTO feedback (studentId, courseId, teacherId, rating, comments) VALUES (?, ?, ?, ?, ?)',
        [studentId, courseId, teacherId, rating, comments],
        function (err) {
            if (err) {
                console.error('Error submitting feedback:', err.message);
                return res.status(500).json({ message: 'Failed to submit feedback.' });
            }
            res.status(201).json({ message: 'Feedback submitted successfully.' });
        }
    );
});

// Endpoint to view own feedback
app.get('/api/my-feedback', verifyToken, (req, res) => {
    const studentId = req.user.id;
    const query = `
        SELECT
            f.id,
            c.name AS courseName,
            t.name AS teacherName,
            f.rating,
            f.comments,
            f.createdAt
        FROM
            feedback f
        LEFT JOIN
            courses c ON f.courseId = c.id
        LEFT JOIN
            teachers t ON f.teacherId = t.id
        WHERE
            f.studentId = ?
        ORDER BY
            f.createdAt DESC;
    `;

    db.all(query, [studentId], (err, rows) => {
        if (err) {
            console.error('Error fetching own feedback:', err.message);
            return res.status(500).json({ message: 'Failed to fetch your feedback.' });
        }
        res.json(rows);
    });
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});