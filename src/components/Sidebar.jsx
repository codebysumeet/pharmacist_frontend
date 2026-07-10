import React, { useState } from 'react';
import { Search, Pill, PlusCircle } from 'lucide-react';

export default function Sidebar({ prescriptions, activeRxId, onSelectRx, inventory, onAddManual }) {
  const [searchTerm, setSearchTerm] = useState('');

  // Helper: check if a prescription contains low/critical stock items
  const hasStockAlert = (medicines) => {
    return medicines.some((med) => {
      const invItem = inventory.find((i) => i.name.toLowerCase() === med.name.toLowerCase());
      return invItem && invItem.stock < med.qty; // Critical: not enough stock to fulfill!
    });
  };

  // Filter prescriptions based on search (patient name, prescription ID, or doctor name)
  const filteredPrescriptions = prescriptions.filter((rx) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      rx.patientName.toLowerCase().includes(searchLower) ||
      rx.prescriptionId.toLowerCase().includes(searchLower) ||
      rx.doctorName.toLowerCase().includes(searchLower)
    );
  });

  // Helper to format timestamps
  const formatTime = (isoString) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="brand-section">
          <div className="brand-logo">
            <Pill className="logo-icon" size={24} style={{ marginRight: '6px', color: 'var(--color-primary)' }} />
          </div>
          <span className="brand-title">RxHub Portal</span>
        </div>
        <div className="search-wrapper">
          <Search className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search prescriptions, patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Manual Add Prescription Button */}
        <button
          id="sidebar-add-prescription-btn"
          className="sidebar-add-btn"
          onClick={onAddManual}
          title="Manually add a new prescription"
        >
          <PlusCircle size={15} />
          New Prescription
        </button>
      </div>

      <div className="prescription-list-container">
        {filteredPrescriptions.length === 0 ? (
          <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
            No prescriptions found
          </div>
        ) : (
          filteredPrescriptions.map((rx) => {
            const isActive = rx.prescriptionId === activeRxId;
            const isAlerting = hasStockAlert(rx.medicines);

            return (
              <div
                key={rx.prescriptionId}
                className={`sidebar-item ${isActive ? 'active' : ''}`}
                onClick={() => onSelectRx(rx.prescriptionId)}
              >
                {/* Pulsing red stock alert dot */}
                {isAlerting && rx.status !== 'Completed' && rx.status !== 'Dispensed' && (
                  <span className="sidebar-stock-alert" title="Critical Stock Deficit!" />
                )}

                <div className="item-header">
                  <span className="patient-name">{rx.patientName}</span>
                  <span className="time-stamp">{formatTime(rx.createdAt)}</span>
                </div>

                <div className="item-sub">
                  <span className="prescription-id">{rx.prescriptionId}</span>
                  <span className={`status-badge ${rx.status.toLowerCase()}`}>
                    {rx.status}
                  </span>
                </div>
                
                <div style={{ fontSize: '11px', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {rx.medicines.map(m => `${m.qty}x ${m.name.split(' ')[0]}`).join(', ')}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
