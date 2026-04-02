import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import "./Patients.css";

export default function Patients({ selectedHospital, openPresCreator }) {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const recordsPerPage = 10;

  const fetchPatients = async () => {
    try {
      // Get visits for this doctor, which include file → patient + hospital info
      const res = await api.get("/visits/");
      const visits = res.data.data || [];

      // Build unique patients from visits, filtered by selected hospital
      const patientMap = {};
      visits.forEach(v => {
        const file = v.file_id;
        if (!file || !file.patient_id) return;

        // Filter by selected hospital ID if one is selected
        const fileHospitalId = file.hospital_id?._id || file.hospital_id;
        if (selectedHospital?._id && fileHospitalId?.toString() !== selectedHospital._id) return;

        const patient = file.patient_id;
        const pId = patient._id || file.patient_id;
        const patientName = patient.userId?.name || patient.name || "Unknown";

        if (!patientMap[pId]) {
          patientMap[pId] = {
            _id: pId,
            name: patientName,
            phone: patient.phone || patient.userId?.phone || "",
            gender: patient.gender || "-",
            bloodGroup: patient.bloodGroup || "-",
            hospital: file.hospital_id?.name || "Unknown",
            hospitalId: fileHospitalId,
            visits: [],
          };
        }

        patientMap[pId].visits.push({
          _id: v._id,
          date: v.createdAt ? v.createdAt.split("T")[0] : "-",
          visitType: v.visit_type || "OPD",
          symptoms: v.symptoms || "",
          diagnosis: v.diagnosis || "",
          notes: v.notes || "",
          status: v.status || "pending",
        });
      });

      setPatients(Object.values(patientMap));
    } catch (err) {
      console.warn("Fetch patients failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPatients(); }, [selectedHospital?._id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchPatients();
    setIsRefreshing(false);
  };

  const filteredPatients = patients.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      searchQuery === "" ||
      p.name?.toLowerCase().includes(q) ||
      p.hospital?.toLowerCase().includes(q) ||
      p.bloodGroup?.toLowerCase().includes(q);
    return matchesSearch;
  });

  const totalPages = Math.ceil(filteredPatients.length / recordsPerPage);
  const indexOfLast = currentPage * recordsPerPage;
  const indexOfFirst = indexOfLast - recordsPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirst, indexOfLast);

  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#6366f1" }}>Loading patients...</div>;
  }

  return (
    <div className="patients-container content-box">
      <div className="patients-header">
        <div>
          <h2>Patients Database</h2>
          <span className="count">{filteredPatients.length} Records</span>
        </div>
        <div className="search-bar-wrapper">
          <button
            className={`modern-refresh-btn ${isRefreshing ? "refreshing" : ""}`}
            onClick={handleRefresh}
            disabled={isRefreshing}
            title="Refresh Data"
            style={{ marginRight: "10px", width: "36px", height: "36px", borderRadius: "8px" }}
          >
            <span className="refresh-icon" style={{ fontSize: "16px" }}>&#8635;</span>
          </button>
          <input
            className="modern-search-input"
            type="text"
            placeholder="Search by name, hospital..."
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
          />
          {searchQuery && (
            <button className="search-clear-btn" onClick={() => setSearchQuery("")} title="Clear">&#10005;</button>
          )}
        </div>
      </div>

      <div className="table-card">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Patient Name</th>
              <th>Gender</th>
              <th>Blood</th>
              <th>Hospital</th>
              <th>Visits</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentPatients.length === 0 ? (
              <tr>
                <td colSpan="7" className="no-data">No patients found</td>
              </tr>
            ) : (
              currentPatients.map((p, idx) => (
                <tr key={p._id} className="clickable-row" onClick={() => setSelectedPatient(p)}>
                  <td>{indexOfFirst + idx + 1}</td>
                  <td><strong>{p.name}</strong></td>
                  <td>{p.gender}</td>
                  <td>{p.bloodGroup}</td>
                  <td>{p.hospital}</td>
                  <td>{p.visits.length}</td>
                  <td className="action-cell">
                    <button className="view-history-btn">View Profile</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {totalPages > 1 && (
          <div className="pagination">
            <button disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>Prev</button>
            {[...Array(totalPages)].map((_, index) => (
              <button
                key={index}
                className={currentPage === index + 1 ? "active-page" : ""}
                onClick={() => setCurrentPage(index + 1)}
              >
                {index + 1}
              </button>
            ))}
            <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>Next</button>
          </div>
        )}
      </div>

      {selectedPatient && (
        <div className="modal-overlay" onClick={() => setSelectedPatient(null)}>
          <div className="modal-card patient-modal" onClick={(e) => e.stopPropagation()}>
            <div className="patient-premium-header">
              <div className="p-header-top">
                <div className="p-avatar-large">{selectedPatient.name.charAt(0)}</div>
                <div className="p-main-info">
                  <h3>{selectedPatient.name}</h3>
                  <p>{selectedPatient.hospital}</p>
                </div>
                <button className="close-x-btn" onClick={() => setSelectedPatient(null)}>&#10005;</button>
              </div>

              <div className="p-health-snapshot">
                <div className="snap-item">
                  <span className="snap-label">Gender</span>
                  <span className="snap-value">{selectedPatient.gender}</span>
                </div>
                <div className="snap-item">
                  <span className="snap-label">Blood Group</span>
                  <span className="snap-value badge-blood">{selectedPatient.bloodGroup}</span>
                </div>
                <div className="snap-item">
                  <span className="snap-label">Total Visits</span>
                  <span className="snap-value">{selectedPatient.visits.length}</span>
                </div>
                <div className="snap-item">
                  <span className="snap-label">Phone</span>
                  <span className="snap-value">{selectedPatient.phone || "N/A"}</span>
                </div>
              </div>
            </div>

            <div className="medical-history-section">
              <div className="history-sec-header">
                <h4>Visit History</h4>
                <span className="record-count">{selectedPatient.visits.length} Visits</span>
              </div>

              <div className="history-timeline">
                {selectedPatient.visits.length === 0 ? (
                  <p className="no-history">No past visits recorded.</p>
                ) : (
                  selectedPatient.visits.map((visit) => (
                    <div className="timeline-item" key={visit._id}>
                      <div className="timeline-marker"></div>
                      <div className="timeline-content">
                        <div className="record-main-row">
                          <div className="record-info-left">
                            <span className="record-date">{visit.date}</span>
                            <span className="record-reason">{visit.visitType} - {visit.status}</span>
                          </div>
                        </div>
                        {visit.symptoms && <p><strong>Symptoms:</strong> {visit.symptoms}</p>}
                        {visit.diagnosis && <p><strong>Diagnosis:</strong> {visit.diagnosis}</p>}
                        {visit.notes && <p><strong>Notes:</strong> {visit.notes}</p>}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setSelectedPatient(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
