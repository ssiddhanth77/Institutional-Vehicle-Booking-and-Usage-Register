const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { classifyInspectionImage } = require('./ml/classifier');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const BOOKINGS_FILE = path.join(__dirname, 'data', 'bookings.json');
const METADATA_FILE = path.join(__dirname, 'data', 'dataset_metadata.json');

// Helper to read bookings dataset
function readBookings() {
  if (!fs.existsSync(BOOKINGS_FILE)) return [];
  const raw = fs.readFileSync(BOOKINGS_FILE, 'utf-8');
  return JSON.parse(raw);
}

// Helper to write bookings dataset
function writeBookings(data) {
  fs.writeFileSync(BOOKINGS_FILE, JSON.stringify(data, null, 2));
}

// Helper to check time collision between two slots
function isTimeOverlapping(startA, endA, startB, endB) {
  const [hA1, mA1] = startA.split(':').map(Number);
  const [hA2, mA2] = endA.split(':').map(Number);
  const [hB1, mB1] = startB.split(':').map(Number);
  const [hB2, mB2] = endB.split(':').map(Number);

  const minutesA1 = hA1 * 60 + mA1;
  const minutesA2 = hA2 * 60 + mA2;
  const minutesB1 = hB1 * 60 + mB1;
  const minutesB2 = hB2 * 60 + mB2;

  return Math.max(minutesA1, minutesB1) < Math.min(minutesA2, minutesB2);
}

// 1. GET /api/bookings (Search, Filter, Count)
app.get('/api/bookings', (req, res) => {
  let bookings = readBookings();
  const totalRecords = bookings.length;

  const { search, department, status, vehicle_no } = req.query;

  if (search) {
    const q = search.toLowerCase().trim();
    bookings = bookings.filter(b => {
      const reqBy = (b.requested_by || '').toLowerCase();
      const vehNo = (b.vehicle_no || '').toLowerCase();
      const dept = (b.department || '').toLowerCase();
      const purp = (b.purpose || '').toLowerCase();
      const bId = (b.booking_id || '').toLowerCase();

      return reqBy.includes(q) || vehNo.includes(q) || dept.includes(q) || purp.includes(q) || bId.includes(q);
    });
  }

  if (department && department !== 'ALL') {
    bookings = bookings.filter(b => b.department === department);
  }

  if (status && status !== 'ALL') {
    bookings = bookings.filter(b => b.status === status);
  }

  if (vehicle_no && vehicle_no !== 'ALL') {
    bookings = bookings.filter(b => b.vehicle_no === vehicle_no);
  }

  res.json({
    totalRecords,
    displayedRecords: bookings.length,
    data: bookings
  });
});

// 2. GET /api/analytics/department-usage
app.get('/api/analytics/department-usage', (req, res) => {
  const bookings = readBookings();
  const deptStats = {};
  const FUEL_PRICE_PER_LITER = 102.50; // INR
  const AVG_KM_PER_LITER = 9.5;

  bookings.forEach(b => {
    const dept = b.department || 'UNASSIGNED';
    if (!deptStats[dept]) {
      deptStats[dept] = {
        department: dept,
        totalTrips: 0,
        completedTrips: 0,
        totalKm: 0,
        fuelConsumedLiters: 0,
        estimatedCostInr: 0,
        vehiclesUsed: new Set()
      };
    }

    deptStats[dept].totalTrips += 1;
    if (b.vehicle_no && b.vehicle_no !== 'UNASSIGNED') {
      deptStats[dept].vehiclesUsed.add(b.vehicle_no);
    }

    if (b.status === 'COMPLETED' && typeof b.km_used === 'number') {
      deptStats[dept].completedTrips += 1;
      deptStats[dept].totalKm += b.km_used;
    }
  });

  const summary = Object.values(deptStats).map(s => {
    const fuelLiters = parseFloat((s.totalKm / AVG_KM_PER_LITER).toFixed(1));
    const cost = parseFloat((fuelLiters * FUEL_PRICE_PER_LITER).toFixed(2));
    return {
      department: s.department,
      totalTrips: s.totalTrips,
      completedTrips: s.completedTrips,
      totalKm: s.totalKm,
      fuelConsumedLiters: fuelLiters,
      estimatedCostInr: cost,
      distinctVehiclesCount: s.vehiclesUsed.size
    };
  });

  res.json({
    fuelPricePerLiter: FUEL_PRICE_PER_LITER,
    avgKmPerLiter: AVG_KM_PER_LITER,
    departments: summary
  });
});

