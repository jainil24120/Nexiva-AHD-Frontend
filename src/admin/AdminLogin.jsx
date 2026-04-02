import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";

import logo from "../assets/logo.png";
import "../styles/login.css";
import api from "../services/api";

export default function AdminLogin() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const emailRef = useRef(null);
    const passwordRef = useRef(null);

    const navigate = useNavigate();

    const handleEmailEnter = (e) => {
        if (e.key === "Enter") {
            passwordRef.current.focus();
        }
    };

    const handlePasswordEnter = (e) => {
        if (e.key === "Enter") {
            handleLogin();
        }
    };

    const handleLogin = async () => {
        if (!email.trim()) { setError("Please enter your email"); return; }
        if (!password.trim()) { setError("Please enter your password"); return; }
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/auth/admin/login", { email, password });
            localStorage.setItem("token", res.data.token);
            localStorage.setItem("nexivaAdminSession", "true");
            navigate("/admin/dashboard", { replace: true });
        } catch (err) {
            setError(err.response?.data?.message || "Invalid admin credentials");
        } finally {
            setLoading(false);
        }
    };

    return (

        <div className="login-page">

            <div className="login-card">

                <div className="login-logo">
                    <img src={logo} alt="Nexiva Logo" />
                </div>

                <h2 className="login-title">Admin Login</h2>

                <form onSubmit={(e) => { e.preventDefault(); handleLogin(); }} autoComplete="on">

                    <input
                        ref={emailRef}
                        placeholder="Admin Email"
                        value={email}
                        onChange={(e) => { setEmail(e.target.value); setError(""); }}
                        onKeyDown={handleEmailEnter}
                        autoComplete="email"
                    />

                    <div className="password-field">

                        <input
                            ref={passwordRef}
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            value={password}
                            onChange={(e) => { setPassword(e.target.value); setError(""); }}
                            onKeyDown={handlePasswordEnter}
                            autoComplete="current-password"
                        />

                        <span
                            className="eye-icon"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
                        </span>

                    </div>

                    {error && (
                        <p style={{ color: "#ff4d4f", fontSize: "13px", margin: "0 0 10px", textAlign: "center" }}>{error}</p>
                    )}

                    <button
                        className="login-btn"
                        type="submit"
                        disabled={loading}
                        style={loading ? { opacity: 0.7, cursor: "not-allowed" } : {}}
                    >
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

            </div>

        </div>

    );

}