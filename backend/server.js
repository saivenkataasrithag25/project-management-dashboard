require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('path');

const authMiddleware = require('./middleware/authMiddleware');

const {
    securityHeaders,
    loginRateLimit
} = require('./middleware/security');

const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const projectRoutes = require('./routes/projectRoutes');
const taskRoutes = require('./routes/taskRoutes');
const teamRoutes = require('./routes/teamRoutes');
const advancedRoutes = require('./routes/advancedRoutes');

const app = express();

// Security
app.use(securityHeaders);

app.use(cors({
    origin: process.env.CLIENT_ORIGIN ||
        'http://localhost:3000'
}));

// Body parsing
app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

// Frontend static files
app.use(express.static(
    path.join(__dirname, '../public')
));

// Authentication routes
app.use('/api/auth/login', loginRateLimit);

app.use('/api/auth', authRoutes);

// Protected API routes
app.use(
    '/api/dashboard',
    authMiddleware,
    dashboardRoutes
);

app.use(
    '/api/projects',
    authMiddleware,
    projectRoutes
);

app.use(
    '/api/tasks',
    authMiddleware,
    taskRoutes
);

app.use(
    '/api/team',
    authMiddleware,
    teamRoutes
);

app.use(
    '/api/advanced',
    authMiddleware,
    advancedRoutes
);

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        message: 'Project Management Dashboard API is running'
    });
});

// Frontend pages
app.get('/', (req, res) => {
    res.sendFile(
        path.join(__dirname, '../public/login.html')
    );
});

app.get('/login', (req, res) => {
    res.sendFile(
        path.join(__dirname, '../public/login.html')
    );
});

app.get('/dashboard', (req, res) => {
    res.sendFile(
        path.join(__dirname, '../public/index.html')
    );
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        message: 'Route not found'
    });
});

// Start server
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(
        `Project Management Dashboard running at http://localhost:${PORT}`
    );
});