// 3. POST /api/bookings/validate-collision
app.post('/api/bookings/validate-collision', (req, res) => {
  const { vehicle_no, journey_date, start_time, end_time, current_booking_id } = req.body;

  if (!vehicle_no || !journey_date || !start_time || !end_time) {
    return res.status(400).json({ error: "Missing required fields for slot validation." });
  }

  const bookings = readBookings();
  const conflict = bookings.find(b => {
    if (b.booking_id === current_booking_id) return false;
    if (b.status === 'CANCELLED' || b.status === 'REJECTED') return false;
    if (b.vehicle_no !== vehicle_no) return false;
    if (b.journey_date !== journey_date) return false;

    return isTimeOverlapping(start_time, end_time, b.start_time, b.end_time);
  });

  if (conflict) {
    return res.json({
      hasCollision: true,
      message: `DOUBLE BOOKING CONFLICT! Vehicle ${vehicle_no} is already booked on ${journey_date} from ${conflict.start_time} to ${conflict.end_time} by ${conflict.department} (${conflict.requested_by}).`,
      conflictingBooking: conflict
    });
  }

  res.json({
    hasCollision: false,
    message: `Slot is clear! No double booking for ${vehicle_no} on ${journey_date}.`
  });
});

// 4. POST /api/bookings (Create new booking)
app.post('/api/bookings', (req, res) => {
  const newBooking = req.body;
  const bookings = readBookings();

  // Validate collision first
  const conflict = bookings.find(b => {
    if (b.status === 'CANCELLED' || b.status === 'REJECTED') return false;
    if (b.vehicle_no !== newBooking.vehicle_no) return false;
    if (b.journey_date !== newBooking.journey_date) return false;
    return isTimeOverlapping(newBooking.start_time, newBooking.end_time, b.start_time, b.end_time);
  });

  if (conflict) {
    return res.status(409).json({
      error: "Double Booking Error",
      message: `Vehicle ${newBooking.vehicle_no} is already booked from ${conflict.start_time} to ${conflict.end_time} on ${newBooking.journey_date}.`
    });
  }

  const booking_id = newBooking.booking_id || `BK-2026-${String(bookings.length + 1).padStart(3, '0')}`;
  const record = {
    ...newBooking,
    booking_id,
    status: newBooking.status || "APPROVED",
    km_used: newBooking.km_used || null,
    fuel_consumed_liters: newBooking.km_used ? parseFloat((newBooking.km_used / 9.5).toFixed(1)) : null
  };

  bookings.unshift(record);
  writeBookings(bookings);

  res.status(201).json({
    message: "Vehicle booking successfully recorded!",
    booking: record
  });
});

// 5. POST /api/sync (Sync offline pending queue with deduplication)
app.post('/api/sync', (req, res) => {
  const { pendingBookings } = req.body;
  if (!Array.isArray(pendingBookings)) {
    return res.status(400).json({ error: "Invalid pendingBookings payload." });
  }

  const bookings = readBookings();
  const added = [];
  const duplicates = [];

  pendingBookings.forEach(pb => {
    const exists = bookings.some(b => b.booking_id === pb.booking_id || (
      b.vehicle_no === pb.vehicle_no &&
      b.journey_date === pb.journey_date &&
      b.start_time === pb.start_time &&
      b.requested_by === pb.requested_by
    ));

    if (!exists) {
      bookings.unshift(pb);
      added.push(pb);
    } else {
      duplicates.push(pb);
    }
  });

  if (added.length > 0) {
    writeBookings(bookings);
  }

  res.json({
    syncedCount: added.length,
    duplicateSkippedCount: duplicates.length,
    message: `Sync completed. ${added.length} new entries added, ${duplicates.length} duplicate entries safely ignored.`
  });
});

// 6. POST /api/classify-inspection (Task 3 Visual Classifier)
app.post('/api/classify-inspection', (req, res) => {
  const { imageContent, filename } = req.body;
  const result = classifyInspectionImage(imageContent, filename);
  res.json(result);
});

// Start Server
app.listen(PORT, () => {
  console.log(`SIH 2026 Vehicle Register Backend running on http://localhost:${PORT}`);
});
