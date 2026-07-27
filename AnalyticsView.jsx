import React, { useEffect, useState } from 'react';

export default function AnalyticsView() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/analytics/department-usage')
      .then(res => res.json())
      .then(data => {
        setAnalyticsData(data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Analytics fetch error:", err);
        setIsLoading(false);
      });
  }, []);

  if (isLoading) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '40px' }}>
        <p style={{ color: 'var(--text-muted)' }}>Calculating departmental usage figures & fuel cost attribution...</p>
      </div>
    );
  }

  if (!analyticsData) return null;

  const totalKmSum = analyticsData.departments.reduce((acc, d) => acc + d.totalKm, 0);
  const totalCostSum = analyticsData.departments.reduce((acc, d) => acc + d.estimatedCostInr, 0);

  return (
    <div>
      {/* Top Overview Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-val">{totalKmSum.toLocaleString()} KM</div>
          <div className="stat-lbl">Total Completed Logged Distance</div>
        </div>

        <div className="stat-card">
          <div className="stat-val">₹{totalCostSum.toLocaleString('en-IN')}</div>
          <div className="stat-lbl">Estimated Fuel Cost (@ ₹{analyticsData.fuelPricePerLiter}/L)</div>
        </div>

        <div className="stat-card">
          <div className="stat-val">{analyticsData.avgKmPerLiter} KM/L</div>
          <div className="stat-lbl">Standard Vehicle Efficiency Benchmark</div>
        </div>
      </div>

      {/* Department Usage Table */}
      <div className="glass-card">
        <div style={{ marginBottom: '18px' }}>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '18px' }}>
            📊 Vehicle Usage & Fuel Cost Attribution by Department
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Calculation Formula: Fuel Consumed = (Completed KM / 9.5 KM/L) | Total Cost = Fuel Consumed × ₹102.50/L
          </p>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Total Requisitions</th>
                <th>Completed Trips</th>
                <th>Vehicles Utilized</th>
                <th>Total KM Logged</th>
                <th>Est. Fuel (Liters)</th>
                <th>Attributed Fuel Cost (₹)</th>
              </tr>
            </thead>
            <tbody>
              {analyticsData.departments.map(dept => (
                <tr key={dept.department}>
                  <td style={{ fontWeight: '700', color: 'var(--primary)' }}>
                    {dept.department}
                  </td>
                  <td>{dept.totalTrips} trips</td>
                  <td>
                    <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                      {dept.completedTrips}
                    </span>
                  </td>
                  <td>{dept.distinctVehiclesCount} vehicles</td>
                  <td style={{ fontWeight: '600' }}>{dept.totalKm} km</td>
                  <td>{dept.fuelConsumedLiters} L</td>
                  <td style={{ fontWeight: '700', color: 'var(--warning)' }}>
                    ₹{dept.estimatedCostInr.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
