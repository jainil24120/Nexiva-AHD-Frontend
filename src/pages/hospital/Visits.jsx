import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import "../../styles/visits.css";

export default function Visits() {

  const [visits, setVisits] = useState([]);
  const [searchDate, setSearchDate] = useState("");
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const aadhaarRef = useRef();
  const doctorRef = useRef();
  const reasonRef = useRef();

  const [reasonSuggestions, setReasonSuggestions] = useState([]);
  const [activeIdx, setActiveIdx] = useState(-1);

  const COMMON_DISEASES = [
    "Fever", "Cold & Cough", "Flu / Influenza", "Viral Infection",
    "Headache / Migraine", "Body Pain", "Back Pain", "Joint Pain",
    "Stomach Ache", "Acidity / Gastritis", "Diarrhea", "Constipation",
    "Food Poisoning", "Nausea / Vomiting", "Indigestion",
    "Diabetes Checkup", "Hypertension / High BP", "Low Blood Pressure",
    "Asthma", "Breathing Difficulty", "Chest Pain", "Heart Palpitation",
    "Skin Rash", "Allergy", "Eczema", "Fungal Infection",
    "Urinary Tract Infection", "Kidney Stone", "Eye Infection", "Conjunctivitis",
    "Ear Pain / Ear Infection", "Sore Throat", "Tonsillitis", "Sinusitis",
    "Dental Pain", "Toothache", "Gum Problem",
    "Anemia", "Thyroid", "Vitamin Deficiency", "Weight Loss", "Weight Gain",
    "Anxiety", "Depression", "Insomnia / Sleep Disorder",
    "Pregnancy Checkup", "Menstrual Problems", "PCOD / PCOS",
    "Fracture", "Sprain", "Wound / Injury", "Burns",
    "Malaria", "Dengue", "Typhoid", "Tuberculosis",
    "COVID-19 Symptoms", "Vaccination", "General Checkup", "Follow Up",
  ];

  const [form, setForm] = useState({
    searchQuery: "",
    patientId: "",
    patientName: "",
    doctorId: "",
    reason: ""
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [visitsPerPage, setVisitsPerPage] = useState(25);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setSearchDate(today);
  }, []);

  useEffect(() => {
    const loadVisits = async () => {
      try {
        const res = await api.get("/visits/");
        const mapped = (res.data.data || []).map(v => ({
          id: v._id || v.id || Date.now(),
          patientId: v.file_id?.patient_id?.userId?.userId || v.file_id?.patient_id?.patient_id || v.patientId || "-",
          patientName: v.file_id?.patient_id?.userId?.name || v.patientName || "-",
          fileId: v.file_id?._id || v.fileId || "-",
          doctorId: v.doctor_id?.userId?.userId || v.doctor_id?.name || v.doctorId || "-",
          doctorName: v.doctor_id?.name || "-",
          reason: v.symptoms || v.reason || "-",
          date: v.createdAt?.split("T")[0] || v.date || "-",
          time: v.createdAt ? new Date(v.createdAt).toLocaleTimeString() : v.time || "-",
          status: v.status === "completed" ? "Completed" : v.status === "pending" ? "Pending" : (v.status || "Pending"),
          prescription: v.prescription || "",
          notes: v.notes || ""
        }));
        setVisits(mapped);
      } catch (err) {
        console.warn("API /visits/ failed:", err);
        setVisits([]);
      }
    };

    const loadPatients = async () => {
      try {
        const res = await api.get("/hospital/patients");
        const mapped = (res.data.data || []).map(p => ({
          id: p._id || p.id || Date.now(),
          fileId: p.fileId || p.file_id || "-",
          patientId: p.userId?.userId || p.patientId || "-",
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

    const loadDoctors = async () => {
      try {
        const res = await api.get("/hospital/doctors");
        const mapped = (res.data.data || []).map(d => ({
          id: d._id || d.mappingId,
          doctorId: d.userId?.userId || d.doctorId || "-",
          name: d.userId?.name || d.name || "-",
          specialization: d.specialization || "-",
        }));
        setDoctors(mapped);
      } catch (err) {
        console.warn("API /hospital/doctors failed:", err);
        setDoctors([]);
      }
    };

    loadVisits();
    loadPatients();
    loadDoctors();
  }, []);

  /* ================= SAVE ================= */

  /* ================= AADHAAR CHECK ================= */

  const checkPatient = (query, fromEnter = false) => {

    if (!query || query.length < 3) return;

    const q = query.trim().toLowerCase();

    const patient = patients.find(p =>
      p.aadhaar === q ||
      (p.phone && p.phone === q) ||
      (p.patientId && p.patientId.toLowerCase() === q)
    );

    if (patient) {
      setForm(prev => ({
        ...prev,
        patientId: patient.patientId,
        patientName: patient.firstName + " " + patient.lastName
      }));
      return;
    }

    // Only show "not found" alert on Enter key — never while typing
    if (fromEnter) {
      alert("Patient not found. Please add patient first.");
      setForm({
        searchQuery: "",
        patientId: "",
        patientName: "",
        doctorId: "",
        reason: ""
      });
      aadhaarRef.current.focus();
    }

  };

  /* ================= ADD VISIT ================= */

  const handleAddVisit = async () => {

    // If search field has text but patient wasn't matched yet, try to match now
    if (!form.patientId && form.searchQuery.trim()) {
      const q = form.searchQuery.trim().toLowerCase();
      const patient = patients.find(p =>
        p.aadhaar === q ||
        (p.phone && p.phone === q) ||
        (p.patientId && p.patientId.toLowerCase() === q)
      );
      if (!patient) {
        alert("Patient not found. Please search with a valid Aadhaar, Mobile or Patient ID.");
        aadhaarRef.current.focus();
        return;
      }
      form.patientId = patient.patientId;
      form.patientName = patient.firstName + " " + patient.lastName;
    }

    if (!form.patientId) {
      alert("Please search and select a patient first.");
      aadhaarRef.current.focus();
      return;
    }
    if (!form.doctorId) {
      alert("Please select a doctor.");
      doctorRef.current.focus();
      return;
    }
    if (!form.reason.trim()) {
      alert("Please enter a reason / disease.");
      reasonRef.current.focus();
      return;
    }

    const patient = patients.find(p => p.patientId === form.patientId);
    const doctor = doctors.find(d => d.doctorId === form.doctorId);

    if (!patient?.fileId || patient.fileId === "-") {
      alert("Patient file not found. Please add the patient from the Patients page first.");
      return;
    }

    try {
      const res = await api.post("/visits/", {
        file_id: patient.fileId,
        doctor_id: form.doctorId,
        visit_type: "OPD",
        symptoms: form.reason,
        diagnosis: "",
        notes: "",
      });

      const v = res.data?.data;
      const newVisit = {
        id: v?._id || Date.now(),
        patientId: form.patientId,
        patientName: form.patientName,
        fileId: patient?.fileId || "",
        doctorId: form.doctorId,
        doctorName: doctor?.name || form.doctorId,
        reason: form.reason,
        date: searchDate,
        time: new Date().toLocaleTimeString(),
        status: "Pending",
        prescription: "",
        notes: ""
      };

      setVisits(prev => [...prev, newVisit]);

      setForm({
        searchQuery: "",
        patientId: "",
        patientName: "",
        doctorId: "",
        reason: ""
      });

      aadhaarRef.current.focus();

    } catch (err) {
      alert(err.response?.data?.message || "Failed to create visit");
    }

  };

  const updateStatus = async (id, newStatus) => {

    const updated = visits.map(v =>
      v.id === id ? { ...v, status: newStatus } : v
    );

    setVisits(updated);

    // Map frontend status to backend enum
    const backendStatus = newStatus === "Completed" ? "completed" : "pending";

    try {
      await api.put(`/visits/${id}`, { status: backendStatus });
    } catch (err) {
      console.warn("API visit status update failed:", err);
    }

  };

  const filteredVisits = visits
    .filter(v => v.date === searchDate)
    .sort((a, b) => b.id - a.id);

  const indexOfLast = currentPage * visitsPerPage;
  const indexOfFirst = indexOfLast - visitsPerPage;

  const currentVisits = filteredVisits.slice(indexOfFirst, indexOfLast);

  const totalPages = Math.ceil(filteredVisits.length / visitsPerPage);

  const getStatusClass = (status) => {
    if (status === "Pending") return "status-pending";
    if (status === "In Process") return "status-process";
    if (status === "Completed") return "status-complete";
    return "";
  };

  return (
    <div className="visits-wrapper">

      <h2>📆 Patient Visits</h2>

      <div className="date-filter">

        <label>Select Date</label>

        <input
          type="date"
          value={searchDate}
          onChange={(e) => {
            setSearchDate(e.target.value);
            setCurrentPage(1);
          }}
        />

      </div>

      {form.patientName && (
        <div style={{ fontSize: 13, color: "#22c55e", fontWeight: 600 }}>
          Patient: {form.patientName} ({form.patientId})
        </div>
      )}

      <div className="visits-form">

        {/* Aadhaar Input */}

        <input
          ref={aadhaarRef}
          placeholder="Aadhaar / Mobile / Patient ID"
          value={form.searchQuery}
          onChange={(e) => {

            const value = e.target.value;

            // Clear matched patient if user changes the search
            setForm({ ...form, searchQuery: value, patientId: "", patientName: "" });

            checkPatient(value);

          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              if (!form.patientId) {
                checkPatient(form.searchQuery, true);
              } else {
                doctorRef.current.focus();
              }
            }
          }}
        />

        <select
          ref={doctorRef}
          value={form.doctorId}
          onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
          onKeyDown={(e) => { if (e.key === "Enter") reasonRef.current.focus(); }}
        >
          <option value="">Select Doctor</option>
          {doctors.map(d => (
            <option key={d.id} value={d.doctorId}>
              {d.name} ({d.doctorId})
            </option>
          ))}
        </select>

        <div className="reason-autocomplete">
          <input
            ref={reasonRef}
            placeholder="Reason / Disease"
            value={form.reason}
            onChange={(e) => {
              const val = e.target.value;
              setForm({ ...form, reason: val });
              setActiveIdx(-1);
              if (val.trim().length > 0) {
                const filtered = COMMON_DISEASES.filter(d =>
                  d.toLowerCase().includes(val.toLowerCase())
                );
                setReasonSuggestions(filtered.slice(0, 8));
              } else {
                setReasonSuggestions([]);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActiveIdx(i => Math.min(i + 1, reasonSuggestions.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActiveIdx(i => Math.max(i - 1, 0));
              } else if (e.key === "Enter") {
                if (activeIdx >= 0 && reasonSuggestions[activeIdx]) {
                  setForm({ ...form, reason: reasonSuggestions[activeIdx] });
                  setReasonSuggestions([]);
                  setActiveIdx(-1);
                } else {
                  setReasonSuggestions([]);
                  handleAddVisit();
                }
              } else if (e.key === "Escape") {
                setReasonSuggestions([]);
              }
            }}
            onBlur={() => setTimeout(() => setReasonSuggestions([]), 150)}
          />
          {reasonSuggestions.length > 0 && (
            <ul className="reason-suggestions">
              {reasonSuggestions.map((s, i) => (
                <li
                  key={s}
                  className={i === activeIdx ? "active" : ""}
                  onMouseDown={() => {
                    setForm({ ...form, reason: s });
                    setReasonSuggestions([]);
                    setActiveIdx(-1);
                  }}
                >
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          className="visits-add-btn"
          onClick={handleAddVisit}
        >
          + Add Visit
        </button>

      </div>

      <div className="visits-table-wrapper">

        <table className="visits-table">

          <thead>
            <tr>
              <th>Sr No</th>
              <th>Patient ID</th>
              <th>Name</th>
              <th>Doctor</th>
              <th>Reason</th>
              <th>Date</th>
              <th>Time</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {currentVisits.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: "center" }}>
                  No visits for this date
                </td>
              </tr>
            ) : (
              currentVisits.map((v, i) => (
                <tr key={v.id}>
                  <td>{indexOfFirst + i + 1}</td>
                  <td>{v.patientId}</td>
                  <td>{v.patientName}</td>
                  <td>{v.doctorName || v.doctorId}</td>
                  <td>{v.reason}</td>
                  <td>{v.date}</td>
                  <td>{v.time}</td>

                  <td>
                    <select
                      className={`status-select ${getStatusClass(v.status)}`}
                      value={v.status}
                      onChange={(e) =>
                        updateStatus(v.id, e.target.value)
                      }
                    >
                      <option>Pending</option>
                      <option>In Process</option>
                      <option>Completed</option>
                    </select>
                  </td>

                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>

      <div className="pagination">

        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={visitsPerPage} onChange={(e) => { setVisitsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button
          onClick={() => setCurrentPage(p => p - 1)}
          disabled={currentPage === 1}
        >
          Prev
        </button>

        <span>
          Page {currentPage} of {totalPages || 1}
        </span>

        <button
          onClick={() => setCurrentPage(p => p + 1)}
          disabled={currentPage >= totalPages}
        >
          Next
        </button>

      </div>

    </div>
  );

}