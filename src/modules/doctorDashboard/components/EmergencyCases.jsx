import React, { useState, useEffect } from "react";
import api from "../../../services/api";
import "./EmergencyCases.css";

export default function EmergencyCases({ selectedHospital, isActive }) {
  const [emergencies, setEmergencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [listSearch, setListSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [subscriptionValid, setSubscriptionValid] = useState(null);
  const [aiUsageLogs, setAiUsageLogs] = useState([]);

  // Emergency search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchError, setSearchError] = useState("");

  // AI Analysis state
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState("");

  // Check hospital subscription
  useEffect(() => {
    if (!selectedHospital?._id) { setSubscriptionValid(null); return; }
    setSubscriptionValid(null);
    (async () => {
      try {
        const res = await api.get(`/subscription/check/${selectedHospital._id}`);
        setSubscriptionValid(res.data?.active === true);
      } catch {
        setSubscriptionValid(true);
      }
    })();
  }, [selectedHospital?._id]);

  const fetchEmergencies = async () => {
    try {
      const res = await api.get("/visits/");
      const visits = res.data.data || [];
      const emergencyVisits = visits
        .filter(v => v.visit_type === "Emergency")
        .filter(v => {
          if (!selectedHospital?._id) return true;
          const hId = v.file_id?.hospital_id?._id || v.file_id?.hospital_id;
          return hId?.toString() === selectedHospital._id;
        })
        .map(v => ({
          _id: v._id,
          patientId: v.file_id?.patient_id?._id || "",
          name: v.file_id?.patient_id?.userId?.name || v.file_id?.patient_id?.name || "Unknown",
          gender: v.file_id?.patient_id?.gender || "-",
          bloodGroup: v.file_id?.patient_id?.bloodGroup || "-",
          condition: v.symptoms || v.diagnosis || "Emergency",
          hospital: v.file_id?.hospital_id?.name || "Unknown",
          time: v.createdAt ? new Date(v.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "-",
          date: v.createdAt ? v.createdAt.split("T")[0] : "-",
          diagnosis: v.diagnosis || "-",
          symptoms: v.symptoms || "-",
          notes: v.notes || "",
          status: v.status || "pending",
        }));
      setEmergencies(emergencyVisits);
    } catch (err) {
      console.warn("Fetch emergencies failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmergencies(); }, [selectedHospital?._id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchEmergencies();
    setIsRefreshing(false);
  };

  // ── Emergency Patient Search ──
  const handleEmergencySearch = async () => {
    if (!searchQuery.trim() || searchQuery.trim().length < 3) {
      setSearchError("Enter at least 3 characters (Aadhaar / Patient ID / Phone)");
      return;
    }
    setSearchLoading(true);
    setSearchError("");
    setSearchResult(null);
    try {
      const res = await api.get(`/patient/emergency-lookup?q=${encodeURIComponent(searchQuery.trim())}`);
      if (res.data.data) {
        setSearchResult(res.data.data);
      } else {
        setSearchError("No patient found. Check the ID/number and try again.");
      }
    } catch (err) {
      setSearchError(err.response?.data?.message || "Search failed. Please try again.");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSearchKeyDown = (e) => {
    if (e.key === "Enter") handleEmergencySearch();
  };

  const closeSearchResult = () => {
    setSearchResult(null);
    setSearchError("");
  };

  // Fetch AI usage logs for this hospital
  const fetchAiLogs = async () => {
    try {
      const res = await api.get(`/hospital/ai-logs/${selectedHospital._id}`);
      setAiUsageLogs(res.data?.data || []);
    } catch { setAiUsageLogs([]); }
  };

  useEffect(() => {
    if (selectedHospital?._id) fetchAiLogs();
  }, [selectedHospital?._id]);

  // AI analysis
  const fetchAIAnalysis = async (patientId) => {
    if (!patientId) { setAiError("Patient ID not available."); return; }
    if (!selectedHospital?._id) { setAiError("Please select a hospital first."); return; }
    if (!isActive) { setAiError("You must be active at the hospital to use AI analysis."); return; }
    setAiLoading(true);
    setAiAnalysis("");
    setAiError("");
    try {
      const res = await api.post("/ai/emergency-analysis", {
        patientId,
        hospitalId: selectedHospital._id,
      });
      setAiAnalysis(res.data.data.analysis);
      // Refresh logs after usage
      fetchAiLogs();
    } catch (err) {
      setAiError(err.response?.data?.message || "AI analysis failed.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSelectPatient = (e) => {
    setSelectedPatient(e);
    setAiAnalysis("");
    setAiError("");
  };

  const filtered = (() => {
    if (!listSearch) return emergencies;
    const q = listSearch.toLowerCase();
    return emergencies.filter(e => e.name?.toLowerCase().includes(q) || e.condition?.toLowerCase().includes(q));
  })();

  // Gates
  if (!selectedHospital?._id) {
    return (<div className="emergency-container"><div className="gate-message"><h3>Select a Hospital</h3><p>Please select a hospital from the dropdown above to access emergency cases.</p></div></div>);
  }
  if (!isActive) {
    return (<div className="emergency-container"><div className="gate-message"><h3>Go Active First</h3><p>You must be <strong>active</strong> at <strong>{selectedHospital.name}</strong> to access emergency cases.</p><p style={{ fontSize: "13px", color: "#64748b", marginTop: "8px" }}>Click the "Go Active" button in the top bar.</p></div></div>);
  }
  if (subscriptionValid === null) {
    return (<div className="emergency-container"><div style={{ padding: "40px", textAlign: "center", color: "#6366f1" }}>Checking hospital subscription...</div></div>);
  }
  if (subscriptionValid === false) {
    return (<div className="emergency-container"><div className="gate-message warning"><h3>Subscription Required</h3><p><strong>{selectedHospital.name}</strong> does not have an active subscription.</p></div></div>);
  }
  if (loading) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#6366f1" }}>Loading emergency cases...</div>;
  }

  const renderAnalysis = (text) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("**") && line.endsWith("**")) return <h4 key={i} style={{ margin: "14px 0 6px", color: "#1e293b" }}>{line.replace(/\*\*/g, "")}</h4>;
      if (line.match(/^\d+\.\s\*\*/)) return <h4 key={i} style={{ margin: "14px 0 6px", color: "#1e293b" }}>{line.replace(/\*\*/g, "")}</h4>;
      if (line.startsWith("- ") || line.startsWith("* ")) return <li key={i} style={{ marginLeft: "16px", marginBottom: "4px", color: "#334155", fontSize: "14px" }}>{line.slice(2).replace(/\*\*/g, "")}</li>;
      if (line.trim() === "") return <br key={i} />;
      return <p key={i} style={{ margin: "4px 0", color: "#334155", fontSize: "14px" }}>{line.replace(/\*\*/g, "")}</p>;
    });
  };

  const calcAge = (dob) => {
    if (!dob) return "-";
    const birth = new Date(dob);
    const diff = Date.now() - birth.getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  };

  return (
    <div className="emergency-container">
      {/* Header */}
      <div className="emergency-header">
        <div className="title-area">
          <h2>Emergency Cases</h2>
          <span className="count">{filtered.length} Cases</span>
          <span style={{ fontSize: "12px", color: "#22c55e", marginLeft: "8px", fontWeight: 600 }}>{selectedHospital.name}</span>
        </div>
        <div className="emergency-header-right">
          <button className={`modern-refresh-btn ${isRefreshing ? "refreshing" : ""}`} onClick={handleRefresh} disabled={isRefreshing} title="Refresh Data">
            <span className="refresh-icon">&#8635;</span>
          </button>
        </div>
      </div>

      {/* ── EMERGENCY SEARCH BAR ── */}
      <div className="em-search-section">
        <div className="em-search-bar">
          <div className="em-search-icon">&#128269;</div>
          <input
            className="em-search-input"
            type="text"
            placeholder="Search patient by Aadhaar / Patient ID (NXV-XXXX-XXXX) / Phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleSearchKeyDown}
          />
          <button className="em-search-btn" onClick={handleEmergencySearch} disabled={searchLoading}>
            {searchLoading ? "Searching..." : "Search"}
          </button>
        </div>
        {searchError && <p className="em-search-error">{searchError}</p>}
      </div>

      {/* ── SEARCH RESULT — Full Patient Detail Dialog ── */}
      {searchResult && (
        <div className="em-result-overlay" onClick={closeSearchResult}>
          <div className="em-result-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="em-result-header">
              <div className="em-result-title">
                <div className="em-avatar">{searchResult.patient.name?.charAt(0)?.toUpperCase() || "?"}</div>
                <div>
                  <h3>{searchResult.patient.name}</h3>
                  <p className="em-result-sub">
                    {searchResult.patient.patient_id} &bull; {searchResult.patient.gender} &bull; {calcAge(searchResult.patient.dateOfBirth)} yrs &bull; {searchResult.patient.bloodGroup || "-"}
                  </p>
                </div>
              </div>
              <button className="em-close-btn" onClick={closeSearchResult}>&times;</button>
            </div>

            <div className="em-result-body">
              {/* Contact & Basic */}
              <div className="em-section">
                <h4>Contact & Basic Info</h4>
                <div className="em-info-grid">
                  <div><span>Phone</span><strong>{searchResult.patient.phone || "-"}</strong></div>
                  <div><span>Email</span><strong>{searchResult.patient.email || "-"}</strong></div>
                  <div><span>DOB</span><strong>{searchResult.patient.dateOfBirth ? new Date(searchResult.patient.dateOfBirth).toLocaleDateString() : "-"}</strong></div>
                  <div><span>Height</span><strong>{searchResult.patient.heightCm ? `${searchResult.patient.heightCm} cm` : "-"}</strong></div>
                  <div><span>Weight</span><strong>{searchResult.patient.weightKg ? `${searchResult.patient.weightKg} kg` : "-"}</strong></div>
                  <div><span>Address</span><strong>{searchResult.patient.address || "-"}</strong></div>
                </div>
              </div>

              {/* Emergency Contact */}
              {searchResult.patient.emergencyContact?.name && (
                <div className="em-section">
                  <h4>Emergency Contact</h4>
                  <div className="em-info-grid">
                    <div><span>Name</span><strong>{searchResult.patient.emergencyContact.name}</strong></div>
                    <div><span>Phone</span><strong>{searchResult.patient.emergencyContact.phone || "-"}</strong></div>
                    <div><span>Relation</span><strong>{searchResult.patient.emergencyContact.relation || "-"}</strong></div>
                  </div>
                </div>
              )}

              {/* Allergies */}
              <div className="em-section">
                <h4>Allergies ({searchResult.patient.allergies?.length || 0})</h4>
                {searchResult.patient.allergies?.length > 0 ? (
                  <div className="em-tags">
                    {searchResult.patient.allergies.map((a, i) => (
                      <span key={i} className={`em-tag em-tag-${a.severity || "low"}`}>
                        {a.name} <small>({a.severity || "low"})</small>
                      </span>
                    ))}
                  </div>
                ) : <p className="em-empty-text">No allergies recorded</p>}
              </div>

              {/* Chronic Diseases & Medications */}
              <div className="em-section-row">
                <div className="em-section">
                  <h4>Chronic Diseases</h4>
                  {searchResult.patient.chronicDiseases?.length > 0 ? (
                    <div className="em-tags">{searchResult.patient.chronicDiseases.map((d, i) => <span key={i} className="em-tag">{d}</span>)}</div>
                  ) : <p className="em-empty-text">None</p>}
                </div>
                <div className="em-section">
                  <h4>Current Medications</h4>
                  {searchResult.patient.currentMedications?.length > 0 ? (
                    <div className="em-tags">{searchResult.patient.currentMedications.map((m, i) => <span key={i} className="em-tag em-tag-med">{m}</span>)}</div>
                  ) : <p className="em-empty-text">None</p>}
                </div>
              </div>

              {/* Vitals */}
              {searchResult.patient.vitals && Object.values(searchResult.patient.vitals).some(Boolean) && (
                <div className="em-section">
                  <h4>Last Known Vitals</h4>
                  <div className="em-info-grid">
                    {searchResult.patient.vitals.bp && <div><span>BP</span><strong>{searchResult.patient.vitals.bp}</strong></div>}
                    {searchResult.patient.vitals.heartRate && <div><span>Heart Rate</span><strong>{searchResult.patient.vitals.heartRate} bpm</strong></div>}
                    {searchResult.patient.vitals.bloodSugar && <div><span>Blood Sugar</span><strong>{searchResult.patient.vitals.bloodSugar}</strong></div>}
                    {searchResult.patient.vitals.temperature && <div><span>Temperature</span><strong>{searchResult.patient.vitals.temperature}&deg;F</strong></div>}
                  </div>
                </div>
              )}

              {/* Recent Visits */}
              <div className="em-section">
                <h4>Recent Visits ({searchResult.visits?.length || 0})</h4>
                {searchResult.visits?.length > 0 ? (
                  <div className="em-visit-list">
                    {searchResult.visits.slice(0, 5).map((v, i) => (
                      <div key={i} className="em-visit-card">
                        <div className="em-visit-top">
                          <span className="em-visit-type">{v.visitType}</span>
                          <span className="em-visit-date">{new Date(v.date).toLocaleDateString()}</span>
                        </div>
                        <p><strong>Symptoms:</strong> {v.symptoms || "-"}</p>
                        <p><strong>Diagnosis:</strong> {v.diagnosis || "-"}</p>
                        <p className="em-visit-meta">{v.doctor} &bull; {v.hospital}</p>
                      </div>
                    ))}
                  </div>
                ) : <p className="em-empty-text">No visits recorded</p>}
              </div>

              {/* Recent Prescriptions */}
              {searchResult.prescriptions?.length > 0 && (
                <div className="em-section">
                  <h4>Recent Prescriptions</h4>
                  <div className="em-visit-list">
                    {searchResult.prescriptions.slice(0, 3).map((p, i) => (
                      <div key={i} className="em-visit-card">
                        <p><strong>Diagnosis:</strong> {p.diagnosis || "-"}</p>
                        <p><strong>Notes:</strong> {p.notes || "-"}</p>
                        <span className="em-visit-date">{new Date(p.date).toLocaleDateString()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* AI Analysis Button */}
              <div className="em-section">
                <button className="em-ai-btn" onClick={() => fetchAIAnalysis(searchResult.patient._id)} disabled={aiLoading}>
                  {aiLoading ? "Analyzing..." : aiAnalysis ? "Re-Analyze with AI" : "AI Emergency Analysis"}
                </button>
                {aiLoading && <div className="ai-loading"><div className="ai-spinner"></div><p>AI analyzing patient history...</p></div>}
                {aiError && <div className="ai-error">{aiError}</div>}
                {aiAnalysis && !aiLoading && <div className="ai-result">{renderAnalysis(aiAnalysis)}</div>}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Emergency cases list filter ── */}
      <div style={{ marginBottom: 16 }}>
        <input
          className="em-list-filter"
          type="text"
          placeholder="Filter cases by name or condition..."
          value={listSearch}
          onChange={(e) => setListSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <div className="table-card">
        <table>
          <thead>
            <tr><th>Patient</th><th>Condition</th><th>Hospital</th><th>Status</th><th>Time</th></tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr><td colSpan="5" className="no-data">No emergency cases found</td></tr>
            ) : (
              filtered.map((e) => (
                <tr key={e._id} className="clickable-row" onClick={() => handleSelectPatient(e)}>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className="default-avatar small">{e.name.charAt(0).toUpperCase()}</div>
                      {e.name}
                    </div>
                  </td>
                  <td>{e.condition}</td>
                  <td>{e.hospital}</td>
                  <td><span className={`priority ${e.status === "completed" ? "low" : "high"}`}>{e.status}</span></td>
                  <td>{e.time}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Existing visit detail modal */}
      {selectedPatient && (
        <div className="timeline-overlay" onClick={() => setSelectedPatient(null)}>
          <div className="timeline-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "800px" }}>
            <div className="timeline-header">
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div className="default-avatar">{selectedPatient.name.charAt(0).toUpperCase()}</div>
                <div>
                  <h3 style={{ margin: 0 }}>{selectedPatient.name}</h3>
                  <span style={{ fontSize: "13px", color: "#64748b" }}>{selectedPatient.gender} | {selectedPatient.bloodGroup} | {selectedPatient.hospital}</span>
                </div>
              </div>
              <button className="close-btn" onClick={() => setSelectedPatient(null)}>&#10005;</button>
            </div>
            <div className="summary-grid">
              <div><span className="label">Condition</span><p style={{ fontWeight: 600, color: "#dc2626" }}>{selectedPatient.condition}</p></div>
              <div><span className="label">Diagnosis</span><p>{selectedPatient.diagnosis}</p></div>
              <div><span className="label">Date</span><p>{selectedPatient.date}</p></div>
              <div><span className="label">Status</span><p>{selectedPatient.status}</p></div>
              {selectedPatient.notes && <div style={{ gridColumn: "1 / -1" }}><span className="label">Notes</span><p>{selectedPatient.notes}</p></div>}
            </div>
            <div className="ai-analysis-section">
              <div className="ai-header"><h4>AI Emergency Analysis</h4>
                <button className="ai-analyze-btn" onClick={() => fetchAIAnalysis(selectedPatient.patientId)} disabled={aiLoading}>
                  {aiLoading ? "Analyzing..." : aiAnalysis ? "Re-Analyze" : "Analyze Patient"}
                </button>
              </div>
              {aiLoading && <div className="ai-loading"><div className="ai-spinner"></div><p>AI analyzing...</p></div>}
              {aiError && <div className="ai-error">{aiError}</div>}
              {aiAnalysis && !aiLoading && <div className="ai-result">{renderAnalysis(aiAnalysis)}</div>}
              {!aiAnalysis && !aiLoading && !aiError && <div className="ai-placeholder"><p>Click "Analyze Patient" for AI emergency assessment.</p></div>}
            </div>
            <div style={{ textAlign: "right", marginTop: "16px" }}>
              <button className="cancel-btn" onClick={() => setSelectedPatient(null)} style={{ padding: "8px 20px", borderRadius: "8px", border: "1px solid #e2e8f0", background: "#f8fafc", cursor: "pointer" }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* AI Usage Logs Table */}
      {aiUsageLogs.length > 0 && (
        <div style={{ marginTop: 30 }}>
          <h3 style={{ marginBottom: 12, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>AI Emergency Analysis Log</h3>
          <div className="table-card">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Doctor</th>
                  <th>Patient</th>
                  <th>Date & Time</th>
                </tr>
              </thead>
              <tbody>
                {aiUsageLogs.slice().reverse().map((log, i) => (
                  <tr key={i}>
                    <td>{i + 1}</td>
                    <td>{log.doctorName || "-"}</td>
                    <td>{log.patientName || "-"}</td>
                    <td>{log.usedAt ? new Date(log.usedAt).toLocaleString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
