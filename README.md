# Rural Health Connect - Responsive Web Application

A responsive healthcare management system designed for Rural Hospitals and PHCs. 
Built with a focus on **Offline-First** capability, **Rich Aesthetics**, and **Simplicity**.

## features
- **Role-Based Access**: Doctor, Operator, Admin (Simulated).
- **Patient Registration**: Tracks demographics and phone types (Smart vs Basic).
- **Consultation Workflow**: Diagnosis, Medicine Prescription, and Next Visit scheduling.
- **Auto-Slip Generation**: Printable A5/A4 slips with Front/Back support.
- **Appointment Reminders**: Logic for WhatsApp/Voice call handling.
- **Offline Capable**: Uses LocalStorage for data persistence without a server.

## How to Run
1. **Frontend (Ready to Use)**:
   - Simply open `index.html` in any modern web browser (Chrome, Edge, Firefox).
   - No installation required.
   - The app will store data in your browser's local storage.

2. **Backend (Optional)**:
   - A `backend/app.py` file is included as a reference implementation for a Flask/Python backend.
   - To run the backend (requires Python):
     ```bash
     pip install flask
     python backend/app.py
     ```

## Tech Stack
- **Frontend**: HTML5, Vanilla CSS3 (Glassmorphism), JavaScript (ES6+).
- **Data**: LocalStorage (Prototype) / SQL (Production Ready Architecture).
- **Design**: Responsive, Mobile-First, Print-optimized.

## Project Structure
- `index.html`: Main application entry.
- `css/`: Styling assets.
- `js/`: Application logic (`app.js`) and Data simulation (`data.js`).
- `backend/`: Server-side reference implementation.
