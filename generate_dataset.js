const fs = require('fs');
const path = require('path');

const departments = ["CSE", "ECE", "MECH", "CIVIL", "ADMIN", "SPORTS", "RESEARCH"];
const vehicles = [
  { no: "TN-38-BZ-1001", type: "College Bus 52-Seater" },
  { no: "TN-38-BZ-1002", type: "College Bus 40-Seater" },
  { no: "TN-38-BZ-2001", type: "Inspection SUV" },
  { no: "TN-38-BZ-2002", type: "Staff Van 14-Seater" },
  { no: "TN-38-BZ-3001", type: "VIP Sedan" },
  { no: "TN-38-BZ-3002", type: "Utility Pickup" },
  { no: "TN-38-BZ-9999", type: "Emergency Ambulance" } // Unlinked vehicle with 0 bookings originally
];

const requesters = [
  "Dr. A. Sharma",
  "Dr. A. Sharma ", // Awkward case: trailing space
  "Prof. R. Kumar",
  "Er. K. Vijay",
  "Ms. S. Mehra",
  "Dr. M. Swaminathan",
  "Prof. V. Anitha",
  "Dr. P. Ramesh",
  "Er. S. Karthik",
  "Dr. G. Lakshmi"
];

const purposes = [
  "Industrial Visit to BHEL Trichy",
  "Inter-College Symposium Transport",
  "Anna University Zonal Sports Tournament",
  "AICTE Conference Attendance",
  "Placement Drive Student Pickup",
  "Guest Speaker Airport Transfer",
  "Lab Equipment Purchase Inspection",
  "NSS Community Service Camp",
  "Faculty Development Workshop",
  "Exam Duty Question Paper Dispatch"
];

const bookings = [];

// Seed 100 deterministic records
for (let i = 1; i <= 100; i++) {
  const id = `BK-2026-${String(i).padStart(3, '0')}`;
  
  // Pick vehicle (exclude TN-38-BZ-9999 for normal to create unlinked vehicle awkward case)
  const vehicle = vehicles[i % (vehicles.length - 1)]; 
  
  const dept = departments[(i * 3 + 1) % departments.length];
  
  // Requesters with occasional awkward case
  let req = requesters[i % requesters.length];
  if (i === 15) req = "Dr. A. Sharma "; // Awkward case 1: trailing space duplicate
  
  // Dates in July 2026
  const day = String((i % 28) + 1).padStart(2, '0');
  const journey_date = `2026-07-${day}`;
  
  const startHour = 8 + (i % 6);
  const endHour = startHour + 2 + (i % 4);
  const start_time = `${String(startHour).padStart(2, '0')}:00`;
  const end_time = `${String(endHour).padStart(2, '0')}:30`;
  
  let purpose = purposes[i % purposes.length];
  let km_used = 25 + (i * 7) % 210;
  let status = "COMPLETED";
  let maintenance_flag = (km_used > 180 || i % 7 === 0) ? "YES" : "NO";

  // Awkward case 2: missing value (null km_used and missing purpose)
  if (i === 42) {
    km_used = null;
    purpose = null;
    status = "APPROVED";
  }

  if (i === 88) {
    km_used = null;
    status = "APPROVED";
  }

  if (i % 9 === 0) {
    status = "CANCELLED";
  }

  // Record structure
  bookings.push({
    booking_id: id,
    vehicle_no: vehicle.no,
    vehicle_type: vehicle.type,
    requested_by: req,
    department: dept,
    journey_date: journey_date,
    start_time: start_time,
    end_time: end_time,
    purpose: purpose,
    km_used: km_used,
    status: status,
    fuel_consumed_liters: km_used ? parseFloat((km_used / 9.5).toFixed(1)) : null,
    maintenance_needed_predicted: maintenance_flag
  });
}

// Awkward case 3: Unlinked orphan record (Booking with non-existent vehicle ref or zero history vehicle)
// TN-38-BZ-9999 has zero bookings in history, and BK-2026-101 has unassigned vehicle
bookings.push({
  booking_id: "BK-2026-101",
  vehicle_no: "UNASSIGNED",
  vehicle_type: "Unknown",
  requested_by: "Dr. Unknown Visitor",
  department: "RESEARCH",
  journey_date: "2026-07-29",
  start_time: "10:00",
  end_time: "14:00",
  purpose: "Unscheduled Guest Visit",
  km_used: null,
  status: "PENDING_ALLOCATION",
  fuel_consumed_liters: null,
  maintenance_needed_predicted: "NO"
});

const outputPath = path.join(__dirname, 'bookings.json');
fs.writeFileSync(outputPath, JSON.stringify(bookings, null, 2));

console.log(`Generated ${bookings.length} sample booking records in ${outputPath}`);
