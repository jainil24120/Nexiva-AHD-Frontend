import { useState, useEffect, useRef } from "react";
import { fetchActivePlan, isSubExpired } from "../../utils/planUtils";
import api from "../../services/api";
import "../../styles/modal.css";
import "../../styles/emergencies.css";

export default function Emergencies() {

  const [subscription, setSubscription] = useState(null);
  const [subLoading, setSubLoading] = useState(true);
  const [aiLogs, setAiLogs] = useState([]);

  useEffect(() => {
    fetchActivePlan().then(sub => { setSubscription(sub); setSubLoading(false); });
    // Fetch AI usage logs for this hospital
    (async () => {
      try {
        const meRes = await api.get("/hospital/me");
        const hospId = meRes.data?.hospital?._id;
        if (hospId) {
          const logsRes = await api.get(`/hospital/ai-logs/${hospId}`);
          setAiLogs(logsRes.data?.data || []);
        }
      } catch {}
    })();
  }, []);

  const [emergencies, setEmergencies] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState("");

  // ✅ SEARCH STATE
  const [searchTerm, setSearchTerm] = useState("");

  // ✅ PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const patientRef = useRef();
  const conditionRef = useRef();
  const doctorRef = useRef();
  const statusRef = useRef();

  const [form, setForm] = useState({
    patientName: "",
    condition: "",
    assignedDoctor: "",
    status: ""
  });

  const resetForm = () => {
    setForm({
      patientName: "",
      condition: "",
      assignedDoctor: "",
      status: ""
    });
  };

  useEffect(() => {
    const loadEmergencies = async () => {
      try {
        const res = await api.get("/hospital/emergency-logs");
        setEmergencies(res.data.data || []);
      } catch (err) {
        console.warn("API /hospital/emergency-logs failed:", err);
        setEmergencies([]);
      }
    };
    loadEmergencies();
  }, []);

  /* saveEmergencies - handled by API */

  if (subLoading) return <div style={{ padding: "40px", textAlign: "center", color: "#6366f1" }}>Loading...</div>;

  if (!subscription || !subscription.isActive || isSubExpired(subscription)) {
    return <h3 style={{ padding: "40px", textAlign: "center" }}>No active subscription. Please purchase a plan.</h3>;
  }

  const handleCreate = async () => {

    if (!form.patientName || !form.condition || !form.assignedDoctor) {
      setError("All fields are required.");
      return;
    }

    setError("");

    const newEmergency = {
      id: Date.now(),
      emergencyId: "EM-" + Date.now().toString().slice(-5),
      ...form,
      createdAt: new Date().toISOString().split("T")[0]
    };

    try {
      await api.post("/hospital/emergency-logs", newEmergency);
    } catch (err) {
      console.warn("API emergency create failed:", err);
    }

    setEmergencies(prev => [...prev, newEmergency]);

    setShowModal(false);
    resetForm();
  };

  // ✅ SEARCH FILTER
  const filteredEmergencies = emergencies.filter(e =>
    e.emergencyId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.condition?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.assignedDoctor?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    e.status?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ✅ PAGINATION LOGIC
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filteredEmergencies.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredEmergencies.length / itemsPerPage);

  return (
    <div className="emergency-wrapper">

      <h2>🚨 Emergency Cases</h2>

      {/* 🔎 SEARCH */}
      <div className="emergency-search-bar">
        <input
          type="text"
          placeholder="🔍 Search emergency cases..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="emergency-search"
        />
      </div>

      <div className="emergency-table-wrapper">
        <table className="emergency-table">
          <thead>
            <tr>
              <th>Emergency ID</th>
              <th>Patient</th>
              <th>Condition</th>
              <th>Doctor</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {currentItems.map(e => (
              <tr key={e.id}>
                <td>{e.emergencyId}</td>
                <td>{e.patientName}</td>
                <td>{e.condition}</td>
                <td>{e.assignedDoctor}</td>
                <td>{e.status}</td>
                <td>{e.createdAt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📄 PAGINATION */}
      <div className="pagination">
        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button
          onClick={() => setCurrentPage(p => p - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span>
          Page {currentPage} of {totalPages || 1}
        </span>

        <button
          onClick={() => setCurrentPage(p => p + 1)}
          disabled={currentPage >= totalPages}
        >
          Next
        </button>
      </div>

      {/* AI Usage Logs — visible to hospital */}
      {aiLogs.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h3 style={{ marginBottom: 12 }}>AI Emergency Analysis Usage</h3>
          <div className="emergency-table-wrapper">
            <table className="emergency-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Doctor</th>
                  <th>Patient</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {aiLogs.slice().reverse().map((log, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{log.doctorName || "-"}</td>
                    <td>{log.patientName || "-"}</td>
                    <td>{log.usedAt ? new Date(log.usedAt).toLocaleString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}