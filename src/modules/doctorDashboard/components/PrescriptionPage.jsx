import React, { useState, useRef, useEffect } from "react";
import api from "../../../services/api";
import "./PrescriptionPage.css";

export default function PrescriptionPage({
  visit,
  doctorInfo,
  patient,
  hospital,
  onCancel,
  onSave,
  viewOnly = false
}) {
  const defaultMed = [{ name: "", dosage: "", frequency: "", duration: "", quantity: "" }];
  const [medicines, setMedicines] = useState(defaultMed);
  const [pharmacy, setPharmacy] = useState({ name: "", gst: "" });
  const [notes, setNotes] = useState(visit?.notes || "");
  const [loadingPres, setLoadingPres] = useState(true);
  const [savedPresId, setSavedPresId] = useState(null);
  const [reportFile, setReportFile] = useState(null);
  const [reportTitle, setReportTitle] = useState("");
  const [uploadingReport, setUploadingReport] = useState(false);
  const [reportMsg, setReportMsg] = useState("");
  const reportInputRef = useRef(null);

  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  // Fetch saved prescription and reports on mount
  useEffect(() => {
    if (!visit?._id) { setLoadingPres(false); return; }

    // Fetch prescription
    api.get(`/prescriptions?visit_id=${visit._id}`)
      .then((res) => {
        const saved = res.data?.data?.[0];
        if (saved) {
          setSavedPresId(saved._id);
          if (saved.medicines?.length > 0) setMedicines(saved.medicines);
          if (saved.pharmacy?.name || saved.pharmacy?.gst) setPharmacy(saved.pharmacy);
          if (saved.doctor_notes) setNotes(saved.doctor_notes);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingPres(false));

    // Fetch reports for this patient
    const pid = visit?.patientId || patient?._id;
    if (pid) {
      setLoadingReports(true);
      api.get(`/report/reports/${pid}`)
        .then((res) => setReports(res.data?.data || []))
        .catch(() => setReports([]))
        .finally(() => setLoadingReports(false));
    }
  }, [visit?._id]);

  const patientName = patient?.name || visit?.patient || "Unknown";
  const patientAge = patient?.age || patient?.dateOfBirth
    ? (() => {
        const dob = patient?.dateOfBirth || patient?.dob;
        if (!dob) return "";
        const diff = Date.now() - new Date(dob).getTime();
        return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
      })()
    : "";
  const patientGender = patient?.gender || "";
  const patientBlood = patient?.bloodGroup || "";
  const todayDate = visit?.date || new Date().toISOString().split("T")[0];

  const addMedicine = () => {
    setMedicines([...medicines, { name: "", dosage: "", frequency: "", duration: "", quantity: "" }]);
  };

  const updateMedicine = (index, field, value) => {
    const newMeds = [...medicines];
    newMeds[index][field] = value;
    setMedicines(newMeds);
  };

  const removeMedicine = (index) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleDownload = () => {
    window.print();
  };

  const handleFinish = () => {
    if (medicines.some(m => !m.name)) {
      alert("Please fill in medicine names or remove empty rows.");
      return;
    }
    onSave({
      medicines,
      pharmacy,
      notes,
      savedPresId,
      isDigital: true
    });
  };

  const handleUploadReport = async () => {
    if (!reportFile) { alert("Please select a file."); return; }
    if (!reportTitle.trim()) { alert("Please enter a report title."); return; }
    setUploadingReport(true);
    setReportMsg("");
    try {
      const formData = new FormData();
      formData.append("file", reportFile);
      formData.append("description", reportTitle);
      formData.append("patientId", visit?.patientId || patient?._id || "");
      await api.post("/report/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setReportMsg("Report uploaded successfully!");
      setReportFile(null);
      setReportTitle("");
      if (reportInputRef.current) reportInputRef.current.value = "";
      // Refresh reports list
      const pid = visit?.patientId || patient?._id;
      if (pid) {
        const res = await api.get(`/report/reports/${pid}`);
        setReports(res.data?.data || []);
      }
    } catch (err) {
      setReportMsg(err.response?.data?.message || "Failed to upload report.");
    } finally {
      setUploadingReport(false);
    }
  };

  const handleDownloadReport = async (reportId, filename) => {
    try {
      const res = await api.get(`/report/download/${reportId}`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "report";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download report.");
    }
  };

  return (
    <div className="pres-page-overlay">
      <div className="pres-container no-print">
        <div className="pres-header">
          <button className="back-btn" onClick={onCancel}>
            <span className="icon">←</span> Back
          </button>
          <div className="title-group">
            <h2>{viewOnly ? "View Prescription" : "Prescription Creator"}</h2>
            <span className="date-badge">{todayDate}</span>
          </div>
          <div className="header-actions">
            <button className="download-btn" onClick={handleDownload}>
              <span className="icon">📄</span> Print / Download
            </button>
            {!viewOnly && (
              <button className="finish-btn" onClick={handleFinish}>
                <span className="icon">✓</span> Save & Finish Visit
              </button>
            )}
          </div>
        </div>

        <div className="pres-content-wrapper">
          {loadingPres ? (
            <div style={{ textAlign: "center", padding: 60, color: "#64748b" }}>Loading prescription...</div>
          ) : (
          <div className="pres-editor full-width">
            <div className="patient-mini-card">
              <div>
                <span>Patient</span>
                <strong>{patientName}</strong>
              </div>
              <div>
                <span>Age / Gender</span>
                <strong>{patientAge ? `${patientAge} yrs` : "-"} / {patientGender || "-"}</strong>
              </div>
              <div>
                <span>Blood Group</span>
                <strong>{patientBlood || "-"}</strong>
              </div>
              <div>
                <span>Doctor</span>
                <strong>{doctorInfo.name}</strong>
              </div>
              <div>
                <span>Hospital</span>
                <strong>{hospital.name}</strong>
              </div>
              <div>
                <span>Symptoms</span>
                <strong>{visit?.symptoms || "-"}</strong>
              </div>
            </div>

            <section className="editor-section">
              <div className="section-title">
                <span className="section-icon">🏥</span>
                <h3>Pharmacy & Lab Info</h3>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Medical Store Name</label>
                  <input
                    placeholder="Generic Pharmacy..."
                    value={pharmacy.name}
                    readOnly={viewOnly}
                    onChange={(e) => setPharmacy({...pharmacy, name: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Pharmacy GST Number</label>
                  <input
                    placeholder="22AAAAA0000A1Z5"
                    value={pharmacy.gst}
                    readOnly={viewOnly}
                    onChange={(e) => setPharmacy({...pharmacy, gst: e.target.value})}
                  />
                </div>
              </div>
            </section>

            <section className="editor-section">
              <div className="section-head">
                <div className="section-title">
                  <span className="section-icon">💊</span>
                  <h3>Medications</h3>
                </div>
                {!viewOnly && <button className="add-row-btn" onClick={addMedicine}>+ Add Medicine</button>}
              </div>
              <div className="med-table-header">
                <span>Medicine Name</span>
                <span>Dosage</span>
                <span>Freq</span>
                <span>Qty</span>
                <span>Dur</span>
                <span></span>
              </div>
              {medicines.map((med, idx) => (
                <div key={idx} className={`med-input-row ${viewOnly ? 'view-mode' : ''}`}>
                  <div className="input-group">
                    <input
                      placeholder="Medicine Name"
                      value={med.name}
                      readOnly={viewOnly}
                      onChange={(e) => updateMedicine(idx, 'name', e.target.value)}
                    />
                  </div>
                  <input
                    placeholder="500mg"
                    value={med.dosage}
                    readOnly={viewOnly}
                    onChange={(e) => updateMedicine(idx, 'dosage', e.target.value)}
                  />
                  <input
                    placeholder="1-0-1"
                    value={med.frequency}
                    readOnly={viewOnly}
                    onChange={(e) => updateMedicine(idx, 'frequency', e.target.value)}
                  />
                  <input
                    placeholder="Qty"
                    style={{width: '60px'}}
                    value={med.quantity}
                    readOnly={viewOnly}
                    onChange={(e) => updateMedicine(idx, 'quantity', e.target.value)}
                  />
                  <input
                    placeholder="Duration"
                    value={med.duration}
                    readOnly={viewOnly}
                    onChange={(e) => updateMedicine(idx, 'duration', e.target.value)}
                  />
                  {!viewOnly && <button className="remove-row" onClick={() => removeMedicine(idx)}>✕</button>}
                </div>
              ))}
            </section>

            <section className="editor-section">
              <div className="section-title">
                <span className="section-icon">📝</span>
                <h3>Instructions & Notes</h3>
              </div>
              <textarea
                placeholder="Ex: Take after meals, Rest for 2 days..."
                rows="4"
                value={notes}
                readOnly={viewOnly}
                onChange={(e) => setNotes(e.target.value)}
              />
            </section>

            {/* Report Upload Section */}
            {!viewOnly && (
            <section className="editor-section">
              <div className="section-title">
                <span className="section-icon">📎</span>
                <h3>Upload Report</h3>
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label>Report Title</label>
                  <input
                    placeholder="e.g. Blood Test, X-Ray..."
                    value={reportTitle}
                    onChange={(e) => setReportTitle(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Select File</label>
                  <input
                    ref={reportInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    onChange={(e) => setReportFile(e.target.files[0])}
                  />
                </div>
              </div>
              <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
                <button className="add-row-btn" onClick={handleUploadReport} disabled={uploadingReport}>
                  {uploadingReport ? "Uploading..." : "Upload Report"}
                </button>
                {reportMsg && (
                  <span style={{ fontSize: 13, color: reportMsg.includes("success") ? "#22c55e" : "#ef4444" }}>
                    {reportMsg}
                  </span>
                )}
              </div>
            </section>
            )}

            {/* Existing Reports */}
            <section className="editor-section">
              <div className="section-title">
                <span className="section-icon">📋</span>
                <h3>Patient Reports ({reports.length})</h3>
              </div>
              {loadingReports ? (
                <p style={{ color: "#64748b", fontSize: 14 }}>Loading reports...</p>
              ) : reports.length === 0 ? (
                <p style={{ color: "#94a3b8", fontSize: 14 }}>No reports uploaded yet.</p>
              ) : (
                <div className="reports-list">
                  {reports.map((r) => (
                    <div key={r._id} className="report-item">
                      <div className="report-info">
                        <strong>{r.description || "Report"}</strong>
                        <span>{r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "-"}</span>
                        <span className="report-uploader">
                          by {r.uploadedBy?.name || r.uploaderModel || "Unknown"}
                        </span>
                      </div>
                      <button
                        className="report-download-btn"
                        onClick={() => handleDownloadReport(r._id, r.description || "report")}
                      >
                        Download
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
          )}
        </div>
      </div>

      {/* PRINT AREA */}
      <div className="print-area">
        <div className="classic-pres-canvas">
          {hospital.logo && (
            <div className="pres-watermark">
              <img src={hospital.logo} alt="Watermark" />
            </div>
          )}

          <div className="pres-print-top-header">
            <h1 className="print-hosp-title">{hospital.name}</h1>
            <p className="print-hosp-sub">{hospital.location || ""}</p>
            {(hospital.phone || hospital.email) && (
              <p className="print-hosp-contact">
                {hospital.phone && <>Phone: {hospital.phone}</>}
                {hospital.phone && hospital.email && <> | </>}
                {hospital.email && <>Email: {hospital.email}</>}
              </p>
            )}
            <div className="print-medical-info">
              {pharmacy.name && <p><strong>Medical Store:</strong> {pharmacy.name}</p>}
              {pharmacy.gst && <p><strong>GST:</strong> {pharmacy.gst}</p>}
            </div>
          </div>

          <div className="pres-print-header">
            <div className="doc-section">
              <h2>{doctorInfo.name}</h2>
              <p>{doctorInfo.type}</p>
            </div>
            <div className="patient-meta-print">
              <p><strong>Date:</strong> {todayDate}</p>
              <p><strong>Visit Type:</strong> {visit?.visitType || "OPD"}</p>
            </div>
          </div>

          <div className="patient-strip">
            <p><strong>Patient:</strong> {patientName}</p>
            <p><strong>Age/Gender:</strong> {patientAge ? `${patientAge} yrs` : "-"} / {patientGender || "-"}</p>
            <p><strong>Blood Group:</strong> {patientBlood || "-"}</p>
          </div>

          {visit?.symptoms && (
            <div className="symptoms-strip">
              <p><strong>Chief Complaint:</strong> {visit.symptoms}</p>
            </div>
          )}

          <div className="rx-symbol">Rx</div>
          <div className="med-print-list">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Medicine Name</th>
                  <th>Dosage</th>
                  <th>Frequency</th>
                  <th>Qty</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((m, i) => ( m.name && (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{m.name}</td>
                    <td>{m.dosage}</td>
                    <td>{m.frequency}</td>
                    <td>{m.quantity}</td>
                    <td>{m.duration}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>

          {notes && (
            <div className="notes-print">
              <p><strong>Instructions:</strong> {notes}</p>
            </div>
          )}

          <div className="footer-print">
            <div className="footer-left">
              <p className="print-disclaimer">This is a computer-generated prescription.</p>
            </div>
            <div className="signature">
              <div className="sig-line"></div>
              <p>{doctorInfo.name}</p>
              <p className="sig-sub">{doctorInfo.type}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
