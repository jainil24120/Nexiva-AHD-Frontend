import { useState, useEffect, useRef } from "react";
import api from "../../services/api";
import "../../styles/settings.css";

export default function Settings() {
  const [session, setSession] = useState({});
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    full_address: "",
    city: "",
    state: "",
    pincode: "",
    hospital_type: "",
  });

  const [logo, setLogo] = useState(null);
  const [tempLogo, setTempLogo] = useState(null);
  const [saving, setSaving] = useState(false);

  const [passwordData, setPasswordData] = useState({
    current: "",
    newPass: "",
    confirm: "",
  });

  const currentPassRef = useRef();
  const newPassRef = useRef();
  const confirmPassRef = useRef();

  useEffect(() => {
    let stored = null;
    try {
      stored = JSON.parse(localStorage.getItem("hospitalSession"));
    } catch {
      stored = null;
    }
    if (stored) setSession(stored);

    // Fetch latest from API
    (async () => {
      try {
        const res = await api.get("/hospital/settings");
        const data = res.data.settings || res.data.data || {};
        const h = data.hospital || data;
        const u = data.user || {};

        setForm({
          name: h.name || u.name || stored?.hospitalData?.hospitalName || "",
          phone: h.phone || u.phone || stored?.hospitalData?.phone || "",
          email: h.email || u.email || stored?.email || "",
          full_address: h.full_address || "",
          city: h.location?.city || "",
          state: h.location?.state || "",
          pincode: h.location?.pincode || "",
          hospital_type: h.hospital_type || "",
        });
        if (h.logo) setLogo(h.logo);
        else if (stored?.hospitalData?.logo) setLogo(stored.hospitalData.logo);
      } catch (err) {
        console.warn("API settings fetch failed, using localStorage:", err);
        if (stored) {
          const hd = stored.hospitalData || {};
          setForm((prev) => ({
            ...prev,
            name: hd.hospitalName || "",
            phone: hd.phone || "",
            email: stored.email || "",
          }));
          if (hd.logo) setLogo(hd.logo);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      await api.patch("/hospital/settings", {
        name: form.name,
        phone: form.phone,
        email: form.email,
        full_address: form.full_address,
        hospital_type: form.hospital_type,
        location: {
          city: form.city,
          state: form.state,
          pincode: form.pincode,
        },
      });

      // Update localStorage session
      const updated = {
        ...session,
        hospitalData: {
          ...(session.hospitalData || {}),
          hospitalName: form.name,
          phone: form.phone,
        },
      };
      localStorage.setItem("hospitalSession", JSON.stringify(updated));
      setSession(updated);

      alert("Settings saved successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!passwordData.current || !passwordData.newPass || !passwordData.confirm) {
      alert("Please fill all password fields.");
      return;
    }

    if (passwordData.newPass !== passwordData.confirm) {
      alert("Passwords do not match.");
      return;
    }

    if (passwordData.newPass.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    try {
      await api.put("/auth/change-password", {
        currentPassword: passwordData.current,
        newPassword: passwordData.newPass,
      });
      alert("Password updated successfully!");
      setPasswordData({ current: "", newPass: "", confirm: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update password.");
    }
  };

  const handleEnter = (e, nextRef = null, isLast = false, action = null) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (isLast && action) action();
      else if (nextRef) nextRef.current.focus();
    }
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert("Logo must be less than 2MB."); return; }
    const reader = new FileReader();
    reader.onloadend = () => setTempLogo(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSaveBranding = async () => {
    if (!tempLogo) { alert("No new logo selected."); return; }

    // Try saving to backend
    try {
      await api.patch("/hospital/settings", { logo: tempLogo });
    } catch {}

    const updated = {
      ...session,
      hospitalData: { ...(session.hospitalData || {}), logo: tempLogo },
    };
    localStorage.setItem("hospitalSession", JSON.stringify(updated));
    setSession(updated);
    setLogo(tempLogo);
    setTempLogo(null);
    window.dispatchEvent(new Event("logoUpdated"));
    alert("Logo updated!");
  };

  const handleRemoveLogo = async () => {
    try {
      await api.patch("/hospital/settings", { logo: "" });
    } catch {}

    const updated = {
      ...session,
      hospitalData: { ...(session.hospitalData || {}), logo: null },
    };
    localStorage.setItem("hospitalSession", JSON.stringify(updated));
    setSession(updated);
    setLogo(null);
    setTempLogo(null);
    window.dispatchEvent(new Event("logoUpdated"));
  };

  if (loading) {
    return <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>Loading settings...</div>;
  }

  return (
    <div className="settings-container">
      <h2 className="settings-title">Hospital Settings</h2>

      <div className="settings-grid">
        {/* Hospital Profile */}
        <div className="settings-card">
          <h3>Hospital Profile</h3>

          <label>Hospital Name</label>
          <input name="name" value={form.name} onChange={handleChange} placeholder="Hospital name" />

          <label>Hospital ID</label>
          <input
            value={session.hospitalData?.hospitalId || session.userId || "N/A"}
            readOnly
            style={{ opacity: 0.6, cursor: "not-allowed" }}
          />

          <label>Email</label>
          <input name="email" value={form.email} onChange={handleChange} placeholder="Email address" />

          <label>Phone Number</label>
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="Phone number" />

          <label>Hospital Type</label>
          <select name="hospital_type" value={form.hospital_type} onChange={handleChange}>
            <option value="">Select Type</option>
            <option value="Government">Government</option>
            <option value="Private">Private</option>
            <option value="Semi-Government">Semi-Government / Trust</option>
            <option value="NGO">NGO / Charitable Hospital</option>
            <option value="Clinic">Clinic / Small Healthcare Center</option>
            <option value="Multi-Speciality">Multi-Speciality Hospital</option>
            <option value="Super-Speciality">Super Speciality Hospital</option>
          </select>

          <label>Full Address</label>
          <input name="full_address" value={form.full_address} onChange={handleChange} placeholder="Full address" />

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <label>City</label>
              <input name="city" value={form.city} onChange={handleChange} placeholder="City" />
            </div>
            <div>
              <label>State</label>
              <input name="state" value={form.state} onChange={handleChange} placeholder="State" />
            </div>
            <div>
              <label>Pincode</label>
              <input name="pincode" value={form.pincode} onChange={handleChange} placeholder="Pincode" />
            </div>
          </div>

          <button className="primary-btn" onClick={handleSaveProfile} disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>

        {/* Change Password */}
        <div className="settings-card">
          <h3>Change Password</h3>

          <form onSubmit={(e) => { e.preventDefault(); handlePasswordUpdate(); }} autoComplete="off">
            <input
              ref={currentPassRef}
              type="password"
              placeholder="Current Password"
              autoComplete="current-password"
              value={passwordData.current}
              onChange={(e) => setPasswordData({ ...passwordData, current: e.target.value })}
              onKeyDown={(e) => handleEnter(e, newPassRef)}
            />

            <input
              ref={newPassRef}
              type="password"
              placeholder="New Password"
              autoComplete="new-password"
              value={passwordData.newPass}
              onChange={(e) => setPasswordData({ ...passwordData, newPass: e.target.value })}
              onKeyDown={(e) => handleEnter(e, confirmPassRef)}
            />

            <input
              ref={confirmPassRef}
              type="password"
              placeholder="Confirm New Password"
              autoComplete="new-password"
              value={passwordData.confirm}
              onChange={(e) => setPasswordData({ ...passwordData, confirm: e.target.value })}
              onKeyDown={(e) => handleEnter(e, null, true, handlePasswordUpdate)}
            />
          </form>

          <button className="primary-btn" onClick={handlePasswordUpdate}>
            Update Password
          </button>
        </div>

        {/* Branding */}
        <div className="settings-card branding-card">
          <h3>Hospital Branding</h3>

          <div className="logo-section">
            <div className="logo-preview">
              {tempLogo ? (
                <img src={tempLogo} alt="Preview" />
              ) : logo ? (
                <img src={logo} alt="Logo" />
              ) : (
                <span>No Logo</span>
              )}
            </div>

            <div className="logo-actions">
              <label className="secondary-btn">
                Change Logo
                <input type="file" hidden accept="image/*" onChange={handleLogoUpload} />
              </label>

              {logo && (
                <button className="danger-small" onClick={handleRemoveLogo}>
                  Remove Logo
                </button>
              )}
            </div>
          </div>

          {tempLogo && (
            <button className="primary-btn" onClick={handleSaveBranding}>
              Save Logo
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
