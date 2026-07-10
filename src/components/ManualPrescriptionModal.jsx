import React, { useState } from 'react';
import { X, Plus, Trash2, Send, FileText, User, Stethoscope, Calendar } from 'lucide-react';

export default function ManualPrescriptionModal({ isOpen, onClose, onSubmit }) {
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [patientAge, setPatientAge] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [doctorId, setDoctorId] = useState('');
  const [medicines, setMedicines] = useState([{ name: '', qty: 1, dosage: '' }]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMedChange = (idx, field, value) => {
    setMedicines(prev => prev.map((m, i) => i === idx ? { ...m, [field]: value } : m));
  };

  const handleAddMed = () => {
    setMedicines(prev => [...prev, { name: '', qty: 1, dosage: '' }]);
  };

  const handleRemoveMed = (idx) => {
    setMedicines(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validMeds = medicines.filter(m => m.name.trim());
    if (validMeds.length === 0) {
      setError('Please add at least one medicine.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        patientName: patientName.trim(),
        doctorName: doctorName.trim(),
        medicines: validMeds.map(m => ({
          name: m.name.trim(),
          qty: Number(m.qty) || 1,
          dosage: m.dosage.trim() || '1 daily'
        }))
      };

      if (patientId.trim()) payload.patientId = patientId.trim();
      if (patientAge) payload.patientAge = Number(patientAge);
      if (doctorId.trim()) payload.doctorId = doctorId.trim();

      const response = await fetch('/api/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (response.ok) {
        const rx = await response.json();
        if (onSubmit) onSubmit(rx);
        handleClose();
      } else {
        const err = await response.json();
        setError(err.message || 'Failed to create prescription.');
      }
    } catch (err) {
      setError('Server connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPatientName('');
    setPatientId('');
    setPatientAge('');
    setDoctorName('');
    setDoctorId('');
    setMedicines([{ name: '', qty: 1, dosage: '' }]);
    setError('');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay open" onClick={handleClose}>
      <div
        className="modal-container manual-modal"
        onClick={e => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="manual-rx-title"
      >
        {/* Header */}
        <div className="manual-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileText size={20} style={{ color: 'var(--color-primary)' }} />
            <h2 id="manual-rx-title" style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>
              New Manual Prescription
            </h2>
          </div>
          <button className="sim-close" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="manual-modal-body" onSubmit={handleSubmit}>

          {/* Patient & Doctor Section */}
          <div className="manual-modal-grid">
            <div className="form-group">
              <label className="form-label">
                <User size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
                Patient Name <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="manual-patient-name"
                type="text"
                className="form-input"
                placeholder="e.g. Jane Smith"
                value={patientName}
                onChange={e => setPatientName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <User size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
                Age <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="manual-patient-Age"
                type="number"
                className="form-input"
                placeholder="e.g. 20"
                value={Age}
                onChange={e => Age(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Patient ID <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <input
                id="manual-patient-id"
                type="text"
                className="form-input"
                placeholder="Auto-generated if blank"
                value={patientId}
                onChange={e => setPatientId(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Calendar size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
                Patient Age <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                id="manual-patient-age"
                type="number"
                className="form-input"
                placeholder="e.g. 35"
                value={patientAge}
                min="0"
                max="130"
                onChange={e => setPatientAge(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <Stethoscope size={13} style={{ display: 'inline', marginRight: '5px', verticalAlign: 'middle' }} />
                Doctor Name <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="manual-doctor-name"
                type="text"
                className="form-input"
                placeholder="e.g. Dr. Sarah Connor"
                value={doctorName}
                onChange={e => setDoctorName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Doctor ID <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span></label>
              <input
                id="manual-doctor-id"
                type="text"
                className="form-input"
                placeholder="Auto-generated if blank"
                value={doctorId}
                onChange={e => setDoctorId(e.target.value)}
              />
            </div>
          </div>

          {/* Medicines Section */}
          <div style={{ marginTop: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <label className="form-label" style={{ margin: 0 }}>
                Medicines <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <button
                type="button"
                id="add-medicine-row-btn"
                className="btn btn-primary"
                style={{ padding: '5px 10px', fontSize: '12px', borderRadius: '6px' }}
                onClick={handleAddMed}
              >
                <Plus size={13} /> Add Row
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {medicines.map((med, idx) => (
                <div key={idx} className="medicine-entry-row">
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Medicine name"
                    value={med.name}
                    onChange={e => handleMedChange(idx, 'name', e.target.value)}
                    style={{ flex: 2, minWidth: 0 }}
                  />
                  <input
                    type="number"
                    className="form-input"
                    placeholder="Qty"
                    value={med.qty}
                    min="1"
                    onChange={e => handleMedChange(idx, 'qty', e.target.value)}
                    style={{ width: '70px', flex: 'none' }}
                  />
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Dosage instructions"
                    value={med.dosage}
                    onChange={e => handleMedChange(idx, 'dosage', e.target.value)}
                    style={{ flex: 2, minWidth: 0 }}
                  />
                  {medicines.length > 1 && (
                    <button
                      type="button"
                      className="remove-med-btn"
                      onClick={() => handleRemoveMed(idx)}
                      title="Remove medicine"
                      style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 8px', borderRadius: '6px' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="manual-modal-error" role="alert">
              {error}
            </div>
          )}

          {/* Actions */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
            <button
              type="button"
              className="btn"
              style={{ flex: 1, background: 'var(--bg-input)', border: '1px solid var(--border-light)', color: 'var(--text-muted)' }}
              onClick={handleClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-manual-prescription-btn"
              className="btn btn-primary"
              style={{ flex: 2 }}
              disabled={loading}
            >
              <Send size={15} />
              {loading ? 'Submitting...' : 'Submit Prescription'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
