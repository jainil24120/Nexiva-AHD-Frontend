import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import { mapAdminPatient } from "../services/mappers";
import "../styles/adminPatients.css";

export default function AdminPatients() {

    const [patients, setPatients] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [selectedDate, setSelectedDate] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);

    const calculateAge = (dob) => {
        if (!dob) return "-";

        const birth = new Date(dob);
        const today = new Date();

        let age = today.getFullYear() - birth.getFullYear();
        const m = today.getMonth() - birth.getMonth();

        if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
            age--;
        }

        return age;
    };

    useEffect(() => {

        const loadPatients = async () => {
            try {
                const res = await api.get("/admin/patients");
                const mapped = (res.data.data || []).map(p => {
                    const m = mapAdminPatient(p);
                    return {
                        id: m.userId || m._backendId,
                        name: `${m.firstName || ""} ${m.lastName || ""}`.trim(),
                        age: calculateAge(m.dob),
                        aadhar: m.aadhaar || "-",
                        bloodGroup: "-",
                        createdAt: m.requestDate || null,
                        hospitals: (m.hospitals || []).map(h => ({ name: h, joinedOn: "-" }))
                    };
                });
                setPatients(mapped);
            } catch (err) {
                console.warn("API /admin/patients failed:", err);
                setError(err.response?.data?.message || "Failed to load patients");
                setPatients([]);
            } finally {
                setLoading(false);
            }
        };

        loadPatients();

    }, []);

    const handleDateChange = (e) => {
        setSelectedDate(e.target.value);
        setCurrentPage(1);
    };

    const filtered = patients.filter(p => {

        const matchSearch =
            p.name.toLowerCase().includes(search.toLowerCase()) ||
            p.id.toLowerCase().includes(search.toLowerCase());

        if (!selectedDate) return matchSearch;

        // 🔥 ONLY FIRST CREATED DATE MATCH
        const patientDate = p.createdAt
            ? new Date(p.createdAt).toISOString().split("T")[0]
            : null;

        return matchSearch && patientDate === selectedDate;

    });

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;

    const currentPatients = filtered.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>Patients</h2>

                {loading && <div className="admin-loader">Loading patients...</div>}
                {error && <div className="admin-error">{error}</div>}

                {/* DATE FILTER */}
                <div className="admin-date-filter">

                    <input
                        type="date"
                        className="admin-date-input"
                        value={selectedDate}
                        onChange={handleDateChange}
                    />

                </div>

                {selectedDate && (
                    <p className="date-info">
                        Showing patients created on: {selectedDate}
                    </p>
                )}

                {/* SEARCH */}
                <input
                    className="patient-search"
                    placeholder="🔍 Search patient, ID..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                />

                <div className="table-wrapper">

                    <table className="patient-table">

                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Aadhaar</th>
                                <th>Blood</th>
                            </tr>
                        </thead>

                        <tbody>

                            {currentPatients.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="no-data">
                                        No patients found
                                    </td>
                                </tr>
                            )}

                            {currentPatients.map(p => (
                                <tr
                                    key={p.id}
                                    className="clickable-row"
                                    onClick={() => setSelectedPatient(p)}
                                >
                                    <td>{p.id}</td>
                                    <td>{p.name}</td>
                                    <td>{p.age}</td>
                                    <td>{p.aadhar}</td>
                                    <td>{p.bloodGroup}</td>
                                </tr>
                            ))}

                        </tbody>

                    </table>

                </div>

                <div className="pagination">
                    <div className="rows-per-page">
                        <label>Rows per page:</label>
                        <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                    </div>

                    <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>
                        Prev
                    </button>

                    <span>Page {currentPage} of {totalPages || 1}</span>

                    <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage >= totalPages}>
                        Next
                    </button>
                </div>

            </div>

            {/* DIALOG */}
            {selectedPatient && (
                <div
                    className="doctor-dialog-overlay"
                    onClick={() => setSelectedPatient(null)}
                >
                    <div
                        className="doctor-dialog"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <h2>{selectedPatient.name}</h2>

                        <table className="dialog-table">
                            <thead>
                                <tr>
                                    <th>Hospital</th>
                                    <th>Joined</th>
                                </tr>
                            </thead>

                            <tbody>
                                {selectedPatient.hospitals.map((h, i) => (
                                    <tr key={i}>
                                        <td>{h.name}</td>
                                        <td>{h.joinedOn}</td>
                                    </tr>
                                ))}
                            </tbody>

                        </table>

                        <button
                            className="dialog-close"
                            onClick={() => setSelectedPatient(null)}
                        >
                            Close
                        </button>

                    </div>
                </div>
            )}

        </div>
    );
}