/**
 * Data Management Module
 * Handles LocalStorage and Mock Data
 */

const STORAGE_KEYS = {
    PATIENTS: 'hms_patients',
    DOCTORS: 'hms_doctors',
    VISITS: 'hms_visits',
    USERS: 'hms_users'
};

// Initial Mock Data to seed the system
const MOCK_DOCTORS = [
    { id: 'd1', name: 'Dr. Rajesh Kumar', qualification: 'MBBS, MD', regNo: 'MC12345', dept: 'General Medicine', verified: true },
    { id: 'd2', name: 'Dr. Anjali Gupta', qualification: 'MBBS', regNo: 'MC67890', dept: 'Pediatrics', verified: true },
    { id: 'd3', name: 'Dr. Unverified Guy', qualification: 'BAMS', regNo: 'TEMP001', dept: 'Ayurveda', verified: false }
];

const MOCK_PATIENTS = [
    { id: 'p1', name: 'Ramesh Singh', age: 45, gender: 'Male', address: 'Village Rampur', mobile: '9876543210', phoneType: 'Smartphone', regDate: '2025-10-10' },
    { id: 'p2', name: 'Sita Devi', age: 32, gender: 'Female', address: 'Village Kheri', mobile: '9876500000', phoneType: 'Basic', regDate: '2025-11-05' }
];

// Data Service
const DataService = {
    init() {
        if (!localStorage.getItem(STORAGE_KEYS.DOCTORS)) {
            localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(MOCK_DOCTORS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.PATIENTS)) {
            localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(MOCK_PATIENTS));
        }
        if (!localStorage.getItem(STORAGE_KEYS.VISITS)) {
            localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify([]));
        }
    },

    getDoctors(verifiedOnly = true) {
        const docs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCTORS) || '[]');
        return verifiedOnly ? docs.filter(d => d.verified) : docs;
    },

    createPatient(patientData) {
        const patients = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS) || '[]');
        const newPatient = {
            id: 'p' + Date.now(),
            ...patientData,
            regDate: new Date().toISOString().split('T')[0]
        };
        patients.push(newPatient);
        localStorage.setItem(STORAGE_KEYS.PATIENTS, JSON.stringify(patients));
        return newPatient;
    },

    searchPatients(query) {
        const patients = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS) || '[]');
        if (!query) return [];
        query = query.toLowerCase();
        return patients.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.mobile.includes(query) || 
            p.id.toLowerCase().includes(query)
        );
    },

    addVisit(visitData) {
        const visits = JSON.parse(localStorage.getItem(STORAGE_KEYS.VISITS) || '[]');
        const newVisit = {
            id: 'v' + Date.now(),
            timestamp: new Date().toISOString(),
            ...visitData
        };
        visits.push(newVisit);
        localStorage.setItem(STORAGE_KEYS.VISITS, JSON.stringify(visits));
        
        // Handle Reminders (Simulation)
        if (newVisit.nextVisitDate) {
           this.scheduleReminder(newVisit); 
        }
        return newVisit;
    },

    getPatientHistory(patientId) {
        const visits = JSON.parse(localStorage.getItem(STORAGE_KEYS.VISITS) || '[]');
        return visits.filter(v => v.patientId === patientId).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    },

    scheduleReminder(visit) {
        // Logic to simulate scheduling a WhatsApp/Call reminder
        console.log(`[System] Scheduled Reminder for ${visit.nextVisitDate}. Type: ${visit.patientPhoneType === 'Smartphone' ? 'WhatsApp' : 'Voice Call'}`);
    }
};

DataService.init();
