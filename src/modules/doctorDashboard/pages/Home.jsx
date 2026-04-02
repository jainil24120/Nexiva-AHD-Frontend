import React, { useState, useEffect } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import "./Home.css";
import api from "../../../services/api";

import Sidebar from "../components/Sidebar";
import Hospitals from "../components/Hospitals";
import Patients from "../components/Patients";
import EmergencyCases from "../components/EmergencyCases";
import SettingsPanel from "../components/SettingsPanel";
import Appointments from "../components/Appointments";
import Visits from "../components/Visits";
import PrescriptionPage from "../components/PrescriptionPage";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const isPatientRoute = location.pathname.startsWith("/patient/");

  // Doctor profile state — seed from localStorage so UI is never blank
  const [doctorName, setDoctorName] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem("doctorSession"));
      return s?.doctorData?.fullName || s?.name || "";
    } catch { return ""; }
  });
  const [doctorType, setDoctorType] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem("doctorSession"));
      return s?.doctorData?.doctorType || "";
    } catch { return ""; }
  });
  const [profileImage, setProfileImage] = useState(null);
  const [loading, setLoading] = useState(true);

  // Data from backend
  const [hospitals, setHospitals] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [visits, setVisits] = useState([]);

  // UI state
  const [activeTab, setActiveTab] = useState("appointments");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [activeHospitalId, setActiveHospitalId] = useState(null);

  // Selected hospital
  const [selectedHospital, setSelectedHospital] = useState({ _id: "", name: "All Hospitals" });

  // Prescription overlay
  const [showPresCreator, setShowPresCreator] = useState(false);
  const [presVisit, setPresVisit] = useState(null);
  const [presViewOnly, setPresViewOnly] = useState(false);

  // Fetch all data from backend
  useEffect(() => {
    const session = localStorage.getItem("doctorSession");
    if (!session) { navigate("/login"); return; }
    const parsed = JSON.parse(session);
    if (parsed.role?.toLowerCase() !== "doctor") { navigate("/login"); return; }

    if (parsed.doctorData?.fullName) setDoctorName(parsed.doctorData.fullName);
    if (parsed.doctorData?.doctorType) setDoctorType(parsed.doctorData.doctorType);

    (async () => {
      try {
        const [profileRes, hospitalsRes, appointmentsRes, visitsRes] = await Promise.allSettled([
          api.get("/doctor/profile"),
          api.get("/doctorhospital/my-hospitals"),
          api.get("/appointment/doctor"),
          api.get("/visits/")
        ]);

        // Profile
        if (profileRes.status === "fulfilled" && profileRes.value.data.data) {
          const p = profileRes.value.data.data;
          if (p.name) setDoctorName(p.name);
          if (p.specialization) setDoctorType(p.specialization);
          if (p.profileImage) setProfileImage(p.profileImage);
        }

        // Hospitals
        if (hospitalsRes.status === "fulfilled" && hospitalsRes.value.data.data) {
          const mapped = hospitalsRes.value.data.data
            .filter(m => m.status === "active")
            .map(m => {
              const h = m.hospital_id || m;
              return {
                _id: h._id || m._id,
                name: h.name || "Unknown",
                location: h.location?.city || h.location?.state || "",
                status: m.status || "active",
                joinedAt: m.joined_at || m.createdAt,
              };
            });
          setHospitals(mapped);
          if (mapped.length > 0) setSelectedHospital(mapped[0]);
        }

        // Appointments
        if (appointmentsRes.status === "fulfilled" && appointmentsRes.value.data.data) {
          const mapped = appointmentsRes.value.data.data.map(a => ({
            _id: a._id,
            patientId: a.patient?._id || a.patient,
            patientName: a.patient?.userId?.name || a.patient?.name || "Unknown",
            hospital: a.hospital?.name || "Unknown",
            hospitalId: a.hospital?._id || a.hospital,
            reason: a.reason || "",
            date: a.appointmentDate ? a.appointmentDate.split("T")[0] : "",
            time: a.appointmentTime || "",
            status: a.status || "Pending",
          }));
          setAppointments(mapped);
        }

        // Visits
        if (visitsRes.status === "fulfilled" && visitsRes.value.data.data) {
          const mapped = visitsRes.value.data.data.map(v => {
            const pat = v.file_id?.patient_id;
            return {
              _id: v._id,
              patient: pat?.userId?.name || pat?.name || "Unknown",
              patientId: pat?._id || "",
              patientGender: pat?.gender || "",
              patientDob: pat?.dateOfBirth || "",
              patientBloodGroup: pat?.bloodGroup || "",
              hospital: v.file_id?.hospital_id?.name || "Unknown",
              hospitalId: v.file_id?.hospital_id?._id || "",
              date: v.createdAt ? v.createdAt.split("T")[0] : "",
              visitType: v.visit_type || "OPD",
              symptoms: v.symptoms || "",
              diagnosis: v.diagnosis || "",
              notes: v.notes || "",
              status: v.status || "pending",
            };
          });
          setVisits(mapped);
        }
      } catch (err) {
        console.warn("Doctor data fetch failed:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Refresh helpers for child components
  const refreshAppointments = async () => {
    try {
      const res = await api.get("/appointment/doctor");
      const mapped = (res.data.data || []).map(a => ({
        _id: a._id,
        patientId: a.patient?._id || a.patient,
        patientName: a.patient?.userId?.name || a.patient?.name || "Unknown",
        hospital: a.hospital?.name || "Unknown",
        hospitalId: a.hospital?._id || a.hospital,
        reason: a.reason || "",
        date: a.appointmentDate ? a.appointmentDate.split("T")[0] : "",
        time: a.appointmentTime || "",
        status: a.status || "Pending",
      }));
      setAppointments(mapped);
    } catch (err) { console.warn("Refresh appointments failed:", err); }
  };

  const refreshVisits = async () => {
    try {
      const res = await api.get("/visits/");
      const mapped = (res.data.data || []).map(v => {
        const pat = v.file_id?.patient_id;
        return {
          _id: v._id,
          patient: pat?.userId?.name || pat?.name || "Unknown",
          patientId: pat?._id || "",
          patientGender: pat?.gender || "",
          patientDob: pat?.dateOfBirth || "",
          patientBloodGroup: pat?.bloodGroup || "",
          hospital: v.file_id?.hospital_id?.name || "Unknown",
          hospitalId: v.file_id?.hospital_id?._id || "",
          date: v.createdAt ? v.createdAt.split("T")[0] : "",
          visitType: v.visit_type || "OPD",
          symptoms: v.symptoms || "",
          diagnosis: v.diagnosis || "",
          notes: v.notes || "",
          status: v.status || "pending",
        };
      });
      setVisits(mapped);
    } catch (err) { console.warn("Refresh visits failed:", err); }
  };

  const refreshHospitals = async () => {
    try {
      const res = await api.get("/doctorhospital/my-hospitals");
      const mapped = (res.data.data || [])
        .filter(m => m.status === "active")
        .map(m => {
          const h = m.hospital_id || m;
          return {
            _id: h._id || m._id,
            name: h.name || "Unknown",
            location: h.location?.city || h.location?.state || "",
            status: m.status || "active",
            joinedAt: m.joined_at || m.createdAt,
          };
        });
      setHospitals(mapped);
    } catch (err) { console.warn("Refresh hospitals failed:", err); }
  };

  // Finish visit handler
  const handleFinishVisitFinal = async (prescriptionMeta) => {
    if (!presVisit) return;

    const payload = {
      visit_id: presVisit._id,
      diagnosis_summary: prescriptionMeta.notes || presVisit.symptoms || "",
      doctor_notes: prescriptionMeta.notes || "",
      medicines: prescriptionMeta.medicines || [],
      pharmacy: prescriptionMeta.pharmacy || {},
    };

    // Save or update prescription
    try {
      if (prescriptionMeta.savedPresId) {
        await api.put(`/prescriptions/${prescriptionMeta.savedPresId}`, payload);
      } else {
        await api.post("/prescriptions", payload);
      }
    } catch (err) {
      console.warn("Save prescription failed:", err);
    }

    // Update visit status on backend
    try {
      await api.put(`/visits/${presVisit._id}`, { status: "completed" });
    } catch (err) {
      console.warn("Update visit status failed:", err);
    }

    await refreshVisits();

    setShowPresCreator(false);
    setPresVisit(null);
    setPresViewOnly(false);
  };

  // Tab rendering
  const renderContent = () => {
    if (loading) return <div className="admin-loader" style={{ padding: "60px", textAlign: "center", color: "#6366f1" }}>Loading doctor dashboard...</div>;

    switch (activeTab) {
      case "appointments":
        return (
          <Appointments
            selectedHospital={selectedHospital}
            selectedDate={selectedDate}
            appointments={appointments.filter(a => !selectedHospital._id || a.hospitalId === selectedHospital._id)}
            setAppointments={setAppointments}
            refreshAppointments={refreshAppointments}
            patients={patients}
            visits={visits}
            setVisits={setVisits}
            refreshVisits={refreshVisits}
          />
        );

      case "visits":
        return (
          <Visits
            selectedHospital={selectedHospital}
            selectedDate={selectedDate}
            visits={visits.filter(v => !selectedHospital._id || v.hospitalId === selectedHospital._id)}
            setVisits={setVisits}
            refreshVisits={refreshVisits}
            patients={patients}
            openPresCreator={(v, viewOnly = false) => {
              setPresVisit(v);
              setPresViewOnly(viewOnly);
              setShowPresCreator(true);
            }}
          />
        );

      case "hospital":
        return (
          <Hospitals
            selectedHospital={selectedHospital}
            hospitals={hospitals}
            refreshHospitals={refreshHospitals}
          />
        );

      case "patients":
        return (
          <Patients
            selectedHospital={selectedHospital}
            patients={patients}
            setPatients={setPatients}
            openPresCreator={(v, viewOnly = true) => {
              setPresVisit(v);
              setPresViewOnly(viewOnly);
              setShowPresCreator(true);
            }}
          />
        );

      case "emergency":
        return (
          <EmergencyCases
            selectedHospital={selectedHospital}
            isActive={activeHospitalId === selectedHospital._id}
          />
        );

      case "settings":
        return (
          <SettingsPanel
            doctorName={doctorName}
            setDoctorName={setDoctorName}
            doctorType={doctorType}
            setDoctorType={setDoctorType}
            profileImage={profileImage}
            setProfileImage={setProfileImage}
            workingHospitals={hospitals.map(h => h.name)}
            setWorkingHospitals={() => {}}
          />
        );

      default:
        return <Appointments />;
    }
  };

  return (
    <div className="fd-root dashboard-container">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        doctorName={doctorName}
        doctorType={doctorType}
        profileImage={profileImage}
      />

      <div className="dashboard-content">
        {!isPatientRoute && (
          <div className="premium-topbar">
            <div className="premium-left">
              <div className="hospital-select-wrap">
                <span className="hospital-select-label">Hospital</span>
                <select
                  className="premium-dropdown"
                  value={selectedHospital._id || ""}
                  onChange={(e) => {
                    const h = hospitals.find(h => h._id === e.target.value);
                    if (h) setSelectedHospital(h);
                  }}
                >
                  {hospitals.length === 0 && <option value="">No hospitals assigned</option>}
                  {hospitals.map((h) => (
                    <option key={h._id} value={h._id}>{h.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="premium-actions">
              <input
                type="date"
                className="premium-date"
                value={`${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, "0")}-${String(selectedDate.getDate()).padStart(2, "0")}`}
                onChange={(e) => {
                  const [y, m, d] = e.target.value.split("-").map(Number);
                  setSelectedDate(new Date(y, m - 1, d));
                }}
              />
              <button
                className={`premium-active-btn ${activeHospitalId === selectedHospital._id ? "active" : ""}`}
                onClick={async () => {
                  const isCurrentlyActive = activeHospitalId === selectedHospital._id;
                  try {
                    if (isCurrentlyActive) {
                      await api.post("/doctor-activity/go-inactive", { hospitalId: selectedHospital._id });
                      setActiveHospitalId(null);
                    } else {
                      if (activeHospitalId) {
                        await api.post("/doctor-activity/go-inactive", { hospitalId: activeHospitalId });
                      }
                      await api.post("/doctor-activity/go-active", { hospitalId: selectedHospital._id });
                      setActiveHospitalId(selectedHospital._id);
                    }
                  } catch (err) {
                    console.warn("Toggle active failed:", err);
                    setActiveHospitalId(isCurrentlyActive ? null : selectedHospital._id);
                  }
                }}
              >
                <span className="active-dot" />
                {activeHospitalId === selectedHospital._id ? "Active" : "Go Active"}
              </button>
            </div>
          </div>
        )}

        {isPatientRoute ? <Outlet /> : renderContent()}
      </div>

      {showPresCreator && presVisit && (
        <PrescriptionPage
          visit={presVisit}
          doctorInfo={{ name: doctorName, type: doctorType }}
          patient={patients.find(p => p._id === presVisit.patientId) || {
            name: presVisit.patient,
            gender: presVisit.patientGender,
            dateOfBirth: presVisit.patientDob,
            bloodGroup: presVisit.patientBloodGroup,
          }}
          hospital={selectedHospital}
          viewOnly={presViewOnly}
          onCancel={() => { setShowPresCreator(false); setPresVisit(null); setPresViewOnly(false); }}
          onSave={handleFinishVisitFinal}
        />
      )}
    </div>
  );
}
