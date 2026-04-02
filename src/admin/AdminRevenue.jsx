import { useEffect, useState } from "react";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import {
    PieChart,
    Pie,
    Cell,
    Tooltip,
    ResponsiveContainer
} from "recharts";

import "../styles/adminRevenue.css";

export default function AdminRevenue() {

    const [subscriptions, setSubscriptions] = useState([]);
    const [totalRevenue, setTotalRevenue] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(25);

    useEffect(() => {

        const loadRevenue = async () => {
            try {
                const res = await api.get("/admin/revenue");
                const d = res.data.data;
                const sales = (d?.recentSales || []).map(s => ({
                    hospital: s.ownerId?.name || "Unknown",
                    plan: s.plan || "-",
                    price: s.price || 0,
                    date: s.startDate ? new Date(s.startDate).toLocaleDateString() : "-",
                    expiry: s.endDate ? new Date(s.endDate).toLocaleDateString() : "-",
                }));
                setSubscriptions(sales);
                setTotalRevenue(d?.totalRevenue || 0);
            } catch (err) {
                console.warn("API /admin/revenue failed:", err);
                setError(err.response?.data?.message || "Failed to load revenue data");
                setSubscriptions([]);
                setTotalRevenue(0);
            } finally {
                setLoading(false);
            }
        };

        loadRevenue();

    }, []);

    /* SEARCH FILTER */
    const filtered = subscriptions.filter(s =>
        s.hospital.toLowerCase().includes(search.toLowerCase()) ||
        s.plan.toLowerCase().includes(search.toLowerCase())
    );

    /* PAGINATION */
    const totalPages = Math.ceil(filtered.length / itemsPerPage);
    const indexOfLast = currentPage * itemsPerPage;
    const indexOfFirst = indexOfLast - itemsPerPage;
    const currentData = filtered.slice(indexOfFirst, indexOfLast);

    /* PAGE FIX */
    useEffect(() => {
        setCurrentPage(1);
    }, [search]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages || 1);
        }
    }, [filtered, totalPages]);

    /* GRAPH */
    const planData = [
        { name: "Basic", value: subscriptions.filter(s => s.plan === "Basic").length },
        { name: "Pro", value: subscriptions.filter(s => s.plan === "Pro").length },
        { name: "Enterprise", value: subscriptions.filter(s => s.plan === "Enterprise").length }
    ];

    const colors = ["#3b82f6", "#10b981", "#f59e0b"];

    return (

        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-main">

                <h2>Revenue</h2>

                {loading && <div className="admin-loader">Loading revenue data...</div>}
                {error && <div className="admin-error">{error}</div>}

                <div className="revenue-cards">

                    <div className="card-pro blue">
                        <div className="card-icon">🏥</div>
                        <div className="card-info">
                            <p>Total Hospitals</p>
                            <h2>{subscriptions.length}</h2>
                        </div>
                    </div>

                    <div className="card-pro green">
                        <div className="card-icon">💰</div>
                        <div className="card-info">
                            <p>Total Revenue</p>
                            <h2>₹ {totalRevenue}</h2>
                        </div>
                    </div>

                    <div className="card-pro orange">
                        <div className="card-icon">📊</div>
                        <div className="card-info">
                            <p>Active Subscriptions</p>
                            <h2>{subscriptions.length}</h2>
                        </div>
                    </div>

                </div>

                {/* GRAPH */}
                <div className="revenue-graph">

                    <h3>Plan Distribution</h3>

                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={planData} dataKey="value" outerRadius={100} label>
                                {planData.map((entry, index) => (
                                    <Cell key={index} fill={colors[index % colors.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>

                </div>

                {/* TABLE */}
                <div className="subscription-table">

                    <h3>Subscription Sales</h3>

                    {/* SEARCH */}
                    <input
                        className="table-search"
                        placeholder="🔍 Search hospital or plan..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Hospital</th>
                                    <th>Plan</th>
                                    <th>Price</th>
                                    <th>Purchase Date</th>
                                    <th>Expiry Date</th>
                                </tr>
                            </thead>

                            <tbody>

                                {currentData.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="no-data">
                                            No subscriptions found
                                        </td>
                                    </tr>
                                )}

                                {currentData.map((s, i) => (
                                    <tr key={i}>
                                        <td>{s.hospital}</td>
                                        <td>{s.plan}</td>
                                        <td>₹ {s.price}</td>
                                        <td>{s.date}</td>
                                        <td>{s.expiry}</td>
                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* PAGINATION */}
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

        </div>

    );

}