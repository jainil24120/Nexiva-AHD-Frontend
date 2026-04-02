// AdminHospitalRequests.jsx (FINAL - NO LOGIC CHANGE)

import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import { mapHospitalRequest } from "../services/mappers";
import "../styles/adminHospitalRequests.css";

export default function AdminHospitalRequests() {

    const [requests, setRequests] = useState([]);
    const [selected, setSelected] = useState(null);
    const [selectedDoc, setSelectedDoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);

    useEffect(() => {
        document.body.style.overflow = selectedDoc ? "hidden" : "auto";
    }, [selectedDoc]);

    const loadRequests = async () => {
        setError("");
        try {
            const res = await api.get("/hospital/all");
            const all = (res.data.hospitals || res.data.data || []).map(mapHospitalRequest);
            setRequests(all);
        } catch (err) {
            console.warn("API /hospital/all failed:", err);
            setError(err.response?.data?.message || "Failed to load hospital requests");
            setRequests([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadRequests(); }, []);

    const filteredRequests = requests.filter(req => {
        const name = req.hospitalData?.hospitalName?.toLowerCase() || "";
        const email = req.email?.toLowerCase() || "";
        const city = req.hospitalData?.city?.toLowerCase() || "";
        const license = req.hospitalData?.regNo?.toLowerCase() || "";

        return (
            name.includes(search.toLowerCase()) ||
            email.includes(search.toLowerCase()) ||
            city.includes(search.toLowerCase()) ||
            license.includes(search.toLowerCase())
        );
    });

    const handleApprove = async (userId) => {
        const req = requests.find(r => r.userId === userId);
        try {
            if (req?._backendId) {
                await api.patch(`/hospital/${req._backendId}/verify`, { verification_status: "verified" });
                await api.patch(`/hospital/${req._backendId}/status`, { status: "active" });
            }
        } catch (err) {
            console.warn("API approve failed:", err);
        }
        await loadRequests();
    };

    const handleReject = async (userId) => {
        const req = requests.find(r => r.userId === userId);
        try {
            if (req?._backendId) {
                await api.patch(`/hospital/${req._backendId}/verify`, { verification_status: "rejected" });
            }
        } catch (err) {
            console.warn("API reject failed:", err);
        }
        await loadRequests();
    };

    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentRequests = filteredRequests.slice(indexOfFirst, indexOfLast);
    const totalPages = Math.ceil(filteredRequests.length / itemsPerPage);

    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>Hospital Requests</h2>

                {loading && <div className="admin-loader">Loading hospital requests...</div>}
                {error && <div className="admin-error">{error}</div>}

                <input
                    className="admin-search"
                    placeholder="🔍 Search hospital, email, city, license..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="table-wrapper">

                    <table className="requests-table">

                        <thead>
                            <tr>
                                <th>Hospital</th>
                                <th>Email</th>
                                <th>City</th>
                                <th>License No</th>
                                <th>Request Date</th>
                                <th>Status</th>
                                <th>Document</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>

                            {currentRequests.length === 0 && (
                                <tr>
                                    <td colSpan="8" className="no-data">
                                        No requests found
                                    </td>
                                </tr>
                            )}

                            {currentRequests.map(req => (

                                <tr
                                    key={req.userId}
                                    onClick={() => setSelected(req)}
                                    className="clickable-row"
                                >

                                    <td>{req.hospitalData?.hospitalName}</td>
                                    <td>{req.email}</td>
                                    <td>{req.hospitalData?.city}</td>
                                    <td>{req.hospitalData?.regNo}</td>

                                    <td>
                                        {req.requestDate
                                            ? new Date(req.requestDate).toLocaleDateString()
                                            : "-"}
                                    </td>

                                    <td>
                                        <span className={`status-${req.status}`}>
                                            {req.status}
                                        </span>
                                    </td>

                                    <td>
                                        {req.fileData ? (
                                            <span
                                                className="file-link"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedDoc(req.fileData);
                                                }}
                                            >
                                                View
                                            </span>
                                        ) : "-"}
                                    </td>

                                    <td onClick={(e) => e.stopPropagation()}>
                                        <div className="action-buttons">
                                            <button
                                                className="approve-btn"
                                                onClick={() => handleApprove(req.userId)}
                                            >
                                                Approve
                                            </button>

                                            <button
                                                className="reject-btn"
                                                onClick={() => handleReject(req.userId)}
                                            >
                                                Reject
                                            </button>
                                        </div>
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

            {/* DIALOG */}
            {selected && (
                <div className="request-dialog-overlay" onClick={() => setSelected(null)}>
                    <div className="request-dialog" onClick={(e) => e.stopPropagation()}>

                        <h2>{selected.hospitalData?.hospitalName}</h2>

                        <table className="dialog-table">
                            <tbody>
                                <tr><th>Email</th><td>{selected.email}</td></tr>
                                <tr><th>Phone</th><td>{selected.hospitalData?.phone}</td></tr>
                                <tr><th>State</th><td>{selected.hospitalData?.state}</td></tr>
                                <tr><th>City</th><td>{selected.hospitalData?.city}</td></tr>
                                <tr><th>Pincode</th><td>{selected.hospitalData?.pincode}</td></tr>
                                <tr><th>Hospital Type</th><td>{selected.hospitalData?.type}</td></tr>
                                <tr><th>License No</th><td>{selected.hospitalData?.regNo}</td></tr>
                                <tr><th>Address</th><td>{selected.hospitalData?.address}</td></tr>
                                <tr>
                                    <th>Document</th>
                                    <td>
                                        {selected.fileData ? (
                                            <span
                                                className="file-link"
                                                onClick={() => setSelectedDoc(selected.fileData)}
                                            >
                                                Open Document
                                            </span>
                                        ) : "Not Uploaded"}
                                    </td>
                                </tr>
                            </tbody>
                        </table>

                        <button className="dialog-close" onClick={() => setSelected(null)}>
                            Close
                        </button>

                    </div>
                </div>
            )}

            {/* DOC VIEW */}
            {selectedDoc && (
                <div className="doc-overlay" onClick={() => setSelectedDoc(null)}>
                    <button
                        className="doc-close"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedDoc(null);
                        }}
                    >
                        ✕
                    </button>

                    {selectedDoc?.startsWith("data:application/pdf") ? (
                        <iframe src={selectedDoc} className="doc-frame" />
                    ) : (
                        <img src={selectedDoc} className="doc-image" />
                    )}
                </div>
            )}

        </div>
    );
}