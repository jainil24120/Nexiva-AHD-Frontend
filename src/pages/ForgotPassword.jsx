import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import "../styles/forgot.css";
import api from "../services/api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const identifierRef = useRef(null);
  const [role, setRole] = useState("doctor");

  const handleSendOTP = async () => {
    const identifier = identifierRef.current.value.trim();

    if (!identifier) {
      alert("Please enter Email or User ID");
      return;
    }

    try {
      const res = await api.post("/auth/forgot-password", { email: identifier, role });
      localStorage.setItem("resetEmail", identifier);
      localStorage.setItem("resetRole", role);

      // In dev mode the response may include the OTP
      if (res.data?.otp) {
        alert("Your OTP is: " + res.data.otp + "\n(Dev mode)");
      } else {
        alert("OTP sent to your email.");
      }

      navigate("/verify-otp");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to send OTP");
      return;
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <div className="logo-wrapper">
          <Logo size={70} />
        </div>

        <h2>Forgot Password</h2>

        <div className="role-toggle" style={{ marginBottom: 16 }}>
          <button type="button" className={role === "doctor" ? "active" : ""} onClick={() => setRole("doctor")}>Doctor</button>
          <button type="button" className={role === "hospital" ? "active" : ""} onClick={() => setRole("hospital")}>Hospital</button>
        </div>

        <input
          ref={identifierRef}
          type="text"
          placeholder="Enter Email or User ID"
        />

        <button
          className="otp-btn"
          onClick={handleSendOTP}
        >
          Send OTP
        </button>

      </div>
    </div>
  );
}
