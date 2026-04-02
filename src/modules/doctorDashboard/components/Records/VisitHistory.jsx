import { useNavigate, useParams } from "react-router-dom";

export default function VisitHistory() {
  const navigate = useNavigate();
  const { patientId } = useParams();

  const visits = [
    { id: 1, date: "10 Feb 2026" },
    { id: 2, date: "15 Feb 2026" },
  ];

  return (
    <div>
      <h3>Visit History</h3>

      {visits.map((visit) => (
        <div key={visit.id} className="visit-card">
          <p>{visit.date}</p>

          <button
            onClick={() =>
              navigate(
                `/patient/${patientId}/visits/${visit.id}/prescription`
              )
            }
          >
            📄 Create Prescription
          </button>
        </div>
      ))}
    </div>
  );
}