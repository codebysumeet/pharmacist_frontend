import React, { useState } from 'react';
import { X, Plus, Sparkles, Package, DollarSign, AlertTriangle } from 'lucide-react';

const AI_DEMAND_OPTIONS = ['Low', 'Medium', 'High'];

export default function ManualInventoryModal({ isOpen, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [stock, setStock] = useState('');
  const [threshold, setThreshold] = useState('');
  const [price, setPrice] = useState('');
  const [aiDemand, setAiDemand] = useState('Medium');
  const [aiRecommendation, setAiRecommendation] = useState('');
  const [loadingAI, setLoadingAI] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAutoFill = async () => {
    if (!name.trim()) {
      setError('Enter a medicine name first to auto-fill AI insights.');
      return;
    }
    setLoadingAI(true);
    setError('');
    try {
      const res = await fetch('/api/inventory/ai-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() })
      });
      if (res.ok) {
        const data = await res.json();
        setAiDemand(data.aiDemand);
        setAiRecommendation(data.aiRecommendation);
      } else {
        setError('AI insight fetch failed. Fill fields manually.');
      }
    } catch {
      setError('Could not connect to AI service.');
    } finally {
      setLoadingAI(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || stock === '' || threshold === '' || price === '' || !aiRecommendation.trim()) {
      setError('Please fill all required fields and generate AI insights.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          stock: Number(stock),
          threshold: Number(threshold),
          price: Number(price),
          aiDemand,
          aiRecommendation: aiRecommendation.trim()
        })
      });

      if (response.ok) {
        const item = await response.json();
        if (onSubmit) onSubmit(item);
        handleClose();
      } else {
        const err = await response.json();
        setError(err.message || 'Failed to add medicine.');
      }
    } catch {
      setError('Server connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setName(''); setStock(''); setThreshold(''); setPrice('');
    setAiDemand('Medium'); setAiRecommendation('');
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
        aria-labelledby="manual-inv-title"
      >
        {/* Header */}
        <div className="manual-modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Package size={20} style={{ color: 'var(--color-primary)' }} />
            <h2 id="manual-inv-title" style={{ fontSize: '18px', fontWeight: '700', margin: 0 }}>
              Add New Inventory Item
            </h2>
          </div>
          <button className="sim-close" onClick={handleClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form className="manual-modal-body" onSubmit={handleSubmit}>

          {/* Medicine Name + AI Auto-fill */}
          <div className="form-group" style={{ marginBottom: '16px' }}>
            <label className="form-label">
              Medicine Name <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="inv-medicine-name"
                type="text"
                className="form-input"
                placeholder="e.g. Amoxicillin 500mg"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{ flex: 1 }}
                required
              />
              <button
                type="button"
                id="inv-ai-autofill-btn"
                className="btn btn-ai"
                style={{ whiteSpace: 'nowrap', padding: '8px 14px', fontSize: '12px' }}
                onClick={handleAutoFill}
                disabled={loadingAI}
                title="Auto-fill AI demand and recommendation"
              >
                <Sparkles size={14} />
                {loadingAI ? 'Analyzing...' : 'AI Auto-fill'}
              </button>
            </div>
          </div>

          {/* Stock / Threshold / Price */}
          <div className="manual-modal-grid" style={{ marginBottom: '16px' }}>
            <div className="form-group">
              <label className="form-label">
                <Plus size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                Initial Stock <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="inv-stock"
                type="number"
                className="form-input"
                placeholder="Units in stock"
                value={stock}
                min="0"
                onChange={e => setStock(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <AlertTriangle size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle', color: 'var(--color-warning)' }} />
                Min Threshold <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="inv-threshold"
                type="number"
                className="form-input"
                placeholder="Low stock alert level"
                value={threshold}
                min="1"
                onChange={e => setThreshold(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">
                <DollarSign size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle', color: 'var(--color-success)' }} />
                Price / Unit ($) <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <input
                id="inv-price"
                type="number"
                className="form-input"
                placeholder="0.00"
                value={price}
                min="0"
                step="0.01"
                onChange={e => setPrice(e.target.value)}
                required
              />
            </div>
            {/* AI Demand */}
            <div className="form-group">
              <label className="form-label">
                <Sparkles size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle', color: 'var(--color-purple)' }} />
                AI Demand Level <span style={{ color: 'var(--color-danger)' }}>*</span>
              </label>
              <select
                id="inv-ai-demand"
                className="form-input"
                value={aiDemand}
                onChange={e => setAiDemand(e.target.value)}
                style={{ cursor: 'pointer' }}
              >
                {AI_DEMAND_OPTIONS.map(opt => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="form-group">
            <label className="form-label">
              <Sparkles size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle', color: 'var(--color-purple)' }} />
              AI Recommendation <span style={{ color: 'var(--color-danger)' }}>*</span>
            </label>
            <textarea
              id="inv-ai-recommendation"
              className="form-input"
              placeholder='Use "AI Auto-fill" or type a custom recommendation...'
              value={aiRecommendation}
              onChange={e => setAiRecommendation(e.target.value)}
              rows={3}
              style={{ resize: 'vertical', minHeight: '72px', fontFamily: 'inherit' }}
              required
            />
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
              id="submit-inventory-item-btn"
              className="btn btn-primary"
              style={{ flex: 2 }}
              disabled={loading}
            >
              <Package size={15} />
              {loading ? 'Adding...' : 'Add to Inventory'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
