// Main Application JavaScript
class CertificateApp {
    constructor() {
        this.currentSection = 'dashboard';
        this.participants = [];
        this.events = [];
        this.certificates = [];
        this.init();
    }

    async init() {
        this.setupEventListeners();
        await this.loadDataFromBackend();
        this.showSection('dashboard');
        this.updateDashboardStats();
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.getAttribute('href').substring(1);
                this.showSection(section);
            });
        });

        // Certificate form
        document.getElementById('certificateForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.generateCertificate();
        });

        // Real-time preview updates
        ['participantName', 'eventName', 'eventDate', 'organizerName'].forEach(id => {
            document.getElementById(id).addEventListener('input', () => this.updatePreview());
        });
    }

    showSection(section) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(sec => {
            sec.style.display = 'none';
        });

        // Show selected section
        document.getElementById(section).style.display = 'block';

        // Update active nav link
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[href="#${section}"]`).classList.add('active');

        this.currentSection = section;
    }

    updatePreview() {
        const name = document.getElementById('participantName').value || '[Participant Name]';
        const event = document.getElementById('eventName').value || '[Event Name]';
        const date = document.getElementById('eventDate').value || '[Event Date]';
        const organizer = document.getElementById('organizerName').value || '[Organizer Name]';
        
        document.getElementById('previewName').textContent = name;
        document.getElementById('previewEvent').textContent = event;
        document.getElementById('previewDate').textContent = this.formatDate(date);
        document.getElementById('previewOrganizer').textContent = organizer;
        
        // Generate a simple certificate ID
        const certId = 'EVT-' + Math.random().toString(36).substr(2, 9).toUpperCase();
        document.getElementById('previewCertId').textContent = certId;
    }

    formatDate(dateString) {
        if (!dateString || dateString === '[Event Date]') return dateString;
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }

    async loadDataFromBackend() {
        this.showLoading(true);
        try {
            const [eventsResponse, participantsResponse] = await Promise.all([
                fetch('/api/events'),
                fetch('/api/participants')
            ]);

            if (!eventsResponse.ok || !participantsResponse.ok) {
                throw new Error('Failed to load data from server');
            }

            this.events = await eventsResponse.json();
            this.participants = await participantsResponse.json();
            
            this.renderParticipantsTable();
            this.updateDashboardStats();
            this.renderTemplates();
            
            console.log('✅ Data loaded successfully from backend');
        } catch (error) {
            console.error('Error loading data:', error);
            this.loadSampleData();
            document.getElementById('connectionStatus').className = 'badge bg-warning';
            document.getElementById('connectionStatus').textContent = 'Offline Mode';
        }
        this.showLoading(false);
    }

    loadSampleData() {
        // Fallback sample data
        this.events = [
            { id: 1, name: 'Tech Conference 2024', date: '2024-06-15', organizer: 'Tech Org' }
        ];
        
        this.participants = [
            { id: 1, name: 'John Doe', email: 'john@example.com', eventId: 1, status: 'Delivered' },
            { id: 2, name: 'Jane Smith', email: 'jane@example.com', eventId: 1, status: 'Pending' }
        ];
        
        this.renderParticipantsTable();
        this.updateDashboardStats();
        this.renderTemplates();
    }

    renderParticipantsTable() {
        const tbody = document.querySelector('#participantsTable tbody');
        tbody.innerHTML = '';

        this.participants.forEach(participant => {
            const event = this.events.find(e => e.id === participant.eventId);
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${participant.name}</td>
                <td>${participant.email}</td>
                <td>${event ? event.name : 'N/A'}</td>
                <td><span class="badge status-${participant.status.toLowerCase()}">${participant.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-primary" onclick="app.generateForParticipant('${participant.name}', '${participant.email}')">
                        <i class="fas fa-certificate"></i>
                    </button>
                    <button class="btn btn-sm btn-success" onclick="app.sendCertificate('${participant.email}', '${participant.name}')">
                        <i class="fas fa-paper-plane"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    renderTemplates() {
        const templatesGrid = document.getElementById('templatesGrid');
        const templates = [
            { name: 'Classic', description: 'Traditional certificate design', color: 'primary' },
            { name: 'Modern', description: 'Contemporary design with clean lines', color: 'success' },
            { name: 'Elegant', description: 'Sophisticated design for formal events', color: 'info' }
        ];

        templatesGrid.innerHTML = templates.map(template => `
            <div class="col-md-4 mb-4">
                <div class="card template-card border-${template.color}">
                    <div class="card-body text-center">
                        <i class="fas fa-certificate fa-3x text-${template.color} mb-3"></i>
                        <h5 class="card-title">${template.name}</h5>
                        <p class="card-text text-muted">${template.description}</p>
                        <button class="btn btn-outline-${template.color}" onclick="app.selectTemplate('${template.name}')">
                            Select Template
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateDashboardStats() {
        document.getElementById('totalEvents').textContent = this.events.length;
        document.getElementById('totalParticipants').textContent = this.participants.length;
        
        const deliveredCerts = this.participants.filter(p => p.status === 'Delivered').length;
        document.getElementById('totalCertificates').textContent = deliveredCerts;
        
        const deliveryRate = this.participants.length > 0 ? 
            Math.round((deliveredCerts / this.participants.length) * 100) : 0;
        document.getElementById('deliveryRate').textContent = deliveryRate + '%';
    }

    async generateCertificate() {
        const formData = {
            participantName: document.getElementById('participantName').value,
            participantEmail: document.getElementById('participantEmail').value,
            eventName: document.getElementById('eventName').value,
            eventDate: document.getElementById('eventDate').value,
            organizerName: document.getElementById('organizerName').value
        };

        // Validate form
        if (!this.validateForm(formData)) return;

        this.showLoading(true);
        
        try {
            const response = await fetch('/api/certificates/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            
            if (result.success) {
                this.showNotification(`✅ Certificate generated for ${formData.particantName}!`, 'success');
                
                // Simulate download
                setTimeout(() => {
                    this.showNotification('📄 Certificate downloaded successfully!', 'info');
                }, 1000);
                
                this.addRecentActivity(`Generated certificate for ${formData.participantName}`);
                this.updateDashboardStats();
            }
        } catch (error) {
            console.error('Error generating certificate:', error);
            this.showNotification('❌ Failed to generate certificate', 'error');
        }
        
        this.showLoading(false);
    }

    async generateAndSend() {
        const formData = {
            participantName: document.getElementById('participantName').value,
            participantEmail: document.getElementById('participantEmail').value,
            eventName: document.getElementById('eventName').value,
            eventDate: document.getElementById('eventDate').value,
            organizerName: document.getElementById('organizerName').value
        };

        if (!this.validateForm(formData)) return;

        this.showLoading(true);
        
        try {
            // First generate certificate
            const generateResponse = await fetch('/api/certificates/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            const generateResult = await generateResponse.json();
            
            if (generateResult.success) {
                // Then send it via email
                const sendResponse = await fetch('/api/certificates/send', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        email: formData.participantEmail,
                        participantName: formData.participantName
                    })
                });

                const sendResult = await sendResponse.json();
                
                if (sendResult.success) {
                    this.showNotification(`✅ Certificate sent to ${formData.participantEmail}!`, 'success');
                    this.addRecentActivity(`Sent certificate to ${formData.participantName}`);
                }
            }
        } catch (error) {
            console.error('Error generating and sending certificate:', error);
            this.showNotification('❌ Failed to send certificate', 'error');
        }
        
        this.showLoading(false);
    }

    validateForm(formData) {
        for (let key in formData) {
            if (!formData[key]) {
                this.showNotification(`❌ Please fill in all required fields`, 'error');
                return false;
            }
        }
        return true;
    }

    generateForParticipant(name, email) {
        document.getElementById('participantName').value = name;
        document.getElementById('participantEmail').value = email;
        this.showSection('certificates');
        this.updatePreview();
    }

    async sendCertificate(email, name) {
        this.showLoading(true);
        
        try {
            const response = await fetch('/api/certificates/send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, participantName: name })
            });

            const result = await response.json();
            
            if (result.success) {
                this.showNotification(`✅ ${result.message}`, 'success');
                this.addRecentActivity(`Sent certificate to ${name}`);
            }
        } catch (error) {
            console.error('Error sending certificate:', error);
            this.showNotification('❌ Failed to send certificate', 'error');
        }
        
        this.showLoading(false);
    }

    async sendBulkCertificates() {
        if (this.participants.length === 0) {
            this.showNotification('❌ No participants available', 'error');
            return;
        }

        this.showLoading(true);
        
        try {
            const participantIds = this.participants.map(p => p.id);
            const response = await fetch('/api/certificates/bulk-send', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ participantIds })
            });

            const result = await response.json();
            
            if (result.success) {
                this.showNotification(`✅ ${result.message}`, 'success');
                this.addRecentActivity(`Bulk sent ${result.sent} certificates`);
            }
        } catch (error) {
            console.error('Error sending bulk certificates:', error);
            this.showNotification('❌ Failed to send bulk certificates', 'error');
        }
        
        this.showLoading(false);
    }

    async uploadParticipants() {
        this.showLoading(true);
        
        try {
            const response = await fetch('/api/participants/upload', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });

            const result = await response.json();
            
            if (result.success) {
                this.showNotification(`✅ ${result.message}`, 'success');
                await this.loadDataFromBackend(); // Reload data
                this.addRecentActivity(`Uploaded ${result.count} participants`);
            }
        } catch (error) {
            console.error('Error uploading participants:', error);
            this.showNotification('❌ Failed to upload participants', 'error');
        }
        
        this.showLoading(false);
    }

    exportParticipants() {
        this.showNotification('📊 Exporting participants data...', 'info');
        // In real app, this would generate and download CSV
        setTimeout(() => {
            this.showNotification('✅ Participants data exported successfully!', 'success');
        }, 1500);
    }

    resetCertificateForm() {
        document.getElementById('certificateForm').reset();
        this.updatePreview();
    }

    selectTemplate(templateName) {
        this.showNotification(`🎨 Selected ${templateName} template`, 'info');
    }

    createNewTemplate() {
        this.showNotification('🆕 Create new template functionality', 'info');
    }

    async refreshData() {
        await this.loadDataFromBackend();
        this.showNotification('🔄 Data refreshed successfully!', 'success');
    }

    addRecentActivity(message) {
        const activityDiv = document.getElementById('recentActivity');
        const timestamp = new Date().toLocaleTimeString();
        
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item mb-2';
        activityItem.innerHTML = `
            <div class="d-flex justify-content-between">
                <span>${message}</span>
                <small class="text-muted">${timestamp}</small>
            </div>
        `;
        
        // Add to top
        if (activityDiv.firstChild) {
            activityDiv.insertBefore(activityItem, activityDiv.firstChild);
        } else {
            activityDiv.appendChild(activityItem);
        }
        
        // Limit to 5 items
        const items = activityDiv.getElementsByClassName('activity-item');
        if (items.length > 5) {
            activityDiv.removeChild(items[items.length - 1]);
        }
    }

    showNotification(message, type = 'info') {
        // Simple notification using alert for demo
        const bgColor = type === 'success' ? '#d4edda' : type === 'error' ? '#f8d7da' : '#d1ecf1';
        const color = type === 'success' ? '#155724' : type === 'error' ? '#721c24' : '#0c5460';
        
        // Create temporary notification element
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 5px;
            color: ${color};
            background-color: ${bgColor};
            border: 1px solid;
            border-color: ${color}20;
            z-index: 10000;
            max-width: 300px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 3000);
    }

    showLoading(show) {
        document.getElementById('loadingSpinner').style.display = show ? 'block' : 'none';
    }
}

// Initialize app when DOM is loaded
let app;
document.addEventListener('DOMContentLoaded', () => {
    app = new CertificateApp();
});