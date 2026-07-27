import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import BookingForm from './components/BookingForm';
import AIInspector from './components/AIInspector';
import AnalyticsView from './components/AnalyticsView';
import OfflineSyncStatus from './components/OfflineSyncStatus';

const OFFLINE_QUEUE_KEY = 'SIH_2026_OFFLINE_BOOKINGS_QUEUE';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Dashboard states
  const [bookings, setBookings] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [displayedRecords, setDisplayedRecords] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedVehicle, setSelectedVehicle] = useState('ALL');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Network & Sync Queue states
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [pendingQueue, setPendingQueue] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load offline queue from localStorage
  useEffect(() => {
    const savedQueue = localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (savedQueue) {
      try {
        setPendingQueue(JSON.parse(savedQueue));
      } catch (e) {
        console.error("Error reading offline queue:", e);
      }
    }

    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch bookings whenever search or filter criteria change
  const fetchBookings = async () => {
    setIsLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (selectedDept !== 'ALL') params.append('department', selectedDept);
    if (selectedStatus !== 'ALL') params.append('status', selectedStatus);
    if (selectedVehicle !== 'ALL') params.append('vehicle_no', selectedVehicle);

    try {
      const res = await fetch(`http://localhost:5000/api/bookings?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch data.`);
      
      const json = await res.json();
      setBookings(json.data);
      setTotalRecords(json.totalRecords);
      setDisplayedRecords(json.displayedRecords);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [searchTerm, selectedDept, selectedStatus, selectedVehicle]);

  // Queue booking in localStorage when offline
  const queueOfflineBooking = (newBooking) => {
    const updated = [newBooking, ...pendingQueue];
    setPendingQueue(updated);
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(updated));
  };

  // Sync offline queue with server
  const handleSyncPending = async () => {
    if (pendingQueue.length === 0 || isOffline) return;
    setIsSyncing(true);

    try {
      const res = await fetch('http://localhost:5000/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pendingBookings: pendingQueue })
      });
      const data = await res.json();

      alert(`Sync Complete!\n${data.message}`);

      // Clear pending queue upon successful sync
      setPendingQueue([]);
      localStorage.removeItem(OFFLINE_QUEUE_KEY);
      fetchBookings();
    } catch (err) {
      alert(`Sync failed: ${err.message}`);
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="brand-section">
          <span className="badge-sih">SIH 2026 Assessment</span>
          <div>
            <h1 className="brand-title">Institutional Vehicle Register</h1>
            <p className="brand-sub">PDKVCET CSE | Reg: 411625104067 | Siddhanth S</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="nav-tabs">
          <button
            className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}
          >
            📋 Main Register
          </button>
          <button
            className={`nav-tab ${activeTab === 'new-booking' ? 'active' : ''}`}
            onClick={() => setActiveTab('new-booking')}
          >
            ➕ Field Capture
          </button>
          <button
            className={`nav-tab ${activeTab === 'ai-inspector' ? 'active' : ''}`}
            onClick={() => setActiveTab('ai-inspector')}
          >
            🤖 AI Inspection
          </button>
          <button
            className={`nav-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            📈 Department Usage
          </button>
        </nav>
      </header>

      {/* Offline Sync Banner */}
      <OfflineSyncStatus
        isOffline={isOffline}
        pendingCount={pendingQueue.length}
        onSyncClick={handleSyncPending}
        isSyncing={isSyncing}
      />

      {/* Main View Tab Content */}
      <main>
        {activeTab === 'dashboard' && (
          <Dashboard
            bookings={bookings}
            totalRecords={totalRecords}
            displayedRecords={displayedRecords}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedDept={selectedDept}
            setSelectedDept={setSelectedDept}
            selectedStatus={selectedStatus}
            setSelectedStatus={setSelectedStatus}
            selectedVehicle={selectedVehicle}
            setSelectedVehicle={setSelectedVehicle}
            isLoading={isLoading}
            error={error}
          />
        )}

        {activeTab === 'new-booking' && (
          <BookingForm
            onBookingCreated={() => {
              fetchBookings();
              setActiveTab('dashboard');
            }}
            isOffline={isOffline}
            queueOfflineBooking={queueOfflineBooking}
          />
        )}

        {activeTab === 'ai-inspector' && (
          <AIInspector />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsView />
        )}
      </main>
    </div>
  );
}
