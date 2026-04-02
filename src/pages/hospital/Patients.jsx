import { useState, useEffect, useRef } from "react";
import { fetchActivePlan, isSubExpired } from "../../utils/planUtils";
import api from "../../services/api";

import "../../styles/modal.css";
import "../../styles/patients.css";

export default function Patients() {

  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [selectedVisit, setSelectedVisit] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [aadhaarStatus, setAadhaarStatus] = useState("");
  const [mode, setMode] = useState("");
  // "found" | "new" | ""

  const [foundUser, setFoundUser] = useState(null);
  const idRef = useRef();
  const firstRef = useRef();
  const lastRef = useRef();
  const dobRef = useRef();
  const [step, setStep] = useState(1);

  const [currentPage, setCurrentPage] = useState(1);
  const [patientsPerPage, setPatientsPerPage] = useState(25);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    aadhaar: "",
    dob: "",
    email: "",
    phone: ""
  });

  useEffect(() => {

    const loadPatients = async () => {
      try {
        const res = await api.get("/hospital/patients");
        const mapped = (res.data.data || []).map(p => ({
          id: p._id || p.id || Date.now(),
          fileId: p.fileId || p.file_id || "-",
          patientId: p.patient_id || p.userId?.userId || p.patientId || "-",
          firstName: p.userId?.name?.split(" ")[0] || p.firstName || "",
          lastName: p.userId?.name?.split(" ").slice(1).join(" ") || p.lastName || "",
          aadhaar: p.adharcard_no || p.aadhaar || "-",
          dob: p.dateOfBirth || p.dob || "-",
          phone: p.phone || p.userId?.phone || "-",
          visits: p.visits || [],
          createdAt: p.createdAt?.split("T")[0] || "-"
        }));
        setPatients(mapped);
      } catch (err) {
        console.warn("API /hospital/patients failed:", err);
        setPatients([]);
      }
    };

    loadPatients();

  }, []);



  /* ================= SAVE ================= */



  /* ================= AADHAAR CHECK ================= */

  const checkPatient = async (aadhaar) => {

    setError("");
    setMode("");
    setFoundUser(null);

    if (aadhaar.length !== 12) {
      return;
    }

    /* CHECK IN THIS HOSPITAL */
    const exists = patients.find(p => p.aadhaar === aadhaar);

    if (exists) {
      setMode("exists");
      setError(`Patient already exists (File ID: ${exists.fileId})`);
      return;
    }

    /* CHECK VIA API */
    try {
      const res = await api.post("/hospital/patients/check-aadhaar", { aadhaar });
      const user = res.data?.data;

      if (user) {
        setMode("found");
        setFoundUser(user);
        setForm({
          firstName: user.firstName || "",
          lastName: user.lastName || "",
          dob: user.dob || "",
          email: user.email || "",
          phone: user.phone || "",
          aadhaar: user.aadhaar || aadhaar
        });
      } else {
        setMode("new");
        setForm(prev => ({ ...prev, aadhaar }));
      }
    } catch {
      setMode("new");
      setForm(prev => ({ ...prev, aadhaar }));
    }

  };



  /* ================= CREATE ================= */

  const handleCreate = async () => {
    // ✅ REQUIRED FIELD VALIDATION
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.dob.trim() ||
      !form.phone.trim()
    ) {
      setError("Please fill all required fields");
      return;
    }

    const sub = await fetchActivePlan();
    if (!sub || !sub.isActive || isSubExpired(sub)) {
      setError("No active subscription. Please purchase a plan.");
      return;
    }

    if (!/^\d{12}$/.test(form.aadhaar)) {
      setError("Invalid Aadhaar");
      return;
    }

    const exists = patients.find(p => p.aadhaar === form.aadhaar);

    if (exists) {
      setError("Patient already exists");
      return;
    }

    if (!form.email.trim()) {
      setError("Email is required so the patient can set their password");
      return;
    }

    try {
      const res = await api.post("/hospital/patients/create", {
        firstName: form.firstName,
        lastName: form.lastName,
        aadharNumber: form.aadhaar,
        dob: form.dob,
        email: form.email,
        phone: form.phone
      });

      const d = res.data?.data;
      const autoPatientId = res.data?.data?.patientId || d?.patient?.patient_id || "";
      const newPatient = {
        id: d?.patient?._id || Date.now(),
        fileId: d?.file?._id || "-",
        patientId: autoPatientId,
        firstName: form.firstName,
        lastName: form.lastName,
        aadhaar: form.aadhaar,
        dob: form.dob,
        email: form.email,
        phone: form.phone,
        visits: [],
        createdAt: new Date().toISOString().split("T")[0]
      };

      setPatients(prev => [...prev, newPatient]);

      if (res.data?.message) alert(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create patient");
      return;
    }

    setShowModal(false);

    resetForm();

  };



  /* ================= RESET FORM ================= */

  const resetForm = () => {

    setForm({
      firstName: "",
      lastName: "",
      aadhaar: "",
      dob: "",
      email: "",
      phone: ""
    });

    setAadhaarStatus("");
    setError("");
  };



  /* ================= SEARCH ================= */

  const filteredPatients = patients.filter(p =>
    p.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.patientId?.toLowerCase().includes(searchTerm.toLowerCase())
  );



  /* ================= PAGINATION ================= */

  const indexOfLast = currentPage * patientsPerPage;
  const indexOfFirst = indexOfLast - patientsPerPage;

  const currentPatients = filteredPatients.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredPatients.length / patientsPerPage);



  return (

    <div className="patients-wrapper">

      <h2>👤 Patients</h2>

      <div className="patients-action-bar">

        <input
          className="patients-search"
          placeholder=" 🔍 Search by name or Patient ID"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />

        <button
          className="patients-primary-btn"
          onClick={() => {
            setShowModal(true);
            resetForm();
            setStep(1); // 🔥 IMPORTANT
          }}
        >
          + Add Patient
        </button>

      </div>



      <div className="patients-table-wrapper">

        <table className="patients-table">

          <thead>
            <tr>
              <th>Sr No</th>
              <th>Patient ID</th>
              <th>Name</th>
              <th>File ID</th>
              <th>Joined Date</th>
            </tr>
          </thead>

          <tbody>

            {currentPatients.map((p, index) => (

              <tr key={p.id}>

                <td>{indexOfFirst + index + 1}</td>

                <td>{p.patientId}</td>

                <td>{p.firstName} {p.lastName}</td>

                <td>
                  <span
                    className="file-link"
                    onClick={() => setSelectedPatient(p)}
                  >
                    {p.fileId}
                  </span>
                </td>

                <td>{p.createdAt}</td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>



      <div className="pagination">

        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={patientsPerPage} onChange={(e) => { setPatientsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(p => p - 1)}
        >
          Prev
        </button>

        <span>
          Page {currentPage} of {totalPages || 1}
        </span>

        <button
          disabled={currentPage >= totalPages}
          onClick={() => setCurrentPage(p => p + 1)}
        >
          Next
        </button>

      </div>



      {/* ================= DRAWER ================= */}

      {selectedPatient && (

        <div className="patients-drawer">

          <div className="patients-drawer-content">

            <button
              className="drawer-close-btn"
              onClick={() => setSelectedPatient(null)}
            >
              X
            </button>

            <h3>👤 Patient File</h3>

            <p><b>File ID:</b> {selectedPatient.fileId}</p>
            <p><b>Patient ID:</b> {selectedPatient.patientId}</p>
            <p><b>Name:</b> {selectedPatient.firstName} {selectedPatient.lastName}</p>
            <p><b>Aadhaar:</b> {selectedPatient.aadhaar}</p>
            <p><b>DOB:</b> {selectedPatient.dob}</p>
            <p><b>Email:</b> {selectedPatient.email || "Not Provided"}</p>
            <p><b>Phone:</b> {selectedPatient.phone || "Not Provided"}</p>

            <h3>Visit History</h3>

            {selectedPatient.visits?.length === 0 && (
              <p>No visits recorded.</p>
            )}

            {selectedPatient.visits?.map((v, i) => (

              <div key={v.id} className="visit-item">

                <b>{i + 1}</b>

                <button onClick={() => setSelectedVisit(v)}>
                  View Details
                </button>

                <span>
                  {v.date} • {v.time}
                </span>

              </div>

            ))}

          </div>

        </div>

      )}



      {/* ================= VISIT ================= */}

      {selectedVisit && (

        <div className="visit-overlay">

          <button
            className="visit-close"
            onClick={() => setSelectedVisit(null)}
          >
            Close
          </button>

          <div className="visit-container">

            <div className="visit-header">

              <div>
                <h1>Visit Details</h1>
                <p>Medical consultation record</p>
              </div>

              <div className="visit-meta">

                <div>
                  <label>Date</label>
                  <span>{selectedVisit.date}</span>
                </div>

                <div>
                  <label>Time</label>
                  <span>{selectedVisit.time}</span>
                </div>

                <div>
                  <label>Status</label>
                  <span className={`visit-status ${selectedVisit.status.toLowerCase().replace(" ", "-")}`}>
                    {selectedVisit.status}
                  </span>
                </div>

              </div>

            </div>


            {/* BASIC INFO */}

            <div className="visit-card">

              <h3>Consultation Info</h3>

              <div className="visit-grid">

                <div>
                  <label>Doctor</label>
                  <p>{selectedVisit.doctorId}</p>
                </div>

                <div>
                  <label>Reason</label>
                  <p>{selectedVisit.reason}</p>
                </div>

              </div>

            </div>


            {/* PRESCRIPTION */}

            <div className="visit-card">

              <h3>Prescription</h3>

              <div className="visit-textbox">

                {selectedVisit.prescription || "No prescription added yet"}

              </div>

            </div>


            {/* NOTES */}

            <div className="visit-card">

              <h3>Doctor Notes</h3>

              <div className="visit-textbox">

                {selectedVisit.notes || "No notes available"}

              </div>

            </div>

          </div>

        </div>

      )}



      {/* ================= MODAL ================= */}

      {showModal && (

        <div className="modal-overlay">

          <div className="modal-box">

            <h2>➕ Create Patient File</h2>



            {/* STEP 1 */}

            {step === 1 && (
              <>
                <input
                  placeholder="Enter Aadhaar"
                  value={form.aadhaar}
                  maxLength={12}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "");

                    setForm({
                      firstName: "",
                      lastName: "",
                      aadhaar: value,
                      dob: "",
                      email: "",
                      phone: ""
                    });
                  }}
                />

                <button
                  className="success-btn"
                  onClick={() => {
                    checkPatient(form.aadhaar);
                    setStep(2);
                  }}
                >
                  Check
                </button>
              </>
            )}

            {/* STEP 2 */}

            {step === 2 && (
              <>

                {mode === "found" && (
                  <p style={{ color: "#00e676" }}>
                    ✔ Patient found in Nexiva
                  </p>
                )}

                {mode === "new" && (
                  <p style={{ color: "#1ec8e8", fontWeight: "500" }}>
                    New patient — please enter details
                  </p>
                )}

                {mode === "exists" ? (
                  <p style={{ color: "#ff9800", fontWeight: "500" }}>
                    ⚠ Patient already exists in this hospital
                  </p>
                ) : error && (
                  <p style={{ color: "red" }}>{error}</p>
                )}

                {mode === "new" && (
                  <>
                    <input
                      ref={idRef}
                      placeholder="Email (required)"
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          firstRef.current.focus();
                        }
                      }}
                    />

                    <input
                      ref={firstRef}
                      placeholder="First Name"
                      value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          lastRef.current.focus();
                        }
                      }}
                    />

                    <input
                      ref={lastRef}
                      placeholder="Last Name"
                      value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          dobRef.current.focus();
                        }
                      }}
                    />

                    <input
                      ref={dobRef}
                      type="date"
                      value={form.dob}
                      onChange={(e) => setForm({ ...form, dob: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          document.getElementById("emailInput").focus();
                        }
                      }}
                    />

                    {/* ✅ NEW FIELD */}
                    <input
                      id="emailInput"
                      placeholder="Email (optional)"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          document.getElementById("phoneInput").focus();
                        }
                      }}
                    />

                    {/* ✅ NEW FIELD */}
                    <input
                      id="phoneInput"
                      placeholder="Phone Number"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    />
                  </>
                )}

                <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>

                  <button
                    className="success-btn"
                    disabled={mode !== "found" || mode === "exists"}
                    onClick={handleCreate}
                  >
                    Add Patient
                  </button>

                  <button
                    className="success-btn"
                    disabled={mode !== "new" || mode === "exists"}
                    onClick={handleCreate}
                  >
                    Create Patient
                  </button>

                </div>

              </>
            )}

            <button
              className="danger-btn"
              onClick={() => {
                setShowModal(false);
                resetForm();
                setStep(1);
              }}
            >
              Cancel
            </button>

          </div>

        </div>

      )}

    </div>

  );

}