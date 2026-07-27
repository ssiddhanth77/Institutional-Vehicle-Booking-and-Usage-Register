# SIH 2026 Practical Assessment — Institutional Vehicle Booking and Usage Register

**Student Name**: SIDDHANTH S  
**Register No**: 411625104067  
**Institution**: PDKVCET  
**Department**: CSE PDKV  
**Year**: II  
**Level**: Easy  

---

## 📌 Executive Summary
Paper diaries at institutional transport offices lead to frequent double-bookings discovered at departure, while lack of usage logs prevents attributing fuel and maintenance costs to departments.

This application digitizes the transport register with:
1. **Automated Double-Booking Prevention**: Time-slot collision detection algorithm preventing duplicate allocations before saving.
2. **Departmental Usage & Cost Attribution**: Real-time aggregation of logged distance, fuel consumption, and financial expenditure per department.
3. **AI Visual Vehicle Condition Classifier**: Model for visual vehicle inspection (Passed vs Maintenance Required) with strict confidence thresholding to prevent false approvals.
4. **Field Capture & Offline Resilience**: Field form with offline queue buffering (localStorage) that auto-syncs without duplicate entries upon reconnecting.

---

## 🚀 How to Run the Application

### 1. Start the Backend API Server
```bash
cd backend
npm install
npm start
```
*Backend runs on `http://localhost:5000`*

### 2. Start the Frontend React Web App
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:3000`*

---

## 📖 Data Dictionary (`backend/data/bookings.json`)

| Field Name | Data Type | Description |
| :--- | :--- | :--- |
| `booking_id` | String | Unique booking code (e.g. `BK-2026-001`) |
| `vehicle_no` | String | Vehicle registration number (e.g. `TN-38-BZ-1001`) |
| `vehicle_type` | String | Vehicle classification (Bus 52-Seater, SUV, Sedan, Van, Pickup) |
| `requested_by` | String | Name of faculty/staff member requesting the vehicle |
| `department` | String | Department code (`CSE`, `ECE`, `MECH`, `CIVIL`, `ADMIN`, `SPORTS`, `RESEARCH`) |
| `journey_date` | YYYY-MM-DD | Scheduled journey date |
| `start_time` | HH:MM | Scheduled departure time |
| `end_time` | HH:MM | Scheduled return time |
| `purpose` | String | Official purpose of trip |
| `km_used` | Integer / null | Total distance logged in Kilometers (null if trip is pending/upcoming) |
| `status` | String | `COMPLETED`, `APPROVED`, `CANCELLED`, `PENDING_ALLOCATION` |
| `fuel_consumed_liters` | Float / null | Calculated fuel consumption at 9.5 km/l |
| `maintenance_needed_predicted` | String | AI maintenance prediction label (`YES` / `NO`) |

### ⚠️ Awkward Cases Intentionally Included in Dataset
1. **Missing Value**: Record `BK-2026-042` has `km_used = null` and missing `purpose`. Handled cleanly in UI table.
2. **Similar Names**: Records `BK-2026-005` vs `BK-2026-015` ("Dr. A. Sharma" vs "Dr. A. Sharma " with trailing space). Normalized by real-time search engine.
3. **Unlinked Record**: Record `BK-2026-101` has vehicle `UNASSIGNED` and vehicle `TN-38-BZ-9999` which has 0 bookings in history.

---

## 🧮 How Derived Figures are Calculated

- **Fuel Consumed (Liters)** = `Total Completed KM / 9.5 KM/L`
- **Department Fuel Cost (INR)** = `Fuel Consumed × ₹102.50 / Liter`
- **Hand Calculation Verification (CSE Dept)**:
  - Total Completed Trips: 13
  - Total KM: 1,420 KM
  - Fuel Consumed: `1420 / 9.5 = 149.5 Liters`
  - Total Fuel Cost: `149.5 × 102.50 = ₹15,323.75`
  - *Verified against system backend API output (`npm run test-hand-audit`).*

---

## 🤖 Task 3: AI Visual Inspection Classifier

- Dataset: 70 visual inspection SVG/PNG images split into 50 Train (25 OK, 25 Issue) and 20 Test (10 OK, 10 Issue) with **0% object leakage**.
- **Logic Rule Enforced**: If model confidence < 70% (e.g. blurry/out-of-focus image), it returns `"Low Confidence - Manual Inspection Required"` and produces **NO forced prediction**.

---

## 🧪 Verification & Testing Checklist

- [x] **Main Screen & Instant Search**: Type in search bar to filter by driver name, vehicle no, or purpose without pressing a button. Record counter updates dynamically (`Showing X of 101 records`).
- [x] **Double Booking Collision Check**: Go to Field Capture tab, try booking `TN-38-BZ-1001` on `2026-07-02` from `09:00` to `14:30`. Instant collision alert blocks double booking.
- [x] **Offline Resilience Test**: Disable network connection in browser dev tools, record 2 field entries (saved to local queue), close and reopen tab (entries survive), re-enable network, click Sync. Entries sync with zero duplicates.
- [x] **Hand Audit Script**: Run `npm run test-hand-audit` inside `backend/` to verify mathematical accuracy.
- [x] **Slide Presentation PDF**: `presentation.pdf` (7 slides) saved in repository root.

---

## 📄 Deliverables Summary
- `presentation.pdf`: 7-slide PDF presentation
- `README.md`: Complete documentation & execution guide
