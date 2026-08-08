require('dotenv').config();
const express = require('express');
const cors = require('cors');

// Import Database Connection (executes the test connection)
const db = require('./config/db');

// Import Routes
const authRoutes = require('./routes/auth.routes');

const app = express();

// Middleware
app.use(cors()); // Allows frontend to communicate with backend
app.use(express.json()); // Parses incoming JSON requests
app.use(express.urlencoded({ extended: true })); 

// Mount Routes
app.use('/api/auth', authRoutes);

// Root Health Check Route
app.get('/', (req, res) => {
    res.json({ 
        status: 'success', 
        message: 'Rental Management API is running' 
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ 
        status: 'error', 
        message: 'Something went wrong on the server!' 
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});