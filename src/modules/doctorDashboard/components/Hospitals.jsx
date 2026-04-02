import React, { useState } from "react";
import "./Hospitals.css";

export default function Hospitals({ selectedHospital, hospitals = [], refreshHospitals }) {
  const hospitalName = selectedHospital?.name || "All Hospitals";
  const [selectedDate, setSelectedDate] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (refreshHospitals) await refreshHospitals();
    setIsRefreshing(false);
  };

  const normalize = (date) => {
    if (!date) return "";
    return new Date(date).toISOString().split("T")[0];
  };

  const filteredHospitals = hospitals.filter((h) => {
    const hospitalMatch =
      hospitalName === "All Hospitals"
        ? true
        : h.name.toLowerCase().includes(hospitalName.toLowerCase());

    const dateMatch = selectedDate
      ? normalize(h.joinedAt) === selectedDate
      : true;

    return hospitalMatch && dateMatch;
  });

  return (
    <div className="hospital-container">
      <div className="header">
        <h2>Hospital Management</h2>
        <div className="header-right">
          <button
            className={`modern-refresh-btn ${isRefreshing ? "refreshing" : ""}`}
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Refresh Data"
          >
            <span className="refresh-icon">&#8635;</span>
          </button>
          <input
            type="date"
            className="date-picker"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
          {selectedDate && (
            <button className="clear-btn" onClick={() => setSelectedDate("")}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Hospital</th>
              <th>Location</th>
              <th>Status</th>
              <th>Joined</th>
            </tr>
          </thead>
          <tbody>
            {filteredHospitals.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-data">
                  No hospitals found
                </td>
              </tr>
            ) : (
              filteredHospitals.map((h, i) => {
                const isSelected =
                  selectedHospital !== "All Hospitals" &&
                  h.name === hospitalName;

                return (
                  <tr key={h._id || i} className={isSelected ? "active-row" : ""}>
                    <td>{i + 1}</td>
                    <td>{h.name}</td>
                    <td>{h.location || "-"}</td>
                    <td>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "6px",
                          background: h.status === "active" ? "#bbf7d0" : "#fecaca",
                          color: h.status === "active" ? "#166534" : "#991b1b",
                          fontWeight: 600,
                          textTransform: "capitalize",
                        }}
                      >
                        {h.status}
                      </span>
                    </td>
                    <td>{h.joinedAt ? new Date(h.joinedAt).toLocaleDateString() : "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
