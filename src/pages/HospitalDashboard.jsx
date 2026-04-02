import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import { mapHospitalToSession } from "../services/mappers";

import Dashboard from "./hospital/Dashboard";
import Patients from "./hospital/Patients";
import Doctors from "./hospital/Doctors";
import Files from "./hospital/Files";
import Store from "./hospital/Store";
import SubscriptionBilling from "./hospital/SubscriptionBilling";
import Emergencies from "./hospital/Emergencies";
import Settings from "./hospital/Settings";
import Visits from "./hospital/Visits";
import DoctorActivity from "./hospital/DoctorActivity";

import nexivaLogo from "../assets/logo.png";

import "../styles/hospitalDashboard.css";

function HospitalDashboard() {

  const [session, setSession] = useState(null);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");

  useEffect(() => {

    const loadSession = () => {

      let storedSession = null;

      try {
        storedSession = JSON.parse(localStorage.getItem("hospitalSession"));
      } catch (e) {
        storedSession = null;
      }

      if (!storedSession || storedSession.role?.toLowerCase() !== "hospital") {
        navigate("/login");
        return;
      }

      setSession(storedSession);

      // Fetch latest data from API
      (async () => {
        try {
          const [hospitalRes, authRes] = await Promise.all([
            api.get("/hospital/me"),
            api.get("/auth/me")
          ]);
          const sessionData = mapHospitalToSession(authRes.data.data, hospitalRes.data.hospital);
          localStorage.setItem("hospitalSession", JSON.stringify(sessionData));
          setSession(sessionData);
        } catch (err) {
          console.warn("API /hospital/me failed, using existing session:", err);
        }
      })();

    };

    loadSession();

    window.addEventListener("logoUpdated", loadSession);

    return () => {
      window.removeEventListener("logoUpdated", loadSession);
    };

  }, [navigate]);

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("hospitalSession");
      navigate("/login");
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case "doctors": return <Doctors />;
      case "doctorActivity": return <DoctorActivity />;
      case "patients": return <Patients />;
      case "visits": return <Visits />;
      case "files": return <Files />;
      case "store": return <Store />;
      case "subscriptionBilling": return <SubscriptionBilling />;
      case "emergencies": return <Emergencies />;
      case "settings": return <Settings />;
      default: return <Dashboard />;
    }
  };

 if (!session) return <div>Loading...</div>;

  return (
    <div className="hospital-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-logo">
          <img src={nexivaLogo} alt="logo" className="sidebar-logo-img" />
          <span>NEXIVA</span>
        </div>

        <nav className="sidebar-menu">

          <div className={`menu-item ${activeTab === "dashboard" ? "active" : ""}`} onClick={() => setActiveTab("dashboard")}>📊 Dashboard</div>
          <div className={`menu-item ${activeTab === "doctors" ? "active" : ""}`} onClick={() => setActiveTab("doctors")}>🧑‍⚕️ Doctors</div>
          <div className={`menu-item ${activeTab === "doctorActivity" ? "active" : ""}`} onClick={() => setActiveTab("doctorActivity")}>📆 Doctor Activity</div>
          <div className={`menu-item ${activeTab === "patients" ? "active" : ""}`} onClick={() => setActiveTab("patients")}>👤 Patients</div>
          <div className={`menu-item ${activeTab === "visits" ? "active" : ""}`} onClick={() => setActiveTab("visits")}>📅 Visits</div>
          <div className={`menu-item ${activeTab === "files" ? "active" : ""}`} onClick={() => setActiveTab("files")}>📁 Files</div>
          <div className={`menu-item ${activeTab === "store" ? "active" : ""}`} onClick={() => setActiveTab("store")}>🏪 Store</div>
          <div className={`menu-item ${activeTab === "subscriptionBilling" ? "active" : ""}`} onClick={() => setActiveTab("subscriptionBilling")}>💳 Billing</div>
          <div className={`menu-item ${activeTab === "emergencies" ? "active" : ""}`} onClick={() => setActiveTab("emergencies")}>🚨 Emergencies</div>
          <div className={`menu-item ${activeTab === "settings" ? "active" : ""}`} onClick={() => setActiveTab("settings")}>⚙️ Settings</div>

        </nav>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>

      </aside>

      {/* MAIN */}
      <div className="main-area">

        <header className="topbar">
          <div>
            <h2>{session.fullName || "Hospital Dashboard"}</h2>
            <small>ID: {session.userId}</small>
          </div>

          <div className="profile-box">
            {session?.hospitalData?.logo ? (
              <img src={session.hospitalData.logo} alt="hospital" />
            ) : (
              <div style={{
                width: "42px", height: "42px", borderRadius: "50%",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                color: "white", display: "flex", alignItems: "center",
                justifyContent: "center", fontWeight: 700, fontSize: "18px"
              }}>
                {session?.hospitalData?.hospitalName?.charAt(0)?.toUpperCase() || "H"}
              </div>
            )}
          </div>
        </header>

        <div className="dashboard-content">
          {renderContent()}
        </div>

      </div>

    </div>
  );
}

export default HospitalDashboard;