import React, { useState } from 'react';
import { Search, PlusCircle, Sparkles, RefreshCw, AlertTriangle, CheckCircle, Package } from 'lucide-react';

export default function InventoryAlerts({ inventory, onRestock, onAddMedicine }) {
  const [search, setSearch] = useState('');
  const [restockAmount, setRestockAmount] = useState({});

  const handleRestockSubmit = (e, itemName) => {
    e.preventDefault();
    const amount = Number(restockAmount[itemName]);
    if (!amount || amount <= 0) return;
    
    onRestock(itemName, amount);
    
    // Clear input
    setRestockAmount({
      ...restockAmount,
      [itemName]: ''
    });
  };

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="inventory-tab-body">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-light)', paddingBottom: '16px' }}>
        <div>
          <h2 style={{ fontSize: '22px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Package style={{ color: 'var(--color-primary)' }} />
            AI Pharmacy Inventory Control
          </h2>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            Real-time stock alerts integrated with predictive AI demand scores.
          </p>
        </div>

        {/* Search */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <div className="search-wrapper" style={{ width: '260px' }}>
            <Search className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search stock catalog..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button
            id="inventory-add-medicine-btn"
            className="btn btn-primary"
            style={{ whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: '6px' }}
            onClick={onAddMedicine}
            title="Add a new medicine to inventory"
          >
            <PlusCircle size={16} />
            Add Medicine
          </button>
        </div>
      </div>

      <div className="inventory-grid">
        {filteredInventory.map((item, idx) => {
          const isCritical = item.stock === 0 || item.stock < 15;
          const isWarning = !isCritical && item.stock <= item.threshold;
          
          let cardBorderClass = '';
          if (isCritical) cardBorderClass = 'danger-border';
          else if (isWarning) cardBorderClass = 'warning-border';

          return (
            <div key={idx} className={`inventory-card ${cardBorderClass}`}>
              
              <div className="inv-header">
                <span className="inv-name">{item.name}</span>
                <span className={`inv-badge-demand ${item.aiDemand.toLowerCase()}`}>
                  AI Demand: {item.aiDemand}
                </span>
              </div>

              <div className="inv-stock-stats">
                <div className="stat-group">
                  <span className="stat-label">In Stock</span>
                  <span className={`stat-val ${isCritical ? 'low-stock' : isWarning ? 'warning-stock' : ''}`}>
                    {item.stock} units
                  </span>
                </div>
                <div className="stat-group">
                  <span className="stat-label">Min Threshold</span>
                  <span className="stat-val">{item.threshold} units</span>
                </div>
              </div>

              {/* AI Suggestion */}
              <div className="inv-ai-recommendation">
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', fontWeight: '800', color: 'var(--color-purple)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  <Sparkles size={10} />
                  AI Analysis
                </div>
                <span>{item.aiRecommendation}</span>
              </div>

              <div className="inv-footer">
                <span className="inv-price">${item.price.toFixed(2)} / unit</span>
                
                {/* Quick Restock Form */}
                <form onSubmit={(e) => handleRestockSubmit(e, item.name)} style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <input
                    type="number"
                    placeholder="Qty"
                    className="form-input"
                    style={{ width: '60px', padding: '6px 8px', fontSize: '12px' }}
                    value={restockAmount[item.name] || ''}
                    onChange={(e) => setRestockAmount({ ...restockAmount, [item.name]: e.target.value })}
                    min="1"
                    required
                  />
                  <button type="submit" className="btn btn-primary" style={{ padding: '6px 10px', borderRadius: '6px', fontSize: '12px' }}>
                    Restock
                  </button>
                </form>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
