import { useState, useEffect } from "react";
import "../styles/adminSubscriptions.css";
import AdminSidebar from "./AdminSidebar";
import api from "../services/api";

export default function AdminSubscriptions() {

  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    duration: "",
    doctorsLimit: "",
    patientsLimit: "",
    storeAccess: false,
    emergencyAccess: false
  });

  const [editingId, setEditingId] = useState(null);

  const fetchPlans = async () => {
    try {
      const res = await api.get("/plans");
      setPlans(res.data.data || []);
    } catch (err) {
      console.warn("Failed to fetch plans:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPlans(); }, []);

  const handleSave = async () => {
    if (!form.name || !form.price || !form.duration) {
      alert("Fill all required fields");
      return;
    }

    const payload = {
      name: form.name,
      price: Number(form.price),
      duration: Number(form.duration),
      features: {
        doctorsLimit: form.doctorsLimit || "1",
        patientsLimit: form.patientsLimit || "50",
        storeAccess: form.storeAccess,
        emergencyAccess: form.emergencyAccess
      }
    };

    try {
      if (editingId) {
        await api.put(`/plans/${editingId}`, payload);
      } else {
        await api.post("/plans", payload);
      }
      await fetchPlans();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save plan");
    }

    setShowForm(false);
    setEditingId(null);
    resetForm();
  };

  const resetForm = () => {
    setForm({
      name: "",
      price: "",
      duration: "",
      doctorsLimit: "",
      patientsLimit: "",
      storeAccess: false,
      emergencyAccess: false
    });
  };

  const handleKeyDown = (e, nextId) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (nextId) document.getElementById(nextId)?.focus();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    try {
      await api.delete(`/plans/${id}`);
      await fetchPlans();
    } catch (err) {
      alert("Failed to delete plan");
    }
  };

  const handleEdit = (plan) => {
    setForm({
      name: plan.name,
      price: plan.price,
      duration: plan.duration,
      doctorsLimit: plan.features?.doctorsLimit || "",
      patientsLimit: plan.features?.patientsLimit || "",
      storeAccess: plan.features?.storeAccess || false,
      emergencyAccess: plan.features?.emergencyAccess || false
    });
    setEditingId(plan._id);
    setShowForm(true);
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <div className="admin-content">
        <div className="admin-sub-container">

          <div className="top-bar">
            <h2>Subscription Plans</h2>
            <button
              className="add-plan-btn"
              onClick={() => {
                setEditingId(null);
                resetForm();
                setShowForm(true);
              }}
            >
              + Add Plan
            </button>
          </div>

          {loading && <div className="admin-loader">Loading plans...</div>}

          {/* MODAL */}
          {showForm && (
            <div className="modal">
              <div className="modal-box">
                <h3>{editingId ? "Edit Plan" : "Add Plan"}</h3>

                <input id="name" placeholder="Plan Name" value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, "price")} />

                <input id="price" type="number" placeholder="Price (INR)" value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, "duration")} />

                <input id="duration" type="number" placeholder="Duration (Days)" value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, "doctors")} />

                <input id="doctors" placeholder="Max Doctors" value={form.doctorsLimit}
                  onChange={(e) => setForm({ ...form, doctorsLimit: e.target.value })}
                  onKeyDown={(e) => handleKeyDown(e, "patients")} />

                <input id="patients" placeholder="Max Patients" value={form.patientsLimit}
                  onChange={(e) => setForm({ ...form, patientsLimit: e.target.value })} />

                <div className="checkbox-group">
                  <label>
                    <input type="checkbox" checked={form.storeAccess}
                      onChange={(e) => setForm({ ...form, storeAccess: e.target.checked })} />
                    Store access
                  </label>
                  <label>
                    <input type="checkbox" checked={form.emergencyAccess}
                      onChange={(e) => setForm({ ...form, emergencyAccess: e.target.checked })} />
                    Emergency access
                  </label>
                </div>

                <div className="modal-actions">
                  <button className="save-btn" onClick={handleSave}>Save</button>
                  <button className="cancel-btn" onClick={() => setShowForm(false)}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          {/* CARDS */}
          <div className="plans-grid">
            {plans.map(plan => (
              <div key={plan._id} className="plan-card">
                <h3>{plan.name}</h3>
                <div className="price">
                  INR {plan.price}
                  <span>/ {plan.duration} days</span>
                </div>
                <ul>
                  <li>Doctors: {plan.features?.doctorsLimit || "-"}</li>
                  <li>Patients: {plan.features?.patientsLimit || "-"}</li>
                  <li>{plan.features?.storeAccess ? "Store access" : "No store"}</li>
                  <li>{plan.features?.emergencyAccess ? "Emergency access" : "No emergency"}</li>
                </ul>
                <div className="card-actions">
                  <button className="edit-btn" onClick={() => handleEdit(plan)}>Edit</button>
                  <button className="delete-btn" onClick={() => handleDelete(plan._id)}>Delete</button>
                </div>
              </div>
            ))}

            {!loading && plans.length === 0 && (
              <p style={{ color: "#94a3b8", gridColumn: "1/-1", textAlign: "center", padding: "40px" }}>
                No plans created yet. Click "+ Add Plan" to create one.
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
