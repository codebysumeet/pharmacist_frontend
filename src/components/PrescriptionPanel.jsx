import React, { useState } from 'react';
import { Play, Check, ShoppingBag, Receipt, Sparkles, FileText, AlertTriangle, AlertCircle, CheckCircle, Activity } from 'lucide-react';

export default function PrescriptionPanel({ rx, inventory, onUpdateStatus, onGenerateBill, billLoading }) {
  const steps = ['Prescribed', 'Preparing', 'Dispensed', 'Completed'];
  const currentStepIndex = steps.indexOf(rx.status);

  // Helper: get stock details for a medicine
  const getStockDetails = (medName) => {
    const item = inventory.find((i) => i.name.toLowerCase() === medName.toLowerCase());
    if (!item) return { stock: 0, threshold: 0, healthy: false, critical: true, price: 10.0, aiRec: "Unlisted item. Manual sourcing needed." };
    
    const critical = item.stock < rx.medicines.find(m => m.name.toLowerCase() === medName.toLowerCase()).qty;
    const warning = !critical && item.stock <= item.threshold;
    
    return {
      stock: item.stock,
      threshold: item.threshold,
      critical,
      warning,
      healthy: !critical && !warning,
      price: item.price,
      aiRec: item.aiRecommendation
    };
  };

  const getNextStatus = () => {
    if (currentStepIndex < steps.length - 1) {
      return steps[currentStepIndex + 1];
    }
    return null;
  };

  const nextStatus = getNextStatus();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
      {/* Panel Header */}
      <div className="panel-header">
        <div className="rx-title-group">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h2 className="rx-title">{rx.patientName}</h2>
            <span style={{ fontSize: '13px', background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: '4px', color: 'var(--text-muted)' }}>
              ID: {rx.patientId}
            </span>
          </div>
          <div className="doctor-name">
            <span>Prescribed by: {rx.doctorName} (ID: {rx.doctorId})</span>
          </div>
        </div>

        <div className="action-bar">
          {/* Status Advancing Button */}
          {nextStatus && (
            <button
              className={`btn ${nextStatus === 'Preparing' ? 'btn-primary' : 'btn-success'}`}
              onClick={() => onUpdateStatus(rx.prescriptionId, nextStatus)}
            >
              {nextStatus === 'Preparing' && <Play size={16} />}
              {nextStatus === 'Dispensed' && <ShoppingBag size={16} />}
              {nextStatus === 'Completed' && <Check size={16} />}
              Move to {nextStatus}
            </button>
          )}

          {/* AI Bill Generation Button */}
          <button
            className="btn btn-ai"
            onClick={() => onGenerateBill(rx.prescriptionId)}
            disabled={billLoading}
          >
            <Sparkles size={16} />
            {billLoading ? 'Generating Bill...' : 'Generate Bill with AI'}
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="panel-body">
        
        {/* Left Side: Prescription Details & Status Timeline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Tracking timeline */}
          <div className="rx-card">
            <h3 className="card-title">
              <Activity size={18} style={{ color: 'var(--color-primary)' }} />
              Order Status Tracking
            </h3>
            
            <div className="tracking-timeline">
              {steps.map((step, idx) => {
                const isCompleted = idx < currentStepIndex;
                const isActive = idx === currentStepIndex;
                let stepClass = '';
                if (isCompleted) stepClass = 'completed';
                else if (isActive) stepClass = 'active';

                return (
                  <div key={step} className={`tracking-step ${stepClass}`}>
                    <div className="step-bubble">
                      {isCompleted ? <Check size={14} /> : idx + 1}
                    </div>
                    <span className="step-label">{step}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rx Prescription Details Card */}
          <div className="rx-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '16px', fontWeight: '600' }}>
                <FileText size={18} style={{ color: 'var(--color-primary)' }} />
                Prescribed Medicines
              </h3>
              <span className="prescription-id">{rx.prescriptionId}</span>
            </div>

            <div className="medicine-list">
              {rx.medicines.map((med, idx) => (
                <div key={idx} className="med-row">
                  <div className="med-details">
                    <span className="med-name">{med.name}</span>
                    <span className="med-dosage">Dosage: {med.dosage}</span>
                  </div>
                  <span className="med-qty">Qty: {med.qty}</span>
                </div>
              ))}
            </div>

            <div className="meta-grid" style={{ marginTop: '10px' }}>
              <div className="meta-item">
                <span className="meta-label">Patient ID</span>
                <span className="meta-val">{rx.patientId}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Doctor ID</span>
                <span className="meta-val">{rx.doctorId}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Prescription ID</span>
                <span className="meta-val">{rx.prescriptionId}</span>
              </div>
              <div className="meta-item">
                <span className="meta-label">Date Prescribed</span>
                <span className="meta-val">{new Date(rx.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: AI Stock Alerts Panel */}
        <div className="stock-alert-panel">
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} style={{ color: 'var(--color-purple)' }} />
            AI Stock Analysis
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {rx.medicines.map((med, idx) => {
              const details = getStockDetails(med.name);

              if (details.critical) {
                return (
                  <div key={idx} className="ai-alert-card">
                    <div className="alert-header danger">
                      <AlertCircle size={18} />
                      <span>CRITICAL STOCK ALERT</span>
                    </div>
                    <p className="alert-desc">
                      <strong>{med.name}</strong> has insufficient stock. 
                      Prescription requires <strong>{med.qty}</strong> units, but only <strong>{details.stock}</strong> are available in inventory.
                    </p>
                    <div className="ai-insight-box">
                      <span className="insight-header">
                        <Sparkles size={12} />
                        AI Reorder Recommendation
                      </span>
                      <span className="insight-text">
                        "{details.aiRec}"
                      </span>
                    </div>
                  </div>
                );
              }

              if (details.warning) {
                return (
                  <div key={idx} className="ai-alert-card warning">
                    <div className="alert-header warning">
                      <AlertTriangle size={18} />
                      <span>LOW STOCK WARNING</span>
                    </div>
                    <p className="alert-desc">
                      <strong>{med.name}</strong> stock level is low. 
                      Current inventory is <strong>{details.stock}</strong> units, which falls below safety threshold of <strong>{details.threshold}</strong>.
                    </p>
                    <div className="ai-insight-box">
                      <span className="insight-header">
                        <Sparkles size={12} />
                        AI Seasonal Insight
                      </span>
                      <span className="insight-text">
                        "{details.aiRec}"
                      </span>
                    </div>
                  </div>
                );
              }

              return (
                <div key={idx} className="ai-alert-card healthy">
                  <div className="alert-header success">
                    <CheckCircle size={18} />
                    <span>STOCK HEALTHY</span>
                  </div>
                  <p className="alert-desc">
                    <strong>{med.name}</strong> stock levels are optimal. 
                    Current inventory is <strong>{details.stock}</strong> units (Threshold: {details.threshold}).
                  </p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
