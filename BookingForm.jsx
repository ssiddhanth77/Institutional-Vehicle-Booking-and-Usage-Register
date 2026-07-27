import React, { useState } from 'react';

export default function BookingForm({ onBookingCreated, isOffline, queueOfflineBooking }) {
  const [formData, setFormData] = useState({
    vehicle_no: 'TN-38-BZ-1001',
    requested_by: '',
    department: 'CSE',
    journey_date: new Date().toISOString().split('T')[0],
    start_time: '09:00',
    end_time: '12:00',
    purpose: ''
  });

  const [collisionAlert, setCollisionAlert] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [successMessage, setSuccessMessage] = useState(null);

  const vehicles = [
    { no: "TN-38-BZ-1001", name: "TN-38-BZ-1001 (Bus 52-Seater)" },
    { no: "TN-38-BZ-1002", name: "TN-38-BZ-1002 (Bus 40-Seater)" },
    { no: "TN-38-BZ-2001", name: "TN-38-BZ-2001 (Inspection SUV)" },
    { no: "TN-38-BZ-2002", name: "TN-38-BZ-2002 (Staff Van 14-Seater)" },
    { no: "TN-38-BZ-3001", name: "TN-38-BZ-3001 (VIP Sedan)" },
    { no: "TN-38-BZ-3002", name: "TN-38-BZ-3002 (Utility Pickup)" },
    { no: "TN-38-BZ-9999", name: "TN-38-BZ-9999 (Ambulance)" }
  ];

  const departments = ["CSE", "ECE", "MECH", "CIVIL", "ADMIN", "SPORTS", "RESEARCH"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setCollisionAlert(null);
    setSuccessMessage(null);
  };

  const handleValidateAndSubmit = async (e) => {
    e.preventDefault();
    setCollisionAlert(null);
    setSuccessMessage(null);

    if (!formData.requested_by.trim() || !formData.purpose.trim()) {
      alert("Please complete all required fields before saving.");
      return;
    }

    // Handle offline submission mode
    if (isOffline) {
      const offlineId = `OFFLINE-BK-${Date.now()}`;
      queueOfflineBooking({
        ...formData,
        booking_id: offlineId,
        status: "APPROVED",
        km_used: null
      });
      setSuccessMessage("📱 Saved locally to Field Queue (Offline Mode). Will auto-sync when reconnected!");
      setFormData({
        vehicle_no: 'TN-38-BZ-1001',
        requested_by: '',
        department: 'CSE',
        journey_date: new Date().toISOString().split('T')[0],
        start_time: '09:00',
        end_time: '12:00',
        purpose: ''
      });
      return;
    }

    setIsValidating(true);

    try {
      // 1. Double Booking Check via API
      const valRes = await fetch('http://localhost:5000/api/bookings/validate-collision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const valData = await valRes.json();

      if (valData.hasCollision) {
        setCollisionAlert(valData.message);
        setIsValidating(false);
        return;
      }

      // 2. Submit new booking if clear
      const createRes = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!createRes.ok) {
        const errJson = await createRes.json();
        setCollisionAlert(errJson.message || "Failed to record booking.");
        setIsValidating(false);
        return;
      }

      const created = await createRes.json();
      setSuccessMessage(`✅ Booking Recorded Successfully! Assigned ID: ${created.booking.booking_id}`);
      
      // Reset form
      setFormData({
        vehicle_no: 'TN-38-BZ-1001',
        requested_by: '',
        department: 'CSE',
        journey_date: new Date().toISOString().split('T')[0],
        start_time: '09:00',
        end_time: '12:00',
        purpose: ''
      });

      if (onBookingCreated) onBookingCreated();
    } catch (err) {
      setCollisionAlert(`Network error: ${err.message}`);
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="glass-card" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div style={{ marginBottom: '20px' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '20px', marginBottom: '4px' }}>
          📱 Field Vehicle Requisition Form
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          Single-screen quick entry for transport clerks in the field. Instant double-booking check executed before saving.
        </p>
      </div>

      {collisionAlert && (
        <div className="alert-box alert-danger">
          🛑 <strong>DOUBLE BOOKING PREVENTED!</strong>
          <br />
          {collisionAlert}
        </div>
      )}

      {successMessage && (
        <div className="alert-box alert-success">
          {successMessage}
        </div>
      )}

      <form onSubmit={handleValidateAndSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label>Select Vehicle *</label>
            <select
              name="vehicle_no"
              className="form-control"
              value={formData.vehicle_no}
              onChange={handleChange}
              required
            >
              {vehicles.map(v => (
                <option key={v.no} value={v.no}>{v.name}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Department *</label>
            <select
              name="department"
              className="form-control"
              value={formData.department}
              onChange={handleChange}
              required
            >
              {departments.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Requested By (Faculty/Staff) *</label>
            <input
              type="text"
              name="requested_by"
              className="form-control"
              placeholder="e.g. Dr. K. Raman"
              value={formData.requested_by}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Date of Journey *</label>
            <input
              type="date"
              name="journey_date"
              className="form-control"
              value={formData.journey_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Start Time (24h) *</label>
            <input
              type="time"
              name="start_time"
              className="form-control"
              value={formData.start_time}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>End Time (24h) *</label>
            <input
              type="time"
              name="end_time"
              className="form-control"
              value={formData.end_time}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group" style={{ marginTop: '16px' }}>
          <label>Purpose of Requisition *</label>
          <input
            type="text"
            name="purpose"
            className="form-control"
            placeholder="e.g. Industrial visit to NLC Neyveli"
            value={formData.purpose}
            onChange={handleChange}
            required
          />
        </div>

        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn-primary"
            disabled={isValidating}
          >
            {isValidating ? "Checking Collision & Saving..." : "Verify & Confirm Booking"}
          </button>
        </div>
      </form>
    </div>
  );
}
