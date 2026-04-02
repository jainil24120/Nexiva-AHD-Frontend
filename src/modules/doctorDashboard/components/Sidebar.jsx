import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Sidebar.css";

export default function Sidebar({
  activeTab,
  setActiveTab,
  doctorName,
  doctorType,
  profileImage,
}) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  // Close sidebar on tab change (mobile)
  useEffect(() => {
    setIsOpen(false);
  }, [activeTab]);

  // Close on escape key
  useEffect(() => {
    const handleEsc = (e) => { if (e.key === "Escape") setIsOpen(false); };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    if (window.location.pathname.includes("/patient/")) {
      navigate("/");
    }
  };

  const handleLogout = () => {
    if (window.confirm("Are you sure you want to logout?")) {
      localStorage.removeItem("token");
      localStorage.removeItem("doctorSession");
      navigate("/login");
    }
  };

  const [showComingSoon, setShowComingSoon] = useState(false);

  const menuItems = [
    { key: "hospital", label: "Hospitals" },
    { key: "appointments", label: "Appointments", comingSoon: true },
    { key: "visits", label: "Visits" },
    { key: "patients", label: "Patients" },
    { key: "emergency", label: "Emergency" },
    { key: "settings", label: "Settings" },
  ];

  return (
    <>
      {/* Mobile toggle button */}
      <button
        className="sidebar-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        {isOpen ? "\u2715" : "\u2630"}
      </button>

      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${isOpen ? "visible" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-profile">
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="sidebar-profile-img" />
            ) : (
              <div className="sidebar-default-avatar">
                {doctorName ? doctorName.charAt(0).toUpperCase() : "D"}
              </div>
            )}
            <h3>{doctorName || "Doctor"}</h3>
            <p>{doctorType || "Specialization"}</p>
          </div>

          <ul className="sidebar-menu">
            {menuItems.map((item) => (
              <li
                key={item.key}
                className={`${activeTab === item.key ? "active" : ""} ${item.comingSoon ? "disabled-tab" : ""}`}
                onClick={() => {
                  if (item.comingSoon) {
                    setShowComingSoon(true);
                    setTimeout(() => setShowComingSoon(false), 2500);
                  } else {
                    handleTabClick(item.key);
                  }
                }}
              >
                {item.label}
                {item.comingSoon && <span className="coming-soon-badge">Soon</span>}
              </li>
            ))}
          </ul>

          {showComingSoon && (
            <div className="coming-soon-toast">
              Appointments feature coming soon!
            </div>
          )}
        </div>

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </>
  );
}
