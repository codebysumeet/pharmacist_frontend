import React, { useState } from 'react';
import { User, Plus, Send, X, ShieldAlert } from 'lucide-react';

export default function DoctorSimulator({ isOpen, onClose, inventory }) {
  const [patientName, setPatientName] = useState('John Doe');
  const [doctorName, setDoctorName] = useState('Dr. Gregory House');
  const [selectedMeds, setSelectedMeds] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pre-filled medicine options
  const defaultMeds = [
    { name: "Amoxicillin 500mg", qty: 15, dosage: "1 tab three times daily for 5 days" },
    { name: "Paracetamol 500mg", qty: 10, dosage: "1 tab every 6 hours as needed" },
    { name: "Metformin 850mg", qty: 60, dosage: "1 tab twice daily with meals" },
    { name: "Ibuprofen 400mg", qty: 20, dosage: "1 tab twice daily as needed" },
    { name: "Albuterol Inhaler", qty: 3, dosage: "2 puffs every 4 hours as needed" },
    // A quantity that will force a critical stock alert (Metformin stock is 35, Albuterol is 12)
    { name: "Metformin 850mg (Force Alert)", nameVal: "Metformin 850mg", qty: 100, dosage: "1 tab daily (Stock Deficit Test)" },
    { name: "Albuterol Inhaler (Force Alert)", nameVal: "Albuterol Inhaler", qty: 25, dosage: "2 puffs daily (Stock Deficit Test)" }
  ];

  const handleAddMedicine = (med) => {
    const name = med.nameVal || med.name;
    const existing = selectedMeds.find(m => m.name === name);
    if (existing) {
      setSelectedMeds(selectedMeds.map(m => m.name === name ? { ...m, qty: m.qty + med.qty } : m));
    } else {
      setSelectedMeds([...selectedMeds, { name, qty: med.qty, dosage: med.dosage }]);
    }
  };

  const handleRemoveMedicine = (idx) => {
    setSelectedMeds(selectedMeds.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedMeds.length === 0) {
      alert('Please add at least one medicine to the prescription.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientName,
          doctorName,
          medicines: selectedMeds
        })
      });

      if (response.ok) {
        setSelectedMeds([]);
        // Close simulator panel
        onClose();
      } else {
        const err = await response.json();
        alert(`Error: ${err.message}`);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to connect to the backend server.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`simulator-panel ${isOpen ? 'open' : ''}`}>
      <div className="sim-header">
        <span className="sim-title">Doctor Simulation Console</span>
        <button className="sim-close" onClick={onClose}>
          <X size={16} />
        </button>
      </div>

      <form className="sim-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label">Patient Name</label>
          <input
            type="text"
            className="form-input"
            value={patientName}
            onChange={(e) => setPatientName(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Prescribing Doctor</label>
          <input
            type="text"
            className="form-input"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            required
          />
        </div>

        {/* Selected medicines display */}
        <div className="form-group">
          <label className="form-label">Selected Medicines ({selectedMeds.length})</label>
          {selectedMeds.length === 0 ? (
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic', padding: '6px' }}>
              No medicines added yet
            </div>
          ) : (
            <div className="meds-simulator-list">
              {selectedMeds.map((med, idx) => (
                <div key={idx} className="med-sim-item">
                  <span>{med.qty}x {med.name}</span>
                  <button type="button" className="remove-med-btn" onClick={() => handleRemoveMedicine(idx)}>
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick select catalog */}
        <div className="form-group">
          <label className="form-label">Quick Add Medicines</label>
          <div className="quick-adds">
            {defaultMeds.map((med, idx) => (
              <button
                key={idx}
                type="button"
                className="quick-add-btn"
                onClick={() => handleAddMedicine(med)}
              >
                + {med.name}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', marginTop: '8px' }}
          disabled={loading}
        >
          <Send size={16} />
          {loading ? 'Sending Prescription...' : 'Emit Doctor Prescription'}
        </button>
      </form>
    </div>
  );
}
