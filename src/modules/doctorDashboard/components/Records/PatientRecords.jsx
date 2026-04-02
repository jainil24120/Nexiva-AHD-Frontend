import React, { useState } from "react";
import "./PatientRecords.css";

export default function PatientRecords({ patient, onBack }) {
  // ✅ Fallback patient (fixes sample data issue)
  const activePatient =
    patient || {
      id: 1,
      name: "Demo Patient",
      age: 40,
      disease: "Testing Mode",
    };

  // ✅ Sample visits
  const [visits, setVisits] = useState([
    {
      id: 1,
      date: "2024-01-10",
      diagnosis: "Diabetes Checkup",
      prescription: "Metformin 500mg",
    },
    {
      id: 2,
      date: "2024-02-05",
      diagnosis: "Blood Pressure Review",
      prescription: "Amlodipine 5mg",
    },
  ]);

  const [showModal, setShowModal] = useState(false);
  const [newVisit, setNewVisit] = useState({
    date: "",
    diagnosis: "",
    prescription: "",
  });

  // ✅ Add visit
  const handleAddVisit = () => {
    if (!newVisit.date || !newVisit.diagnosis) {
      alert("Fill required fields");
      return;
    }

    setVisits([
      ...visits,
      { ...newVisit, id: Date.now() },
    ]);

    setNewVisit({ date: "", diagnosis: "", prescription: "" });
    setShowModal(false);
  };

  // ✅ Delete visit
  const handleDelete = (id) => {
    if (window.confirm("Delete this visit?")) {
      setVisits(visits.filter((v) => v.id !== id));
    }
  };

  return (
    <div className="content-box">
      {/* Back */}
      {onBack && (
        <button className="back-btn" onClick={onBack}>
          ← Back to Patients
        </button>
      )}

      <h2>Patient Record</h2>
      <p className="sub-text">Detailed medical history and visit records</p>

      {/* Patient Card */}
      <div className="patient-card">
        <div><strong>ID:</strong> {activePatient.id}</div>
        <div><strong>Name:</strong> {activePatient.name}</div>
        <div><strong>Age:</strong> {activePatient.age}</div>
        <div><strong>Disease:</strong> {activePatient.disease}</div>
      </div>

      {/* Header */}
      <div className="section-header">
        <h3>Visit History</h3>
        <button className="add-btn" onClick={() => setShowModal(true)}>
          + Add Visit
        </button>
      </div>

      {/* Empty state */}
      {visits.length === 0 ? (
        <p className="empty">No visits yet</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Diagnosis</th>
              <th>Prescription</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {visits.map((visit) => (
              <tr key={visit.id}>
                <td>{visit.date}</td>
                <td>{visit.diagnosis}</td>
                <td>{visit.prescription || "-"}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(visit.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {/* ADD VISIT MODAL */}
      {showModal && (
        <div className="modal">
          <div className="modal-box">
            <h3>Add Visit</h3>

            <input
              type="date"
              value={newVisit.date}
              onChange={(e) =>
                setNewVisit({ ...newVisit, date: e.target.value })
              }
            />

            <input
              placeholder="Diagnosis"
              value={newVisit.diagnosis}
              onChange={(e) =>
                setNewVisit({ ...newVisit, diagnosis: e.target.value })
              }
            />

            <input
              placeholder="Prescription"
              value={newVisit.prescription}
              onChange={(e) =>
                setNewVisit({ ...newVisit, prescription: e.target.value })
              }
            />

            <div className="modal-actions">
              <button className="add-confirm" onClick={handleAddVisit}>
                Add Visit
              </button>
              <button className="cancel" onClick={() => setShowModal(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
