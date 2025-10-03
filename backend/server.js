const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

// Demo data (in-memory database for hackathon)
let events = [
    { id: 1, name: 'Tech Conference 2024', date: '2024-06-15', organizer: 'Tech Org' },
    { id: 2, name: 'Web Development Workshop', date: '2024-07-20', organizer: 'Web Dev Community' }
];

let participants = [
    { id: 1, name: 'John Doe', email: 'john@example.com', eventId: 1, status: 'Delivered' },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', eventId: 1, status: 'Pending' },
    { id: 3, name: 'Mike Johnson', email: 'mike@example.com', eventId: 2, status: 'Delivered' }
];

let certificates = [];

// API Routes
app.get('/api/events', (req, res) => {
    res.json(events);
});

app.get('/api/participants', (req, res) => {
    res.json(participants);
});

app.post('/api/certificates/generate', (req, res) => {
    const { participantName, eventName, eventDate, organizerName } = req.body;
    
    const certificate = {
        id: certificates.length + 1,
        participantName,
        eventName, 
        eventDate,
        organizerName,
        generatedAt: new Date().toISOString(),
        downloadUrl: `/api/certificates/download/${certificates.length + 1}`
    };
    
    certificates.push(certificate);
    
    res.json({ 
        success: true, 
        message: 'Certificate generated successfully!',
        certificate 
    });
});

app.get('/api/certificates/download/:id', (req, res) => {
    const certificate = certificates.find(c => c.id == req.params.id);
    if (!certificate) {
        return res.status(404).json({ error: 'Certificate not found' });
    }
    
    res.json({ 
        success: true, 
        message: 'Certificate download ready!',
        certificate 
    });
});

app.post('/api/certificates/send', (req, res) => {
    const { email, participantName } = req.body;
    
    // Simulate email sending
    setTimeout(() => {
        res.json({ 
            success: true, 
            message: `Certificate sent to ${email} for ${participantName}` 
        });
    }, 1000);
});

app.post('/api/certificates/bulk-send', (req, res) => {
    const { participantIds } = req.body;
    
    // Simulate bulk sending
    setTimeout(() => {
        res.json({ 
            success: true, 
            message: `Certificates sent to ${participantIds.length} participants` 
        });
    }, 2000);
});

app.post('/api/participants/upload', (req, res) => {
    const newParticipants = [
        { id: participants.length + 1, name: 'Alice Brown', email: 'alice@example.com', eventId: 1, status: 'Pending' },
        { id: participants.length + 2, name: 'Bob Wilson', email: 'bob@example.com', eventId: 2, status: 'Pending' }
    ];
    
    participants = [...participants, ...newParticipants];
    
    res.json({ 
        success: true, 
        message: 'Participants uploaded successfully!',
        count: newParticipants.length 
    });
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

app.listen(PORT, () => {
    console.log(`🚀 EventEye Certificate System running on http://localhost:${PORT}`);
    console.log(`✅ Backend API ready!`);
    console.log(`📧 Certificate generation: POST /api/certificates/generate`);
    console.log(`👥 Participant management: GET /api/participants`);
});