import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PrescriptionPage.css";

const FREQUENCIES = ["Once daily", "2 times a day", "3 times a day", "SOS"];
const ROUTES = ["Oral", "Injection", "IV", "Topical"];

export default function PrescriptionPage() {
  const navigate = useNavigate();

  const [report, setReport] = useState(null);

  const [form, setForm] = useState({
    store: "Pharmacy 1",
    medicine: "",
    dosage: "",
    type: "Tablet",
    days: "",
    frequency: FREQUENCIES[1],
    route: ROUTES[0],
    instruction: "",
  });

  const [rows, setRows] = useState([]);

  const update = (k, v) => setForm({ ...form, [k]: v });

  const calcQty = () => {
    const freq = form.frequency.includes("2") ? 2 : form.frequency.includes("3") ? 3 : 1;
    return Number(form.days || 0) * freq;
  };

  const addRow = () => {
    if (!form.medicine) return;
    setRows([...rows, { ...form, totalQty: calcQty() }]);
    setForm({ ...form, medicine: "", dosage: "", days: "", instruction: "" });
  };

  // ================= REPORT UPLOAD =================
  const handleReport = (e) => {
    const file = e.target.files[0];
    if (file) setReport(file);
  };

  // ================= DOWNLOAD PRESCRIPTION =================
  const downloadPrescription = () => {
    const doctor = JSON.parse(localStorage.getItem("doctorSession")) || {};
    const hospital = {};
    const patient = {};

    const doctorName = doctor.name || "Doctor";
    const hospitalName = hospital.name || "Hospital";
    const logo = hospital.logo || "";
    const patientName = patient.name || "Patient";
    const visitDate = new Date().toLocaleDateString();

    const html = `
    <html>
    <head>
      <title>Prescription</title>
      <style>
        body { font-family: Arial; padding: 40px; position: relative; }

        body::before {
          content: "";
          position: fixed;
          top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          width: 350px; height: 350px;
          background: url('${logo}') no-repeat center;
          background-size: contain;
          opacity: 0.05;
          z-index: -1;
        }

        .header { text-align: center; margin-bottom: 20px; }
        .header img { height: 60px; }
        .hospital { font-size: 20px; font-weight: bold; }

        .meta { display: flex; justify-content: space-between; margin-top: 12px; }

        table { width: 100%; border-collapse: collapse; margin-top: 25px; }
        th, td { border: 1px solid #ccc; padding: 8px; font-size: 14px; }
        th { background: #f3f4f6; }

        .footer { margin-top: 60px; text-align: right; }
      </style>
    </head>

    <body>

      <div class="header">
        ${logo ? `<img src="${logo}" />` : ""}
        <div class="hospital">${hospitalName}</div>
      </div>

      <div class="meta">
        <div><b>Patient:</b> ${patientName}</div>
        <div><b>Date:</b> ${visitDate}</div>
      </div>

      <div class="meta">
        <div><b>Doctor:</b> ${doctorName}</div>
        <div><b>Pharmacy:</b> ${form.store}</div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Frequency</th>
            <th>Days</th>
            <th>Route</th>
            <th>Instruction</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => `
            <tr>
              <td>${r.medicine}</td>
              <td>${r.dosage}</td>
              <td>${r.frequency}</td>
              <td>${r.days}</td>
              <td>${r.route}</td>
              <td>${r.instruction}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="footer">
        Doctor Signature: ____________________
      </div>

    </body>
    </html>
    `;

    const win = window.open("", "_blank");
    win.document.write(html);
    win.document.close();
    win.print();
  };

  return (
    <div className="prescription-container">
      {/* TOP BAR */}
      <div className="top-bar">
        <button className="back-btn" onClick={() => navigate(-1)}>← Back</button>
        <h2>Prescription</h2>
        <button className="download-btn" onClick={downloadPrescription}>
          ⬇ Download
        </button>
      </div>

      {/* FORM */}
      <div className="form-box">
        <div className="store-row">
          <label>Store</label>
          <select value={form.store} onChange={(e) => update("store", e.target.value)}>
            <option>Pharmacy 1</option>
            <option>Pharmacy 2</option>
          </select>
        </div>

        <div className="form-grid">
          <input placeholder="Medicine *" value={form.medicine} onChange={(e) => update("medicine", e.target.value)} />
          <input placeholder="Dosage" value={form.dosage} onChange={(e) => update("dosage", e.target.value)} />
          <input placeholder="Days" type="number" value={form.days} onChange={(e) => update("days", e.target.value)} />

          <select value={form.frequency} onChange={(e) => update("frequency", e.target.value)}>
            {FREQUENCIES.map(f => <option key={f}>{f}</option>)}
          </select>

          <select value={form.route} onChange={(e) => update("route", e.target.value)}>
            {ROUTES.map(r => <option key={r}>{r}</option>)}
          </select>

          <textarea placeholder="Instruction" value={form.instruction} onChange={(e) => update("instruction", e.target.value)} />
        </div>

        <button className="add-btn" onClick={addRow}>+ Add Medicine</button>

        {/* REPORT */}
        <div className="report-box">
          <label>Upload Report</label>
          <input type="file" onChange={handleReport} />
          {report && <p className="file-name">{report.name}</p>}
        </div>
      </div>

      {/* TABLE */}
      <table className="table">
        <thead>
          <tr>
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Frequency</th>
            <th>Days</th>
            <th>Route</th>
            <th>Qty</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td>{r.medicine}</td>
              <td>{r.dosage}</td>
              <td>{r.frequency}</td>
              <td>{r.days}</td>
              <td>{r.route}</td>
              <td>{r.totalQty}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}