const App = {
    init() {
        this.cacheDOM();
        this.bindEvents();
        this.loadDashboard();
        this.renderDoctors();
    },

    cacheDOM() {
        this.pages = document.querySelectorAll('.page');
        this.navItems = document.querySelectorAll('.nav-item');
        this.forms = {
            registration: document.getElementById('form-registration'),
            consultation: document.getElementById('form-consultation')
        };
        this.consultSearch = document.getElementById('consult-search');
        this.medicineList = document.getElementById('medicine-list');
    },

    bindEvents() {
        this.forms.registration.addEventListener('submit', (e) => this.handleRegistration(e));
        this.forms.consultation.addEventListener('submit', (e) => this.handleConsultation(e));

        // Initial med row
        this.addMedicineRow();
    },

    navigateTo(pageId) {
        // Hide all pages
        this.pages.forEach(p => p.classList.remove('active'));
        this.navItems.forEach(n => n.classList.remove('active'));

        // Show target
        const target = document.getElementById(`page-${pageId}`);
        if (target) target.classList.add('active');

        // Update nav
        const navItem = [...this.navItems].find(item => item.textContent.toLowerCase().includes(pageId));
        if (navItem) navItem.classList.add('active');

        if (pageId === 'admin') this.renderAdmin();
    },

    loadDashboard() {
        const patients = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS) || '[]');
        const visits = JSON.parse(localStorage.getItem(STORAGE_KEYS.VISITS) || '[]');

        document.getElementById('stat-patients').textContent = patients.length;
        document.getElementById('stat-visits').textContent = visits.filter(v =>
            v.timestamp.startsWith(new Date().toISOString().split('T')[0])
        ).length;

        // Load recent activity table
        const tbody = document.querySelector('#dashboard-table tbody');
        tbody.innerHTML = visits.slice(-5).reverse().map(v => `
            <tr>
                <td>#${v.id.slice(-4)}</td>
                <td>${v.patientName}</td>
                <td>${v.doctorName}</td>
                <td>${v.timestamp.split('T')[0]}</td>
                <td><span class="badge badge-success">Completed</span></td>
            </tr>
        `).join('');
    },

    renderDoctors() {
        const docs = DataService.getDoctors(true);
        const select = document.getElementById('consult-doctor');
        select.innerHTML = docs.map(d =>
            `<option value="${d.id}">${d.name} (${d.dept})</option>`
        ).join('');
    },

    handleRegistration(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const data = Object.fromEntries(formData.entries());

        const newPatient = DataService.createPatient(data);
        alert(`Patient Registered Successfully! ID: ${newPatient.id}`);
        e.target.reset();
        this.navigateTo('dashboard');
        this.loadDashboard();
    },

    searchPatientForConsult() {
        const query = this.consultSearch.value;
        const results = DataService.searchPatients(query);
        const container = document.getElementById('consult-patient-results');

        if (results.length === 0) {
            container.innerHTML = `<p style="color: var(--grey)">No patients found. <a href="#" onclick="App.navigateTo('registration')">Register new?</a></p>`;
            return;
        }

        container.innerHTML = results.map(p => `
            <div class="card" style="padding: 1rem; border: 1px solid #e2e8f0; cursor: pointer; display: flex; justify-content: space-between; align-items: center;" onclick="App.selectPatientForConsult('${p.id}')">
                <div>
                    <strong>${p.name}</strong> (${p.age} / ${p.gender})<br>
                    <small>${p.mobile} | ${p.address}</small>
                </div>
                <button class="btn btn-secondary btn-sm">Select</button>
            </div>
        `).join('');
    },

    selectPatientForConsult(id) {
        const patients = JSON.parse(localStorage.getItem(STORAGE_KEYS.PATIENTS) || '[]');
        const p = patients.find(patient => patient.id === id);
        if (!p) return;

        document.getElementById('consult-form-container').style.display = 'block';
        document.getElementById('consult-patient-name').textContent = p.name;
        document.getElementById('consult-patient-id').value = p.id;
        document.getElementById('consult-patient-phone-type').value = p.phoneType || 'Basic'; // Store for reminder logic

        // Scroll to form
        document.getElementById('consult-form-container').scrollIntoView({ behavior: 'smooth' });
    },

    addMedicineRow() {
        const div = document.createElement('div');
        div.className = 'grid grid-3';
        div.style.marginBottom = '10px';
        div.innerHTML = `
            <input type="text" name="med_name[]" placeholder="Medicine Name" required>
            <input type="text" name="med_dosage[]" placeholder="Dose (e.g. 1-0-1)" required>
            <input type="text" name="med_duration[]" placeholder="Duration (e.g. 5 days)" required>
        `;
        this.medicineList.appendChild(div);
    },

    handleConsultation(e) {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        // Extract Medicines manually since they are arrays
        const medNames = [...form.querySelectorAll('input[name="med_name[]"]')].map(i => i.value);
        const medDosages = [...form.querySelectorAll('input[name="med_dosage[]"]')].map(i => i.value);
        const medDurations = [...form.querySelectorAll('input[name="med_duration[]"]')].map(i => i.value);

        const meds = medNames.map((name, i) => ({
            name, dosage: medDosages[i], duration: medDurations[i]
        }));

        const doctorSelect = document.getElementById('consult-doctor');
        const doctorName = doctorSelect.options[doctorSelect.selectedIndex].text;

        const visitData = {
            patientId: formData.get('patientId'),
            patientName: document.getElementById('consult-patient-name').textContent, // Hack for display
            patientPhoneType: formData.get('patientPhoneType'),
            doctorId: formData.get('doctorId'),
            doctorName: doctorName,
            location: formData.get('location'),
            problems: formData.get('problems'),
            diagnosis: formData.get('diagnosis'),
            nextVisitDate: formData.get('nextVisitDate'),
            medicines: meds
        };

        const newVisit = DataService.addVisit(visitData);
        alert('Consultation Saved!');

        this.renderSlip(newVisit);
        this.navigateTo('slip');
        form.reset();
        document.getElementById('consult-form-container').style.display = 'none';

        // Reload history/stats
        this.loadDashboard();
    },

    renderSlip(visit) {
        const doctors = DataService.getDoctors(false);
        const doc = doctors.find(d => d.id === visit.doctorId) || {};

        const container = document.getElementById('slip-content');
        container.innerHTML = `
            <!-- FRONT SIDE -->
            <div class="slip-page" style="page-break-after: always; min-height: 90vh; position: relative;">
                <div class="rx-header">
                    <h2>Rural Health Mission - Patient Slip</h2>
                    <p>${visit.location}</p>
                </div>
                
                <div class="rx-split">
                    <div>
                        <p><strong>Date:</strong> ${visit.timestamp.split('T')[0]}</p>
                        <p><strong>Patient Name:</strong> ${visit.patientName}</p>
                        <p><strong>Patient ID:</strong> ${visit.patientId}</p>
                    </div>
                    <div style="text-align: right;">
                        <p><strong>Dr. ${doc.name || visit.doctorName}</strong></p>
                        <p>${doc.qualification} (${doc.dept})</p>
                        <p>Reg No: ${doc.regNo}</p>
                    </div>
                </div>

                <hr style="margin: 20px 0;">

                <div style="margin-bottom: 30px;">
                    <h3>Diagnosis / Observations</h3>
                    <p><strong>Problems:</strong> ${visit.problems}</p>
                    <p><strong>Diagnosis:</strong> ${visit.diagnosis}</p>
                </div>

                <div style="position: absolute; bottom: 50px; left: 0; width: 100%;">
                     <p><strong>Next Visit Date:</strong> ${visit.nextVisitDate || 'Not Scheduled'}</p>
                </div>
            </div>

            <!-- BACK SIDE -->
            <div class="slip-page" style="padding-top: 2rem;">
                <h3 style="text-align: center; margin-bottom: 1rem;">Prescribed Medicines</h3>
                <table style="width: 100%; border-collapse: collapse; border: 1px solid #000;">
                    <thead>
                        <tr style="background: #eee;">
                            <th style="border: 1px solid #000; padding: 10px;">Medicine</th>
                            <th style="border: 1px solid #000; padding: 10px;">Dosage & Timing</th>
                            <th style="border: 1px solid #000; padding: 10px;">Duration</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${visit.medicines.map(m => `
                            <tr>
                                <td style="border: 1px solid #000; padding: 10px;">${m.name}</td>
                                <td style="border: 1px solid #000; padding: 10px;">${m.dosage}</td>
                                <td style="border: 1px solid #000; padding: 10px;">${m.duration}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
                
                <div style="margin-top: 50px; display: flex; justify-content: space-between;">
                    <div>
                        <p>Hospital Stamp</p>
                    </div>
                    <div>
                        <p>Doctor's Signature</p>
                    </div>
                </div>
            </div>
        `;
    },

    loadHistory(query, type = 'id') {
        query = query || document.getElementById('history-search').value;
        if (!query) return;

        const visits = DataService.getPatientHistory(query);
        const container = document.getElementById('history-timeline');

        if (visits.length === 0) {
            container.innerHTML = '<p>No history found for ID: ' + query + '</p>';
            return;
        }

        container.innerHTML = `<div style="border-left: 2px solid var(--primary); padding-left: 20px;">
            ${visits.map(v => `
                <div style="margin-bottom: 2rem; position: relative;">
                    <div style="position: absolute; left: -29px; top: 0; width: 16px; height: 16px; background: var(--primary); border-radius: 50%;"></div>
                    <small style="color: var(--grey)">${v.timestamp.split('T')[0]}</small>
                    <h4 style="margin: 5px 0;">${v.diagnosis}</h4>
                    <p><strong>Dr:</strong> ${v.doctorName} (${v.location})</p>
                    <p><strong>Meds:</strong> ${v.medicines.map(m => m.name).join(', ')}</p>
                </div>
            `).join('')}
        </div>`;
    },

    renderAdmin() {
        const docs = DataService.getDoctors(false); // get all
        const tbody = document.querySelector('#admin-doc-table tbody');
        if (!tbody) return;
        tbody.innerHTML = docs.map(d => `
            <tr>
                <td>${d.name}<br><small>${d.dept}</small></td>
                <td>${d.regNo}</td>
                <td>${d.verified ? '<span class="badge badge-success">Verified</span>' : '<span class="badge badge-warning">Pending</span>'}</td>
                <td>
                    <button class="btn btn-secondary" onclick="App.toggleDoctor('${d.id}')">
                        ${d.verified ? 'Revoke Action' : 'Verify License'}
                    </button>
                </td>
            </tr>
        `).join('');
    },

    toggleDoctor(id) {
        const docs = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCTORS) || '[]');
        const doc = docs.find(d => d.id === id);
        if (doc) {
            doc.verified = !doc.verified;
            localStorage.setItem(STORAGE_KEYS.DOCTORS, JSON.stringify(docs));
            this.renderAdmin();
            this.renderDoctors(); // update dropdowns
        }
    }
};

// Start
document.addEventListener('DOMContentLoaded', () => App.init());
