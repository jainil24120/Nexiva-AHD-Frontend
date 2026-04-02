import { useState, useEffect } from "react";
import api from "../../services/api";
import "../../styles/files.css";

export default function Files() {

  const [patients, setPatients] = useState([]);

  // ✅ SEARCH STATE
  const [searchTerm, setSearchTerm] = useState("");

  // ✅ PAGINATION STATE
  const [currentPage, setCurrentPage] = useState(1);
  const [filesPerPage, setFilesPerPage] = useState(25);

  useEffect(() => {
    const loadFiles = async () => {
      try {
        const res = await api.get("/files/hospital");
        const mapped = (res.data.data || []).map(f => {
          const patient = f.patient_id || {};
          const user = patient.userId || {};
          const name = user.name || "";
          return {
            id: f._id,
            fileId: f._id || "-",
            patientId: patient.patient_id || user.userId || "-",
            firstName: name.split(" ")[0] || "",
            lastName: name.split(" ").slice(1).join(" ") || "",
            phone: patient.phone || user.phone || "-",
            status: f.status || "active",
            createdAt: f.createdAt ? new Date(f.createdAt).toLocaleDateString() : "-",
            visits: []
          };
        });
        setPatients(mapped);
      } catch (err) {
        console.warn("API /files/hospital failed:", err);
        setPatients([]);
      }
    };
    loadFiles();
  }, []);

  // ✅ SEARCH FILTER
  const filteredPatients = patients.filter(p =>
    p.fileId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.patientId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.lastName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ✅ PAGINATION LOGIC
  const indexOfLast = currentPage * filesPerPage;
  const indexOfFirst = indexOfLast - filesPerPage;
  const currentPatients = filteredPatients.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredPatients.length / filesPerPage);

  return (
    <div className="files-wrapper">

      <h2>📁 All Patient Files</h2>

      {/* 🔎 SEARCH BAR */}
      <div className="files-search-bar">
        <input
          type="text"
          placeholder="🔍 Search by File ID, Patient ID or Name"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1); // reset page on search
          }}
          className="files-search"
        />
      </div>

      <div className="files-table-wrapper">
        <table className="files-table">
          <thead>
            <tr>
              <th>File ID</th>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Total Visits</th>
            </tr>
          </thead>

          <tbody>
            {currentPatients.map((p) => (
              <tr key={p.id}>
                <td>{p.fileId}</td>
                <td>{p.patientId}</td>
                <td>{p.firstName} {p.lastName}</td>
                <td>{p.visits?.length || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* 📄 PAGINATION */}
      <div className="pagination">
        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={filesPerPage} onChange={(e) => { setFilesPerPage(Number(e.target.value)); setCurrentPage(1); }}>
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

    </div>
  );

}