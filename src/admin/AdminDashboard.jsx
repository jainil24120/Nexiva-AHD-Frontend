import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";
import "../styles/adminDashboard.css";

import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

import { Bar } from "react-chartjs-2";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend
);

export default function AdminDashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState({
        hospitals: 0,
        doctors: 0,
        patients: 0,
        emergencies: 0
    });

    const [hospitalList, setHospitalList] = useState([]);
    const [chartData, setChartData] = useState(null);
    const [pendingRequests, setPendingRequests] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadData = async () => {
            setError("");
            try {
                const res = await api.get("/admin/stats");
                const d = res.data.data;
                setStats({
                    hospitals: d.totalHospitals || 0,
                    doctors: d.totalDoctors || 0,
                    patients: d.totalPatients || 0,
                    emergencies: d.emergencies || 0
                });
                setPendingRequests(d.pendingRequests || 0);
                if (d.topHospitals) setHospitalList(d.topHospitals);
                setChartData({
                    labels: ["Hospitals", "Doctors", "Patients", "Emergencies"],
                    datasets: [{
                        label: "System Data",
                        data: [d.totalHospitals || 0, d.totalDoctors || 0, d.totalPatients || 0, d.emergencies || 0],
                        backgroundColor: ["#6366f1", "#8b5cf6", "#22c55e", "#ef4444"]
                    }]
                });
            } catch (err) {
                console.warn("API /admin/stats failed:", err);
                setError(err.response?.data?.message || "Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return (
        <div className="admin-layout">

            <AdminSidebar />

            <div className="admin-content">

                <h1 className="admin-title">Admin Dashboard</h1>

                {loading && <div className="admin-loader">Loading dashboard...</div>}
                {error && <div className="admin-error">{error}</div>}

                {pendingRequests > 0 && (
                    <div className="request-alert">
                        🔔 {pendingRequests} Pending Requests

                        <button
                            className="view-requests-btn"
                            onClick={() => navigate("/admin/hospital-requests")}
                        >
                            View
                        </button>
                    </div>
                )}

                {/* STATS */}
                <div className="stats-grid">

                    <div className="stat-card gradient-blue">
                        <div className="stat-top">
                            <h3>Hospitals</h3>
                            <span>🏥</span>
                        </div>
                        <p>{stats.hospitals}</p>
                    </div>

                    <div className="stat-card gradient-purple">
                        <div className="stat-top">
                            <h3>Doctors</h3>
                            <span>🧑‍⚕️</span>
                        </div>
                        <p>{stats.doctors}</p>
                    </div>

                    <div className="stat-card gradient-green">
                        <div className="stat-top">
                            <h3>Patients</h3>
                            <span>🙋🏻‍♂️</span>
                        </div>
                        <p>{stats.patients}</p>
                    </div>

                    <div className="stat-card gradient-red">
                        <div className="stat-top">
                            <h3>Emergencies</h3>
                            <span>🚨</span>
                        </div>
                        <p>{stats.emergencies}</p>
                    </div>

                </div>

                {/* CHART */}
                <div className="chart-box">
                    <h3>System Analytics</h3>

                    <div className="chart-wrapper">
                        {chartData && (
                            <Bar
                                data={chartData}
                                options={{
                                    responsive: true,
                                    maintainAspectRatio: false
                                }}
                            />
                        )}
                    </div>
                </div>

                {/* TABLE */}
                <div className="dashboard-card">

                    <h3>Top Hospitals</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>Hospital</th>
                                <th>Patients</th>
                                <th>Doctors</th>
                            </tr>
                        </thead>

                        <tbody>
                            {hospitalList.map((h, i) => (
                                <tr key={i}>
                                    <td>#{i + 1} {h.name}</td>
                                    <td>{h.patients}</td>
                                    <td>{h.doctors}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>

            </div>
        </div>
    );
}
