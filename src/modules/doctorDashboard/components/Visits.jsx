import React, { useState } from "react";
import "./Visits.css";

export default function Visits({
  selectedHospital,
  selectedDate,
  visits,
  setVisits,
  refreshVisits,
  patients,
  openPresCreator
}) {
  const [search, setSearch] = useState("");
  const [showChoiceModal, setShowChoiceModal] = useState(false);
  const [activeVisit, setActiveVisit] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    if (refreshVisits) await refreshVisits();
    setIsRefreshing(false);
  };

  const dateStr = selectedDate
    ? `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`
    : "";

  const filtered = (visits || []).filter((v) => {
    const patientName = v.patient || "";
    const matchesSearch = patientName.toLowerCase().includes(search.toLowerCase());
    const matchesDate = v.date === dateStr;
    return matchesSearch && matchesDate;
  });

  return (
    <div className="visits-container content-box">
      <div className="visits-header">
        <div>
          <h2>Visits</h2>
          <p className="subtext">
            {selectedHospital?.name || "All Hospitals"} &bull; {selectedDate?.toDateString()}
          </p>
        </div>
        <div className="visits-actions">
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
              placeholder="Search patient..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear-btn" onClick={() => setSearch("")} title="Clear">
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
              <th>Hospital</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan="5" className="no-data">
                  No visits recorded for this date
                </td>
              </tr>
            ) : (
              filtered.map((v) => (
                <tr key={v._id}>
                  <td className="patient-cell">
                    <span className="name">{v.patient}</span>
                  </td>
                  <td>{v.symptoms || v.visitType}</td>
                  <td>{v.hospital}</td>
                  <td>
                    <span className={`badge ${v.status === "completed" ? "green" : "orange"}`}>
                      {v.status || "pending"}
                    </span>
                  </td>
                  <td>
                    {v.status !== "completed" ? (
                      <button
                        className="start-visit-btn"
                        onClick={() => {
                          setActiveVisit(v);
                          setShowChoiceModal(true);
                        }}
                      >
                        Finish Visit
                      </button>
                    ) : (
                      <button
                        className="pres-btn"
                        onClick={() => {
                          setActiveVisit(v);
                          setShowChoiceModal(true);
                        }}
                      >
                        View
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showChoiceModal && activeVisit && (
        <div className="modal-overlay" onClick={() => setShowChoiceModal(false)}>
          <div
            className="modal-card choice-modal"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: "520px" }}
          >
            <h3>
              {activeVisit.status === "completed" ? "Visit Completed" : "Finish Visit"}
            </h3>
            <p className="subtext" style={{ marginBottom: "10px" }}>
              Patient: {activeVisit.patient}
            </p>

            {/* Visit details */}
            <div style={{ background: "#f8fafc", padding: "12px 16px", borderRadius: 10, marginBottom: 16, fontSize: 14, color: "#334155" }}>
              <p style={{ margin: "4px 0" }}><strong>Type:</strong> {activeVisit.visitType}</p>
              {activeVisit.symptoms && <p style={{ margin: "4px 0" }}><strong>Symptoms:</strong> {activeVisit.symptoms}</p>}
              {activeVisit.diagnosis && <p style={{ margin: "4px 0" }}><strong>Diagnosis:</strong> {activeVisit.diagnosis}</p>}
            </div>

            <div className="choice-grid" style={{ display: "grid", gap: "12px", marginBottom: "20px" }}>
              {activeVisit.status !== "completed" ? (
                <button
                  className="choice-btn digital"
                  onClick={() => {
                    setShowChoiceModal(false);
                    openPresCreator(activeVisit);
                  }}
                >
                  <div className="text">
                    <strong>Create Digital Prescription</strong>
                  </div>
                </button>
              ) : (
                <>
                  <button
                    className="choice-btn digital"
                    onClick={() => {
                      setShowChoiceModal(false);
                      openPresCreator(activeVisit, true);
                    }}
                  >
                    <div className="text">
                      <strong>View Prescription</strong>
                      <span>View saved prescription & print</span>
                    </div>
                  </button>

                  <button
                    className="choice-btn upload"
                    onClick={() => {
                      setShowChoiceModal(false);
                      openPresCreator(activeVisit, false);
                    }}
                  >
                    <div className="text">
                      <strong>Edit / Add Report</strong>
                      <span>Update prescription or upload a report</span>
                    </div>
                  </button>
                </>
              )}
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setShowChoiceModal(false)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
