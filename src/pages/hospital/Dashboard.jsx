import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/dashboard.css";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    todayVisits: 0,
    todayCompleted: 0,
    todayPending: 0,
    activeDoctorsToday: 0,
    totalDoctors: 0,
    totalPatients: 0,
    totalCases: 0
  });
  const [recentVisits, setRecentVisits] = useState([]);

  useEffect(() => {

    // 🔐 AUTH CHECK
    const sessionRaw = localStorage.getItem("hospitalSession");

    if (!sessionRaw) {
      navigate("/login");
      return;
    }

    let parsed;

    try {
      parsed = JSON.parse(sessionRaw);
    } catch (e) {
      console.error("Invalid session");
      navigate("/login");
      return;
    }

    if (parsed.role?.toLowerCase() !== "hospital") {
      navigate("/login");
      return;
    }

    // 📊 DATA LOAD
    const data = parsed?.hospitalData || {};

    // do nothing, let empty data run

    const patients = data.patients || [];
    const visits = data.visits || [];
    const doctors = data.doctors || [];

    const today = new Date().toISOString().split("T")[0];

    let todayVisits = 0;
    let todayCompleted = 0;
    let todayPending = 0;
    let totalCases = 0;

    const activeDoctors = new Set();
    const allVisits = [];

    visits.forEach(v => {

      totalCases++;

      allVisits.push({
        ...v,
        patientName: v.patientName || "Unknown",
        fileId: v.fileId || "-"
      });

      if (v.date === today) {

        todayVisits++;

        if (v.doctorId) activeDoctors.add(v.doctorId);

        const status = v.status?.toLowerCase()?.trim();

        if (status === "pending") todayPending++;
        if (status === "completed") todayCompleted++;
      }

    });

    setRecentVisits(
      allVisits.sort((a, b) => b.id - a.id).slice(0, 5)
    );

    const activeDoctorCount = doctors.filter(
      d => d.accountStatus === "Active"
    ).length;

    setStats({
      todayVisits,
      todayCompleted,
      todayPending,
      activeDoctorsToday: activeDoctors.size,
      totalDoctors: activeDoctorCount,
      totalPatients: patients.length,
      totalCases
    });

    // Fetch from API and override if successful
    (async () => {
      try {
        const res = await api.get("/hospitaldashboard/");
        const d = res.data.data;
        if (d) {
          setStats({
            todayVisits: d.todayVisits || 0,
            todayCompleted: d.todayCompleted || 0,
            todayPending: d.todayPending || 0,
            activeDoctorsToday: d.activeDoctorsToday || 0,
            totalDoctors: d.totalDoctors || 0,
            totalPatients: d.totalPatients || 0,
            totalCases: d.totalCases || 0
          });
          if (d.recentVisits) setRecentVisits(d.recentVisits);
        }
      } catch (err) {
        console.warn("API /hospitaldashboard/ failed, using localStorage:", err);
      }
    })();

  }, []);




  return (
    <div className="dashboard-wrapper">

      <h2>📊 Today's Overview</h2>

      <div className="kpi-grid">

        <div className="kpi-card blue">
          <div className="kpi-top">
            <span>📅</span>
            <h3>{stats.todayVisits}</h3>
          </div>
          <p>Today's Visits</p>
        </div>

        <div className="kpi-card green">
          <div className="kpi-top">
            <span>✅</span>
            <h3>{stats.todayCompleted}</h3>
          </div>
          <p>Completed Today</p>
        </div>

        <div className="kpi-card orange">
          <div className="kpi-top">
            <span>⏳</span>
            <h3>{stats.todayPending}</h3>
          </div>
          <p>Pending Today</p>
        </div>

        <div className="kpi-card purple">
          <div className="kpi-top">
            <span>🧑‍⚕️</span>
            <h3>{stats.activeDoctorsToday}</h3>
          </div>
          <p>Active Doctors Today</p>
        </div>

      </div>

      <h2>📈 Overall Statistics</h2>

      <div className="kpi-grid">

        <div className="kpi-card">
          <div className="kpi-top">
            <span>👨‍⚕️</span>
            <h3>{stats.totalDoctors}</h3>
          </div>
          <p>Total Active Doctors</p>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>👤</span>
            <h3>{stats.totalPatients}</h3>
          </div>
          <p>Total Patients</p>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span>📊</span>
            <h3>{stats.totalCases}</h3>
          </div>
          <p>Total Cases Handled</p>
        </div>

      </div>

      <div className="command-center">

        <div className="timeline-panel">
          <h3>🕒 Live Activity</h3>

          {recentVisits.length > 0 ? (
            recentVisits.map(v => (
              <div key={v.id} className="timeline-item">
                <div className="timeline-dot"></div>
                <div>
                  <p><b>{v.patientName}</b> ({v.fileId})</p>
                  <small>{v.doctorId} • {v.date}</small>
                </div>
              </div>
            ))
          ) : <p>No recent activity</p>}

        </div>

        <div className="performance-panel">

          <h3>⚡ Performance</h3>

          <div className="metric">
            <p>Today's Load</p>
            <div className="progress-bar">
              <div style={{ width: `${stats.todayVisits * 10}%` }}></div>
            </div>
          </div>

          <div className="metric">
            <p>Doctor Utilization</p>
            <div className="progress-bar">
              <div style={{ width: `${stats.activeDoctorsToday * 20}%` }}></div>
            </div>
          </div>

          <div className="metric">
            <p>Status</p>
            <span className="status-active">Operational ✅</span>
          </div>

          <div className="metric">
            <p>Growth</p>
            <span>{stats.totalCases > 0 ? "Growing 📈" : "Stable"}</span>
          </div>

        </div>

      </div>

    </div>
  );
}