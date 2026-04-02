import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import { mapHospitalRequest } from "../services/mappers";
import "../styles/adminHospitals.css";

export default function AdminHospitals() {

    const [hospitals, setHospitals] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);

    useEffect(() => {

        const loadHospitals = async () => {
            try {
                const res = await api.get("/hospital/all");
                const mapped = (res.data.hospitals || res.data.data || []).map(h => {
                    const m = mapHospitalRequest(h);
                    return {
                        id: m.userId,
                        name: m.hospitalData?.hospitalName || "Unnamed Hospital",
                        hospitalId: m.hospitalData?.hospitalId || "-",
                        address: m.hospitalData?.address || "-",
                        contact: m.hospitalData?.phone || "-",
                        type: m.hospitalData?.type || "-",
                        patients: 0,
                        doctors: 0,
                        access: h.access || "granted",
                        _backendId: m._backendId
                    };
                });
                setHospitals(mapped);
            } catch (err) {
                console.warn("API /hospital/all failed:", err);
                setError(err.response?.data?.message || "Failed to load hospitals");
                setHospitals([]);
            } finally {
                setLoading(false);
            }
        };

        loadHospitals();

    }, []);

    const handleAccess = async (id, status) => {

        const hospital = hospitals.find(h => h.id === id);
        try {
            if (hospital?._backendId) {
                await api.patch(`/hospital/${hospital._backendId}/status`, { access: status });
            }
        } catch (err) {
            console.warn("API access toggle failed:", err);
        }

        setHospitals(prev =>
            prev.map(h => h.id === id ? { ...h, access: status } : h)
        );

    };

    const filtered = hospitals.filter(h =>
        h.name.toLowerCase().includes(search.toLowerCase())
    );

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentHospitals = filtered.slice(indexOfFirst, indexOfLast);

    const totalPages = Math.ceil(filtered.length / itemsPerPage);

    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>Hospitals</h2>

                {loading && <div className="admin-loader">Loading hospitals...</div>}
                {error && <div className="admin-error">{error}</div>}

                <input
                    className="hospital-search"
                    placeholder="🔍 Search hospital"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="table-wrapper">

                    <table className="hospital-table">

                        <thead>
                            <tr>
                                <th>Hospital Name</th>
                                <th>ID</th>
                                <th>Address</th>
                                <th>Contact</th>
                                <th>Type</th>
                                <th>Patients</th>
                                <th>Doctors</th>
                                <th>Access</th>
                            </tr>
                        </thead>

                        <tbody>

                            {currentHospitals.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="no-data">
                                        No hospitals found
                                    </td>
                                </tr>
                            )}

                            {currentHospitals.map(h => (
                                <tr key={h.id} className="row-hover">

                                    <td>{h.name}</td>
                                    <td>{h.hospitalId}</td>
                                    <td>{h.address}</td>
                                    <td>{h.contact}</td>
                                    <td>{h.type}</td>
                                    <td>{h.patients}</td>
                                    <td>{h.doctors}</td>

                                    <td>
                                        <select
                                            className="access-select"
                                            value={h.access}
                                            onChange={(e) => handleAccess(h.id, e.target.value)}
                                        >
                                            <option value="granted">Granted</option>
                                            <option value="denied">Denied</option>
                                        </select>
                                    </td>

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

        </div>

    );
}