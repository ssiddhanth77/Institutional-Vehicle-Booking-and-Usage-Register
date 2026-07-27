import React from 'react';

export default function OfflineSyncStatus({ isOffline, pendingCount, onSyncClick, isSyncing }) {
  return (
    <div style={{
      background: isOffline ? 'rgba(239, 68, 68, 0.15)' : pendingCount > 0 ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.1)',
      border: `1px solid ${isOffline ? 'rgba(239, 68, 68, 0.4)' : pendingCount > 0 ? 'rgba(245, 158, 11, 0.4)' : 'rgba(16, 185, 129, 0.3)'}`,
      borderRadius: '12px',
      padding: '10px 16px',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      fontSize: '13px'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '16px' }}>
          {isOffline ? '📡❌' : pendingCount > 0 ? '🔄' : '🟢'}
        </span>
        <div>
          <strong>Status: </strong>
          {isOffline ? (
            <span style={{ color: '#fca5a5' }}>Network Offline (Field Mode Active)</span>
          ) : pendingCount > 0 ? (
            <span style={{ color: '#fde047' }}>Online - {pendingCount} Pending Field Booking(s) in Queue</span>
          ) : (
            <span style={{ color: '#6ee7b7' }}>Online & Synchronized with Transport Office Server</span>
          )}
        </div>
      </div>

      {pendingCount > 0 && !isOffline && (
        <button
          onClick={onSyncClick}
          className="btn-primary"
          style={{ padding: '6px 14px', fontSize: '12px' }}
          disabled={isSyncing}
        >
          {isSyncing ? "Syncing..." : `Sync ${pendingCount} Queue Entry`}
        </button>
      )}
    </div>
  );
}
