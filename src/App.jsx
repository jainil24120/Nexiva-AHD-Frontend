import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ResetPassword from "./pages/ResetPassword";
import HospitalDashboard from "./pages/HospitalDashboard";
import DoctorDashboard from "./modules/doctorDashboard";

/* ADMIN PAGES */
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import AdminHospitalRequests from "./admin/AdminHospitalRequests";
import AdminHospitals from "./admin/AdminHospitals";
import AdminDoctors from "./admin/AdminDoctors";
import AdminPatients from "./admin/AdminPatients";
import AdminRevenue from "./admin/AdminRevenue";
import AdminSystemHealth from "./admin/AdminSystemHealth";
import AdminStorage from "./admin/AdminStorage";
import AdminSubscriptions from "./admin/AdminSubscriptions";

/* ================= SESSION HELPERS ================= */

// ✅ FIXED: role-based independent session
const getSession = (requiredRole) => {
  try {
    if (requiredRole === "doctor") {
      const data = localStorage.getItem("doctorSession");
      return data ? JSON.parse(data) : null;
    }

    if (requiredRole === "hospital") {
      const data = localStorage.getItem("hospitalSession");
      return data ? JSON.parse(data) : null;
    }

    return null;
  } catch (err) {
    console.error("Session error:", err);
    return null;
  }
};

/* ================= PROTECTED ROUTES ================= */

// 🔐 Doctor / Hospital Protection
const UserProtectedRoute = ({ children, role }) => {
  const session = getSession(role);

  if (!session || session.role?.toLowerCase().trim() !== role) {
  return <Navigate to="/login" replace />;
}

  return children;
};

// 🔐 Admin Protection
const AdminProtectedRoute = ({ children }) => {
  const adminSession = localStorage.getItem("nexivaAdminSession");

  if (adminSession !== "true") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
};

// 🔐 Prevent admin re-login
const AdminLoginRoute = () => {
  const adminSession = localStorage.getItem("nexivaAdminSession");

  if (adminSession === "true") {
    return <Navigate to="/admin/dashboard" replace />;
  }

  return <AdminLogin />;
};

function App() {
  return (
    <Router>
      <Routes>

        {/* ================= PUBLIC ================= */}

        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* ================= DOCTOR ================= */}

        <Route
          path="/doctor-dashboard"
          element={
            <UserProtectedRoute role="doctor">
              <DoctorDashboard />
            </UserProtectedRoute>
          }
        />

        {/* ================= HOSPITAL ================= */}

        <Route
          path="/hospital-dashboard"
          element={
            <UserProtectedRoute role="hospital">
              <HospitalDashboard />
            </UserProtectedRoute>
          }
        />

        {/* ================= ADMIN ================= */}

        <Route path="/admin/login" element={<AdminLoginRoute />} />
        <Route path="/admin" element={<Navigate to="/admin/login" replace />} />

        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/hospital-requests"
          element={
            <AdminProtectedRoute>
              <AdminHospitalRequests />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/subscriptions"
          element={
            <AdminProtectedRoute>
              <AdminSubscriptions />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/hospitals"
          element={
            <AdminProtectedRoute>
              <AdminHospitals />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/doctors"
          element={
            <AdminProtectedRoute>
              <AdminDoctors />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/patients"
          element={
            <AdminProtectedRoute>
              <AdminPatients />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/revenue"
          element={
            <AdminProtectedRoute>
              <AdminRevenue />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/system-health"
          element={
            <AdminProtectedRoute>
              <AdminSystemHealth />
            </AdminProtectedRoute>
          }
        />

        <Route
          path="/admin/storage"
          element={
            <AdminProtectedRoute>
              <AdminStorage />
            </AdminProtectedRoute>
          }
        />

        {/* ================= CATCH-ALL ================= */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
    </Router>
  );
}

export default App;