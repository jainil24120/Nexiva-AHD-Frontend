import React from "react";
import "./Topbar.css";

export default function Topbar({
  selectedHospital,
  setSelectedHospital,
  isActive,
  setIsActive,
}) {
  const hospitals = [
    "All Hospitals",
    "Apollo Hospital",
    "AIIMS",
    "City Care Hospital",
  ];

  return (
    <div className="topbar">
      {/* LEFT */}
      <div className="topbar-left">
        <select
          value={selectedHospital}
          onChange={(e) => setSelectedHospital(e.target.value)}
          className="hospital-dropdown"
        >
          {hospitals.map((h, i) => (
            <option key={i}>{h}</option>
          ))}
        </select>
      </div>

      {/* RIGHT */}
      <div className="topbar-right">
        <button
          className={`active-toggle ${isActive ? "on" : "off"}`}
          onClick={() => setIsActive(!isActive)}
        >
          <span className="dot"></span>
          {isActive ? "Go Active" : "Inactive"}
        </button>
      </div>
    </div>
  );
}
