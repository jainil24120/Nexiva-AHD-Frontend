import { useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import Logo from "../components/Logo";
import "../styles/login.css";
import api from "../services/api";
import { mapHospitalToSession, mapDoctorToSession } from "../services/mappers";

function Login() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get("role") || "doctor");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Clear admin session — this is the doctor/hospital login page
  if (localStorage.getItem("nexivaAdminSession")) {
    localStorage.removeItem("nexivaAdminSession");
    localStorage.removeItem("token");
  }

  const passwordRef = useRef(null);

  const navigate = useNavigate();

  const handleIdentifierEnter = (e) => {
    if (e.key === "Enter") passwordRef.current.focus();
  };

  const handlePasswordEnter = (e) => {
    if (e.key === "Enter") handleLogin();
  };

  const handleLogin = async () => {
    const id = identifier.trim();
    const pass = password.trim();

    if (!id) {
      setError("Enter Email or ID");
      return;
    }

    if (!pass) {
      setError("Please enter password");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/login", { identifier: id, password: pass, role });
      localStorage.setItem("token", res.data.token);

      if (role === "doctor") {
        try {
          const profileRes = await api.get("/doctor/profile");
          const session = mapDoctorToSession(res.data.user, profileRes.data.data);
          localStorage.setItem("doctorSession", JSON.stringify(session));
        } catch {
          const user = res.data.user;
          localStorage.setItem("doctorSession", JSON.stringify({
            role: "doctor",
            email: user.email,
            userId: user.userId,
            status: user.status,
            _id: user._id,
            doctorData: {
              fullName: user.name,
              doctorId: user.userId,
              phone: user.phone,
              email: user.email,
            },
          }));
        }
        navigate("/doctor-dashboard");
      } else if (role === "hospital") {
        try {
          const profileRes = await api.get("/hospital/me");
          const session = mapHospitalToSession(res.data.user, profileRes.data.hospital);
          localStorage.setItem("hospitalSession", JSON.stringify(session));
        } catch {
          const user = res.data.user;
          localStorage.setItem("hospitalSession", JSON.stringify({
            role: "hospital",
            email: user.email,
            userId: user.userId,
            status: user.status,
            _id: user._id,
            hospitalData: {
              hospitalName: user.name,
              hospitalId: user.userId,
              phone: user.phone,
            },
          }));
        }
        navigate("/hospital-dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <Logo size={60} />

        <h2 className="login-title">Login</h2>

        <div className="role-toggle">
          <button
            type="button"
            className={role === "doctor" ? "active" : ""}
            onClick={() => setRole("doctor")}
          >
            Doctor
          </button>

          <button
            type="button"
            className={role === "hospital" ? "active" : ""}
            onClick={() => setRole("hospital")}
          >
            Hospital
          </button>
        </div>

        <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} autoComplete="on">

        <input
          type="text"
          placeholder={
            role === "doctor"
              ? "Enter Email or Doctor ID"
              : "Enter Email or Hospital ID"
          }
          value={identifier}
          onChange={(e) => { setIdentifier(e.target.value); setError(""); }}
          onKeyDown={handleIdentifierEnter}
          autoComplete="username"
        />

        <div className="password-wrapper">
          <input
            ref={passwordRef}
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => { setPassword(e.target.value); setError(""); }}
            onKeyDown={handlePasswordEnter}
            autoComplete="current-password"
          />

          <span
            className="eye-icon"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              /* OPEN EYE */
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path
                  d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12z"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
                <circle cx="12" cy="12" r="3" fill="white" />
              </svg>
            ) : (
              /* CLOSED EYE */
              <svg viewBox="0 0 24 24" className="eye-svg">
                <path
                  d="M3 3l18 18"
                  stroke="white"
                  strokeWidth="2"
                />
                <path
                  d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
                <path
                  d="M9.88 5.08A10.94 10.94 0 0112 5c7 0 10 7 10 7a13.16 13.16 0 01-3.23 4.36"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
                <path
                  d="M6.1 6.1A13.16 13.16 0 002 12s3 7 10 7a10.94 10.94 0 005.32-1.38"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                />
              </svg>
            )}
          </span>
        </div>

        {error && (
          <p style={{ color: "#ff4d4f", fontSize: "13px", margin: "0 0 10px", textAlign: "center" }}>{error}</p>
        )}

        <button
          type="submit"
          className="login-btn"
          disabled={loading}
          style={loading ? { opacity: 0.7, cursor: "not-allowed" } : {}}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        </form>

        <p
          className="link"
          onClick={() => navigate("/forgot-password")}
        >
          Forgot Password?
        </p>

        <p className="create-link">
          New user?{" "}
          <span onClick={() => navigate("/signup")}>
            Create Account
          </span>
        </p>

      </div>
    </div>
  );
}

export default Login;