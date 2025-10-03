const express = require('express');
const multer = require('multer');
const router = express.Router();
const upload = multer({ dest: 'uploads/' });

// Get all participants
router.get('/', (req, res) => {
    // In real app, this would fetch from database
    const participants = [
        { id: 1, name: 'John Doe', email: 'john@example.com', event: 'Tech Conference 2024', status: 'Delivered' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com', event: 'Web Development Workshop', status: 'Pending' }
    ];
    res.json(participants);
});

// Upload participants via CSV
router.post('/upload', upload.single('csvFile'), (req, res) => {
    // CSV processing logic would go here
    res.json({ message: 'Participants uploaded successfully', file: req.file });
});

// Export participants
router.get('/export', (req, res) => {
    // Export logic would go here
    res.json({ message: 'Export functionality' });
});

module.exports = router;