import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { Pill, Activity, ShieldAlert, FileText, Bell, Users, PlusCircle, CheckCircle, Palette, ChevronDown } from 'lucide-react';
import Sidebar from './components/Sidebar';
import PrescriptionPanel from './components/PrescriptionPanel';
import InventoryAlerts from './components/InventoryAlerts';
import InvoiceModal from './components/InvoiceModal';
import DoctorSimulator from './components/DoctorSimulator';
import ManualPrescriptionModal from './components/ManualPrescriptionModal';
import ManualInventoryModal from './components/ManualInventoryModal';

export default function App() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [activeRxId, setActiveRxId] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'inventory'
  
  // Modal & Simulator States
  const [isSimOpen, setIsSimOpen] = useState(false);
  const [bill, setBill] = useState(null);
  const [isBillOpen, setIsBillOpen] = useState(false);
  const [billLoading, setBillLoading] = useState(false);

  // Manual Add Modal States
  const [isManualRxOpen, setIsManualRxOpen] = useState(false);
  const [isManualInvOpen, setIsManualInvOpen] = useState(false);
  
  // Toast notifications
  const [toast, setToast] = useState({ show: false, title: '', desc: '' });
  
  // Socket reference
  const socketRef = useRef(null);

  // Theme state & dropdown ref
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'cyberpunk');
  const [isThemeDropdownOpen, setIsThemeDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Sync theme to body element class and localStorage
  useEffect(() => {
    document.body.className = `theme-${theme}`;
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Click outside dropdown logic to close theme menu
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsThemeDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const getThemeName = (themeKey) => {
    switch (themeKey) {
      case 'cyberpunk': return 'Cyberpunk Neon';
      case 'forest': return 'Forest Emerald';
      case 'amethyst': return 'Royal Amethyst';
      case 'light': return 'Clinical Light';
      default: return 'Cyberpunk Neon';
    }
  };

  // Audio Synthesizer via Web Audio API (No assets needed!)
  const playSound = (type) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();

      if (type === 'new_prescription') {
        // Telegram style notification: double chime (high frequency)
        const now = ctx.currentTime;
        
        // Chime 1
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, now); // D5
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.15, now + 0.05);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.35);

        // Chime 2
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880, now + 0.12); // A5
        gain2.gain.setValueAtTime(0, now + 0.12);
        gain2.gain.linearRampToValueAtTime(0.15, now + 0.17);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.12);
        osc2.stop(now + 0.45);
      }

      if (type === 'status_updated') {
        // Ascending slide chime (success)
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(330, now); // E4
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.25); // E5
        
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now);
        osc.stop(now + 0.25);
      }

      if (type === 'cash_register') {
        // AI Billing Bell: Ding! + metallic rattle
        const now = ctx.currentTime;
        
        // Bell ring
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(987.77, now); // B5
        gain1.gain.setValueAtTime(0.2, now);
        gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.8);
        
        // Metallic snap (shorter)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'triangle';
        osc2.frequency.setValueAtTime(1479.98, now); // F#6
        gain2.gain.setValueAtTime(0.1, now);
        gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now);
        osc2.stop(now + 0.15);
      }
    } catch (e) {
      console.warn('Audio synthesis failed to initialize:', e);
    }
  };

  // Fetch initial prescriptions & inventory
  const fetchPrescriptions = async () => {
    try {
      const res = await fetch('/api/prescriptions');
      const data = await res.json();
      setPrescriptions(data);
      if (data.length > 0 && !activeRxId) {
        setActiveRxId(data[0].prescriptionId);
      }
    } catch (err) {
      console.error('Failed to fetch prescriptions:', err);
    }
  };

  const fetchInventory = async () => {
    try {
      const res = await fetch('/api/inventory');
      const data = await res.json();
      setInventory(data);
    } catch (err) {
      console.error('Failed to fetch inventory:', err);
    }
  };

  // Run on mount
  useEffect(() => {
    fetchPrescriptions();
    fetchInventory();

    // Socket.io Client Connection (proxied to port 5000 in Vite Config)
    const socket = io();
    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Connected to websocket backend');
    });

    // Real-time listener: Doctor simulator created prescription
    socket.on('new_prescription', (newRx) => {
      console.log('Received prescription via socket:', newRx);
      setPrescriptions((prev) => [newRx, ...prev]);
      
      // Auto select if first
      setActiveRxId(newRx.prescriptionId);
      
      // Ring alert audio
      playSound('new_prescription');
      
      // Toast pop
      showToastNotification(
        'New Prescription Received!',
        `${newRx.patientName} - ID: ${newRx.prescriptionId}`
      );
    });

    // Real-time listener: Status progress changes
    socket.on('prescription_updated', (updatedRx) => {
      console.log('Received update via socket:', updatedRx);
      setPrescriptions((prev) => 
        prev.map(rx => rx.prescriptionId === updatedRx.prescriptionId ? updatedRx : rx)
      );
      playSound('status_updated');
    });

    // Real-time listener: Inventory level alterations
    socket.on('inventory_updated', (updatedItems) => {
      console.log('Received inventory sync via socket:', updatedItems);
      setInventory((prev) => {
        const updatedInv = [...prev];
        updatedItems.forEach((item) => {
          const idx = updatedInv.findIndex(i => i.name === item.name);
          if (idx !== -1) {
            updatedInv[idx] = item;
          }
        });
        return updatedInv;
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // Show live toaster utility
  const showToastNotification = (title, desc) => {
    setToast({ show: true, title, desc });
    setTimeout(() => {
      setToast({ show: false, title: '', desc: '' });
    }, 4500);
  };

  // Handlers
  const handleUpdateStatus = async (rxId, nextStatus) => {
    try {
      const response = await fetch(`/api/prescriptions/${rxId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!response.ok) {
        console.error('Failed to update status on server');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGenerateBill = async (rxId) => {
    setBillLoading(true);
    // Simulating cool AI parsing delay
    setTimeout(async () => {
      try {
        const response = await fetch('/api/bills/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prescriptionId: rxId })
        });
        
        if (response.ok) {
          const generatedBill = await response.json();
          setBill(generatedBill);
          setIsBillOpen(true);
          playSound('cash_register');
        } else {
          alert('Failed to generate AI bill.');
        }
      } catch (err) {
        console.error(err);
        alert('Server connection error while generating bill.');
      } finally {
        setBillLoading(false);
      }
    }, 1200);
  };

  const handleRestock = async (name, qtyAmount) => {
    try {
      const response = await fetch('/api/inventory/stock', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, qtyChange: qtyAmount })
      });

      if (response.ok) {
        playSound('status_updated');
      } else {
        alert('Failed to submit restock quantity.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Locate selected prescription
  const selectedRx = prescriptions.find(rx => rx.prescriptionId === activeRxId);

  return (
    <div className="app-container">
      
      {/* Sidebar Layout */}
      <Sidebar
        prescriptions={prescriptions}
        activeRxId={activeRxId}
        onSelectRx={setActiveRxId}
        inventory={inventory}
        onAddManual={() => setIsManualRxOpen(true)}
      />

      {/* Main Panel View */}
      <div className="main-content">
        
        {/* Navigation tabs & Theme Switcher */}
        <div className="tab-nav">
          <div className="tab-buttons">
            <button
              className={`tab-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveTab('dashboard')}
            >
              Dashboard Logs
            </button>
            <button
              className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setActiveTab('inventory')}
            >
              AI Inventory Alerts
            </button>
          </div>

          {/* Theme Dropdown Selector */}
          <div className="theme-selector-container" ref={dropdownRef}>
            <button 
              className="theme-selector-btn"
              onClick={() => setIsThemeDropdownOpen(!isThemeDropdownOpen)}
              title="Change theme"
            >
              <Palette size={16} />
              <span>Theme: {getThemeName(theme)}</span>
              <ChevronDown size={14} className={`dropdown-arrow ${isThemeDropdownOpen ? 'open' : ''}`} />
            </button>
            {isThemeDropdownOpen && (
              <div className="theme-dropdown-menu">
                <button className={`theme-dropdown-item ${theme === 'light' ? 'active' : ''}`} onClick={() => { setTheme('light'); setIsThemeDropdownOpen(false); }}>
                  <span className="theme-color-dot light"></span>
                  <span>☀️ Clinical Light</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tab Selection */}
        {activeTab === 'dashboard' ? (
          selectedRx ? (
            <PrescriptionPanel
              rx={selectedRx}
              inventory={inventory}
              onUpdateStatus={handleUpdateStatus}
              onGenerateBill={handleGenerateBill}
              billLoading={billLoading}
            />
          ) : (
            <div className="empty-state">
              <Pill className="empty-state-icon" />
              <div>
                <h2>No Prescriptions Selected</h2>
                <p>Click on any incoming prescription in the list to view its logs.</p>
              </div>
            </div>
          )
        ) : (
          <InventoryAlerts
            inventory={inventory}
            onRestock={handleRestock}
            onAddMedicine={() => setIsManualInvOpen(true)}
          />
        )}
      </div>

      {/* Live Pop Toaster */}
      <div className={`live-toast ${toast.show ? 'show' : ''}`}>
        <Bell className="toast-icon" size={18} />
        <div className="toast-content">
          <span className="toast-title">{toast.title}</span>
          <span className="toast-desc">{toast.desc}</span>
        </div>
      </div>

      {/* Floating Doctor Simulator */}
      <button className="simulator-trigger" onClick={() => setIsSimOpen(!isSimOpen)} title="Open Doctor simulator">
        <PlusCircle size={28} />
      </button>

      <DoctorSimulator
        isOpen={isSimOpen}
        onClose={() => setIsSimOpen(false)}
        inventory={inventory}
      />

      {/* Invoice Receipt Modal */}
      <InvoiceModal
        isOpen={isBillOpen}
        onClose={() => {
          setIsBillOpen(false);
          setBill(null);
        }}
        bill={bill}
      />

      {/* Manual Prescription Add Modal */}
      <ManualPrescriptionModal
        isOpen={isManualRxOpen}
        onClose={() => setIsManualRxOpen(false)}
        onSubmit={(newRx) => {
          setPrescriptions(prev => [newRx, ...prev]);
          setActiveRxId(newRx.prescriptionId);
          setActiveTab('dashboard');
          showToastNotification('Prescription Added!', `${newRx.patientName} — ${newRx.prescriptionId}`);
          playSound('new_prescription');
        }}
      />

      {/* Manual Inventory Add Modal */}
      <ManualInventoryModal
        isOpen={isManualInvOpen}
        onClose={() => setIsManualInvOpen(false)}
        onSubmit={(newItem) => {
          setInventory(prev => {
            const exists = prev.find(i => i.name === newItem.name);
            if (exists) return prev.map(i => i.name === newItem.name ? newItem : i);
            return [...prev, newItem];
          });
          showToastNotification('Medicine Added!', `${newItem.name} is now in inventory.`);
          playSound('status_updated');
        }}
      />
    </div>
  );
}
