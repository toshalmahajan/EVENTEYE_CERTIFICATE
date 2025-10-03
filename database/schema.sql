-- Events table
CREATE TABLE events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    event_date DATE,
    organizer_name TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Participants table
CREATE TABLE participants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    registration_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events (id)
);

-- Certificates table
CREATE TABLE certificates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    participant_id INTEGER,
    event_id INTEGER,
    certificate_url TEXT,
    qr_code TEXT,
    sent_status TEXT DEFAULT 'pending',
    sent_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (participant_id) REFERENCES participants (id),
    FOREIGN KEY (event_id) REFERENCES events (id)
);

-- Certificate templates table
CREATE TABLE certificate_templates (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    template_data JSON,
    is_active BOOLEAN DEFAULT true,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Sample data
INSERT INTO events (name, description, event_date, organizer_name) VALUES 
('Tech Conference 2024', 'Annual technology conference', '2024-06-15', 'Tech Org'),
('Web Development Workshop', 'Hands-on web development training', '2024-07-20', 'Web Dev Community');

INSERT INTO participants (event_id, name, email) VALUES 
(1, 'John Doe', 'john@example.com'),
(1, 'Jane Smith', 'jane@example.com'),
(2, 'Mike Johnson', 'mike@example.com');