import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import "../styles/forgot.css";
import api from "../services/api";

export default function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");

  const confirmRef = useRef(null);

  // 🔥 Live Validation
  const validatePassword = (value) => {
    const strongRegex =
      /^(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*]).{6,}$/;

    if (!strongRegex.test(value)) {
      setError(
        "Min 6 chars, 1 Uppercase, 1 Number & 1 Special Character required"
      );
    } else {
      setError("");
    }
  };

  const handleUpdate = async () => {
    if (!password || !confirm) {
      alert("Please fill all fields");
      return;
    }

    if (error) {
      alert("Password not strong enough ❌");
      return;
    }

    if (password !== confirm) {
      alert("Passwords do not match ❌");
      return;
    }

    try {
      await api.post("/auth/reset-password", {
        email: localStorage.getItem("resetEmail"),
        otp: localStorage.getItem("resetOtp"),
        newPassword: password,
        role: localStorage.getItem("resetRole") || undefined,
      });

      localStorage.removeItem("resetEmail");
      localStorage.removeItem("resetOtp");
      localStorage.removeItem("resetRole");

      alert("Password Updated Successfully ✅");
      navigate("/login");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to reset password");
      return;
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        <div className="logo-wrapper">
          <Logo size={70} />
        </div>

        <h2>Reset Password</h2>

        {/* New Password */}
        <div className="password-wrapper">
          <input
            type={showPass ? "text" : "password"}
            placeholder="New Password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              validatePassword(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                confirmRef.current.focus();
            }}
          />

          <span
            className="eye-icon"
            onClick={() => setShowPass(!showPass)}
          >
            {showPass ? (
              /* OPEN EYE */
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path
                  d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
            ) : (
              /* CLOSED EYE */
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M9.88 5.08A10.94 10.94 0 0112 5c7 0 10 7 10 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M6.1 6.1A13.16 13.16 0 002 12s3 7 10 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </span>


        </div>

        {error && (
          <small className="error-text">
            {error}
          </small>
        )}

        {/* Confirm Password */}
        <div className="password-wrapper">
          <input
            ref={confirmRef}
            type={showConfirm ? "text" : "password"}
            placeholder="Confirm Password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter")
                handleUpdate();
            }}
          />

          <span
            className="eye-icon"
            onClick={() => setShowConfirm(!showConfirm)}
          >
            {showConfirm ? (
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path
                  d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <circle cx="12" cy="12" r="3" fill="currentColor" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path d="M3 3l18 18" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M9.88 5.08A10.94 10.94 0 0112 5c7 0 10 7 10 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <path
                  d="M6.1 6.1A13.16 13.16 0 002 12s3 7 10 7"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
              </svg>
            )}
          </span>

        </div>

        <button
          className="otp-btn"
          onClick={handleUpdate}
        >
          Update Password
        </button>

      </div>
    </div>
  );
}
