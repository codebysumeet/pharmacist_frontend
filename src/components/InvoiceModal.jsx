import React from 'react';
import { X, Printer, Sparkles, AlertCircle, FileText } from 'lucide-react';

export default function InvoiceModal({ isOpen, onClose, bill }) {
  if (!isOpen || !bill) return null;

  const handlePrint = () => {
    // Print styling helper or simple alert for demonstration
    window.print();
  };

  return (
    <div className={`modal-overlay ${isOpen ? 'open' : ''}`} onClick={onClose}>
      <div className="invoice-card" onClick={(e) => e.stopPropagation()}>
        
        {/* Invoice Header */}
        <div className="invoice-header">
          <div className="invoice-logo-group">
            <span className="invoice-logo">RxHub Invoice</span>
            <span className="invoice-sub">Official Receipt</span>
          </div>
          <span className="invoice-badge-ai">
            <Sparkles size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
            AI Generated
          </span>
        </div>

        {/* Invoice Body */}
        <div className="invoice-body">
          {/* Meta Info */}
          <div className="invoice-metadata">
            <div className="invoice-meta-item">
              <span className="invoice-meta-label">Patient ID</span>
              <span className="invoice-meta-val">{bill.patientId}</span>
            </div>
            <div className="invoice-meta-item">
              <span className="invoice-meta-label">Doctor ID</span>
              <span className="invoice-meta-val">{bill.doctorId}</span>
            </div>
            <div className="invoice-meta-item">
              <span className="invoice-meta-label">Prescription ID</span>
              <span className="invoice-meta-val">{bill.prescriptionId}</span>
            </div>
            <div className="invoice-meta-item">
              <span className="invoice-meta-label">Invoice Date</span>
              <span className="invoice-meta-val">{new Date(bill.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          {/* Medicines Listing */}
          <table className="invoice-items-table">
            <thead>
              <tr>
                <th>Medicine Name</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'right' }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {bill.medicines.map((item, idx) => (
                <tr key={idx}>
                  <td>{item.name}</td>
                  <td style={{ textAlign: 'center' }}>{item.qty}</td>
                  <td style={{ textAlign: 'right' }}>${item.price.toFixed(2)}</td>
                  <td style={{ textAlign: 'right' }}>${item.total.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pricing Summary */}
          <div className="invoice-summary">
            <div className="summary-row">
              <span>Subtotal</span>
              <span>${bill.subtotal.toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Medical Tax (8%)</span>
              <span>${bill.tax.toFixed(2)}</span>
            </div>
            <div className="summary-row discount">
              <span>AI Insurance/Copay Discount</span>
              <span>-${bill.discount.toFixed(2)}</span>
            </div>
            <div className="summary-row grand-total">
              <span>Grand Total (Bill Price)</span>
              <span>${bill.totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* AI Analysis Block */}
          <div className="invoice-ai-notes">
            <span className="invoice-ai-title">
              <Sparkles size={12} style={{ marginRight: '4px' }} />
              AI Billing Intelligence Logs
            </span>
            <p className="invoice-ai-content">
              {bill.aiAnalysis}
            </p>
          </div>
        </div>

        {/* Invoice Footer Actions */}
        <div className="invoice-footer">
          {bill.pdfUrl && (
            <a 
              href={bill.pdfUrl} 
              target="_blank" 
              rel="noreferrer" 
              className="btn btn-ai"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
            >
              <FileText size={16} />
              View PDF
            </a>
          )}
          <button className="btn" style={{ backgroundColor: 'var(--bg-input)', border: '1px solid var(--border-light)', color: 'var(--text-main)' }} onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={handlePrint}>
            <Printer size={16} />
            Print
          </button>
        </div>
      </div>
    </div>
  );
}
