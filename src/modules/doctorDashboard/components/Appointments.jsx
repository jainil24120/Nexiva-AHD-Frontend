import React, { useState } from "react";
import api from "../../../services/api";
import "./Appointments.css";

export default function Appointments({
  selectedHospital,
  selectedDate,
  appointments,
  setAppointments,
  refreshAppointments,
  patients,
  visits,
  setVisits,
  refreshVisits
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (refreshAppointments) await refreshAppointments();
    setIsRefreshing(false);
  };

  const dateStr = selectedDate
    ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    : "";

  const filtered = (appointments || []).filter((a) => {
    const matchDate = a.date === dateStr;
    const matchStatus = a.status !== "Completed";
    const matchSearch =
      searchQuery === "" ||
      a.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.reason?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchDate && matchStatus && matchSearch;
  });

  const startVisit = async (appt) => {
    try {
      // Update appointment status to Completed
      await api.put(`/appointment/status/${appt._id}`, { status: "Completed" });

      // Refresh both from backend
      if (refreshAppointments) await refreshAppointments();
      if (refreshVisits) await refreshVisits();

      alert(`Appointment marked as completed for ${appt.patientName}.`);
    } catch (err) {
      console.warn("Start visit failed:", err);
      alert("Failed to update appointment status.");
    }
  };

  return (
    <div className="content-box">
      <div className="appointments-header">
        <div>
          <h2>Appointments</h2>
          <p className="subtext">
            {selectedHospital?.name || "All Hospitals"} &bull;{" "}
            {selectedDate?.toDateString()}
          </p>
        </div>
        <div className="header-right">
          <button
            className={`modern-refresh-btn ${isRefreshing ? "refreshing" : ""}`}
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Refresh Data"
            style={{ marginRight: "10px" }}
          >
            <span className="refresh-icon">&#8635;</span>
          </button>
          <div className="search-bar-wrapper">
            <input
              className="modern-search-input"
              type="text"
              placeholder="Search by name, reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="search-clear-btn" onClick={() => setSearchQuery("")} title="Clear">
                &#10005;
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>Patient</th>
              <th>Reason</th>
              <th>Time</th>
              <th>Hospital</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-data">
                  No appointments for this date
                </td>
              </tr>
            ) : (
              filtered.map((a) => (
                <tr key={a._id}>
                  <td className="patient-cell">
                    <span className="name">{a.patientName}</span>
                  </td>
                  <td>{a.reason || "-"}</td>
                  <td>{a.time || "-"}</td>
                  <td>{a.hospital}</td>
                  <td>
                    <span className={`status-badge ${a.status.toLowerCase()}`}>{a.status}</span>
                  </td>
                  <td>
                    {a.status !== "Completed" && (
                      <button className="start-visit-btn" onClick={() => startVisit(a)}>
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
