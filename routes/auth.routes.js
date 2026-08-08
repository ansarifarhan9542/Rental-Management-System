const express = require('express');
const router = express.Router();

// Placeholder for Login
router.post('/login', (req, res) => {
    res.json({ message: "Login endpoint reached" });
});

// Placeholder for Registration
router.post('/register', (req, res) => {
    res.json({ message: "Register endpoint reached" });
});

module.exports = router;
