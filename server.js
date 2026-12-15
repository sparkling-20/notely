
const dns = require('node:dns');
dns.setServers(['8.8.8.8']);

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const path = require('node:path');

const connectDB = require('./database/connectDB.js');
const Requestlogger = require('./middlewares/logger.js');
const errorhandler = require('./middlewares/errorHandler.js');

const noteRoutes = require('./routes/note.route');
const authRoutes = require('./routes/auth.route');

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to database
connectDB();

// Middleware
app.use(express.json());
app.use(cors());
app.use(Requestlogger);

// Serve CSS and JavaScript
app.use('/css', express.static(path.join(__dirname, 'css')));
app.use('/js', express.static(path.join(__dirname, 'js')));

// Serve frontend HTML files
app.use(express.static(path.join(__dirname, 'html')));

// Homepage
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'html', 'index.html'));
});

// API routes
app.use('/api/notes', noteRoutes);
app.use('/api/auth', authRoutes);

// Error handling
app.use(errorhandler);

// Start server
app.listen(PORT, () => {
    console.log(`Server is listening on Port ${PORT}`);
});
