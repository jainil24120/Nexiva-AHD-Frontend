import { useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";

export default function VisitForm() {
  const { patientId, visitId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const isEdit =
    new URLSearchParams(location.search).get("edit") === "true";

  const isNew = !visitId;
  const isReadOnly = !isNew && !isEdit;

  const [formData, setFormData] = useState({
    description: "",
    medication: "",
    dosage: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = () => {
    if (isNew) {
      console.log("Creating visit for patient:", patientId, formData);
    } else if (isEdit) {
      console.log("Updating visit:", visitId, formData);
    }

    navigate(-1); // Go back to history
  };

  return (
    <div>
      <h2>
        {isNew
          ? "Create Visit"
          : isEdit
          ? "Edit Visit"
          : "Visit Details"}
      </h2>

      <p><strong>Patient ID:</strong> {patientId}</p>
      <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>

      <textarea
        name="description"
        placeholder="Description"
        value={formData.description}
        onChange={handleChange}
        readOnly={isReadOnly}
      />

      <input
        name="medication"
        placeholder="Medication"
        value={formData.medication}
        onChange={handleChange}
        readOnly={isReadOnly}
      />

      <input
        name="dosage"
        placeholder="Dosage"
        value={formData.dosage}
        onChange={handleChange}
        readOnly={isReadOnly}
      />

      {!isReadOnly && (
        <button onClick={handleSubmit}>Submit</button>
      )}

      <button onClick={() => navigate(-1)}>
        Back
      </button>
    </div>
  );
}
