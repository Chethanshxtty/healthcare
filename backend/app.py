from flask import Flask, jsonify, request
import sqlite3
from datetime import datetime

app = Flask(__name__)

# Database Setup (Reference)
def init_db():
    conn = sqlite3.connect('healthcare.db')
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS patients 
                 (id TEXT PRIMARY KEY, name TEXT, age INTEGER, gender TEXT, mobile TEXT, address TEXT)''')
    c.execute('''CREATE TABLE IF NOT EXISTS visits 
                 (id TEXT PRIMARY KEY, patient_id TEXT, diagnosis TEXT, date TEXT)''')
    conn.commit()
    conn.close()

@app.route('/api/patients', methods=['GET'])
def get_patients():
    query = request.args.get('search')
    # ... Implementation to search in DB
    return jsonify({"status": "ok", "message": "List of patients"})

@app.route('/api/patients', methods=['POST'])
def create_patient():
    data = request.json
    # ... Insert into DB
    return jsonify({"status": "success", "id": "p_new"})

@app.route('/api/consultation', methods=['POST'])
def save_consultation():
    data = request.json
    # ... Save visit & medicines
    # ... Trigger WhatsApp API (Mock)
    return jsonify({"status": "success"})

if __name__ == '__main__':
    print("Starting Setup...")
    init_db()
    app.run(debug=True, port=5000)
