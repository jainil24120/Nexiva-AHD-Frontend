import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import { mapAdminDoctor } from "../services/mappers";
import "../styles/adminDoctors.css";

export default function AdminDoctors() {

    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);

    const [selectedDate, setSelectedDate] = useState("");

    useEffect(() => {

        const loadDoctors = async () => {
            setError("");
            try {
                const res = await api.get("/admin/doctors");
                const mapped = (res.data.data || []).map(d => {
                    const m = mapAdminDoctor(d);
                    return {
                        id: m.userId || m._backendId,
                        doctorId: m.doctorData?.doctorId || "-",
                        name: m.doctorData?.fullName || "-",
                        experience: m.doctorData?.experience || "-",
                        type: m.doctorData?.doctorType || "-",
                        createdAt: m.requestDate || "-",
                        hospitals: (m.hospitals || []).map(h => ({ name: h, joinedOn: "-" }))
                    };
                });
                setDoctors(mapped);
            } catch (err) {
                console.warn("API /admin/doctors failed:", err);
                setError(err.response?.data?.message || "Failed to load doctors");
                setDoctors([]);
            } finally {
                setLoading(false);
            }
        };

        loadDoctors();

    }, []);

    const filtered = doctors.filter(d => {

        const matchSearch =
            d.name.toLowerCase().includes(search.toLowerCase()) ||
            d.doctorId.toLowerCase().includes(search.toLowerCase());

        const doctorDate = d.createdAt
            ? new Date(d.createdAt).toISOString().split("T")[0]
            : null;

        const matchDate = selectedDate
            ? doctorDate === selectedDate
            : true;

        return matchSearch && matchDate;

    });

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;

    const currentDoctors = filtered.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>Doctors</h2>

                {loading && <div className="admin-loader">Loading doctors...</div>}
                {error && <div className="admin-error">{error}</div>}

                <div className="admin-date-filter">
                    <input
                        type="date"
                        className="admin-date-input"
                        value={selectedDate}
                        onChange={(e) => {
                            setSelectedDate(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>

                {selectedDate && (
                    <p className="date-info">
                        Showing doctors created on: {selectedDate}
                    </p>
                )}

                <input
                    className="doctor-search"
                    placeholder="🔍 Search doctor, ID..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                />

                <div className="table-wrapper">

                    <table className="doctor-table">

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Doctor ID</th>
                                <th>Experience</th>
                                <th>Type</th>
                            </tr>
                        </thead>

                        <tbody>

                            {currentDoctors.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="no-data">
                                        No doctors found
                                    </td>
                                </tr>
                            )}

                            {currentDoctors.map(doc => (
                                <tr key={doc.id} onClick={() => setSelectedDoctor(doc)} className="clickable-row">
                                    <td>{doc.name}</td>
                                    <td>{doc.doctorId}</td>
                                    <td>{doc.experience}</td>
                                    <td>{doc.type}</td>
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

            {selectedDoctor && (

                <div className="doctor-dialog-overlay" onClick={() => setSelectedDoctor(null)}>

                    <div className="doctor-dialog" onClick={(e) => e.stopPropagation()}>

                        <h2>{selectedDoctor.name}</h2>

                        <table className="dialog-table">

                            <thead>
                                <tr>
                                    <th>Hospital</th>
                                    <th>Joined Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {selectedDoctor.hospitals.length > 0 ? (
                                    selectedDoctor.hospitals.map((h, i) => (
                                        <tr key={i}>
                                            <td>{h.name}</td>
                                            <td>{h.joinedOn}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="2">Not working in any hospital</td>
                                    </tr>
                                )}

                            </tbody>

                        </table>

                        <button
                            className="dialog-close"
                            onClick={() => setSelectedDoctor(null)}
                        >
                            Close
                        </button>

                    </div>

                </div>

            )}

        </div>

    );
}
