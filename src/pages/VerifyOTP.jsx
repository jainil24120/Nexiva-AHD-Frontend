import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import "../styles/forgot.css";
import api from "../services/api";

function VerifyOTP() {
  const navigate = useNavigate();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputs = useRef([]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputs.current[index - 1].focus();
    }
  };

  const handleVerify = async () => {
    const enteredOtp = otp.join("");

    if (!enteredOtp) {
      alert("Please enter OTP");
      return;
    }

    try {
      await api.post("/auth/verify-otp", {
        email: localStorage.getItem("resetEmail"),
        otp: enteredOtp,
        role: localStorage.getItem("resetRole") || undefined,
      });
      localStorage.setItem("resetOtp", enteredOtp);
      navigate("/reset-password");
    } catch (err) {
      alert(err.response?.data?.message || "Invalid OTP");
      return;
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <div className="logo-wrapper">
          <Logo size={70} />
        </div>

        <h2>Verify OTP</h2>

        <div className="otp-row">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputs.current[index] = el)}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, index)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              className="otp-input"
            />
          ))}
        </div>

        <button
          className="otp-btn"
          onClick={handleVerify}
        >
          Verify OTP
        </button>

      </div>
    </div>
  );
}

export default VerifyOTP;
