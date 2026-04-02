import React, { useState } from "react";
import "./Prescription.css";

export default function Prescription({ patientId, visitId }) {
  const [medicines, setMedicines] = useState([]);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    medicine: "",
    dosage: "",
    frequency: "",
    days: "",
    instruction: "",
  });

  const addMedicine = () => {
    const newMed = {
      id: Date.now(),
      ...form,
      total: form.dosage * form.days,
    };

    setMedicines([newMed, ...medicines]);
    setShowModal(false);
  };

  return (
    <div className="prescription-container">
      <div className="prescription-header">
        <h3>Prescription</h3>
        <button className="add-btn" onClick={() => setShowModal(true)}>
          + Add Medicine
        </button>
      </div>

      <table className="pres-table">
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Frequency</th>
            <th>Days</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((m) => (
            <tr key={m.id}>
              <td>{m.medicine}</td>
              <td>{m.dosage}</td>
              <td>{m.frequency}</td>
              <td>{m.days}</td>
              <td>{m.total}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* MODAL */}
      {showModal && (
        <div className="modal">
          <div className="modal-box">
            <input
              placeholder="Medicine"
              onChange={(e) =>
                setForm({ ...form, medicine: e.target.value })
              }
            />
            <input
              placeholder="Dosage"
              onChange={(e) =>
                setForm({ ...form, dosage: e.target.value })
              }
            />
            <input
              placeholder="Frequency"
              onChange={(e) =>
                setForm({ ...form, frequency: e.target.value })
              }
            />
            <input
              placeholder="Days"
              onChange={(e) =>
                setForm({ ...form, days: e.target.value })
              }
            />

            <button onClick={addMedicine}>Add</button>
          </div>
        </div>
      )}
    </div>
  );
}