import { Link, useLocation, useNavigate } from "react-router-dom";
import "../styles/adminSidebar.css";
import logo from "../assets/logo.png"; // 👈 path adjust kar

export default function AdminSidebar() {

  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => location.pathname.startsWith(path);

  const handleLogout = () => {
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    if (confirmLogout) {
      localStorage.removeItem("nexivaAdminSession");
      navigate("/admin/login");
    }
  };

  return (

    <div className="admin-sidebar">

      {/* 🔥 LOGO SECTION */}
      <div className="sidebar-header">
        <img src={logo} alt="logo" />
        <h2>Nexiva Admin</h2>
      </div>

      <nav className="admin-nav">

        <Link className={isActive("/admin/dashboard") ? "active" : ""} to="/admin/dashboard">
          📊 Dashboard
        </Link>

        <Link className={isActive("/admin/hospital-requests") ? "active" : ""} to="/admin/hospital-requests">
          🏥 Hospital Requests
        </Link>

        <Link className={isActive("/admin/hospitals") ? "active" : ""} to="/admin/hospitals">
          🏨 Hospitals
        </Link>

        <Link className={isActive("/admin/doctors") ? "active" : ""} to="/admin/doctors">
          👨‍⚕️ Doctors
        </Link>

        <Link className={isActive("/admin/patients") ? "active" : ""} to="/admin/patients">
          🤒 Patients
        </Link>

        <Link className={isActive("/admin/revenue") ? "active" : ""} to="/admin/revenue">
          💰 Revenue
        </Link>

        <Link className={isActive("/admin/system-health") ? "active" : ""} to="/admin/system-health">
          ⚡ System Health
        </Link>

        <Link className={isActive("/admin/subscriptions") ? "active" : ""} to="/admin/subscriptions">
          💳 Subscriptions
        </Link>

        <Link
          to="#"
          className="disabled-link"
          onClick={(e) => e.preventDefault()}
          title="Coming Soon"
        >
          🗂 Storage
        </Link>

      </nav>

      <button className="admin-logout-btn" onClick={handleLogout}>
        🚪 Logout
      </button>

    </div>

  );
}