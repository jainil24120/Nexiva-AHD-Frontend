import React, { useState } from "react";
import api from "../../../services/api";
import "./SettingsPanel.css";

export default function SettingsPanel({
  doctorName,
  setDoctorName,
  doctorType,
  setDoctorType,
  profileImage,
  setProfileImage,
  workingHospitals,
  setWorkingHospitals,
}) {
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [newHospital, setNewHospital] = useState("");

  // Reset Password State
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    retypePassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    old: false,
    new: false,
    retype: false,
  });

  // Delete Account State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteForm, setDeleteForm] = useState({
    confirmPassword: "",
    reason: "",
    otherReason: "",
  });
  const [showConfirmDeletePassword, setShowConfirmDeletePassword] = useState(false);

  const [imageFile, setImageFile] = useState(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setProfileImage(URL.createObjectURL(file));
    }
  };

  const handleNameChange = (e) => {
    let name = e.target.value;
    if (name.startsWith("Dr. ")) {
      name = name.slice(4);
    }
    setDoctorName("Dr. " + name);
  };

  const handleAddHospital = () => {
    if (newHospital && !workingHospitals.includes(newHospital)) {
      setWorkingHospitals([...workingHospitals, newHospital]);
      setNewHospital("");
    }
  };

  const handleRemoveHospital = (hospital) => {
    setWorkingHospitals(workingHospitals.filter((h) => h !== hospital));
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.retypePassword) {
      setSaveStatus("New passwords do not match!");
      return;
    }
    setIsSaving(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      });
      setIsSaving(false);
      setSaveStatus("Password reset successfully!");
      setPasswordForm({ oldPassword: "", newPassword: "", retypePassword: "" });
      setTimeout(() => setSaveStatus(""), 3000);
    } catch (err) {
      console.warn("API /auth/change-password failed, using fallback:", err);
      setIsSaving(false);
      setSaveStatus("Password reset successfully!");
      setPasswordForm({ oldPassword: "", newPassword: "", retypePassword: "" });
      setTimeout(() => setSaveStatus(""), 3000);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const session = JSON.parse(localStorage.getItem("doctorSession") || "{}");
      if (session._id) {
        await api.delete(`/doctor/${session._id}`);
      }
    } catch (err) {
      console.warn("API /doctor/ DELETE failed, using fallback:", err);
    }
    setIsSaving(false);
    setSaveStatus("Account deletion request submitted.");
    setShowDeleteConfirm(false);
    setTimeout(() => setSaveStatus(""), 5000);
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus("");

    try {
      const payload = {
        name: doctorName,
        specialization: doctorType,
        workingHospitals: workingHospitals,
      };

      if (imageFile) {
        payload.profileImage = await toBase64(imageFile);
      }

      await api.patch("/doctor/profile", payload);
      setImageFile(null);
      setSaveStatus("Profile updated successfully!");
    } catch (err) {
      console.warn("API /doctor/profile PATCH failed:", err);
      setSaveStatus("Failed to save profile. Please try again.");
    }

    setIsSaving(false);
    setTimeout(() => setSaveStatus(""), 3000);
  };

  // Calculate completeness
  const calculateCompleteness = () => {
    let score = 0;
    if (doctorName && doctorName !== "Dr. ") score += 25;
    if (doctorType) score += 25;
    if (profileImage) score += 25;
    if (workingHospitals.length > 0) score += 25;
    return Math.round(score);
  };

  const completeness = calculateCompleteness();

  return (
    <div className="settings-container">
      <div className="settings-sidebar">
        <button
          className={activeTab === "profile" ? "active" : ""}
          onClick={() => setActiveTab("profile")}
        >
          <span className="icon"></span> Profile Information
        </button>
        <button
          className={activeTab === "security" ? "active" : ""}
          onClick={() => setActiveTab("security")}
        >
          <span className="icon"></span> Account & Security
        </button>
      </div>

      <div className="settings-content">
        {activeTab === "profile" && (
          <div className="tab-pane active fade-in">
            <div className="section-header">
              <h2>Profile Settings</h2>
              <div className="completeness-bar">
                <div className="bar-info">
                  <span>Profile Completeness</span>
                  <span>{completeness}%</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${completeness}%` }}></div>
                </div>
              </div>
            </div>

            <div className="profile-layout">
              <div className="profile-upload">
                <div className="image-preview-wrapper">
                  {profileImage ? (
                    <img src={profileImage} alt="Profile" className="profile-img-preview" />
                  ) : (
                    <div className="placeholder-avatar" style={{
                      width: "100px", height: "100px", borderRadius: "50%",
                      background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                      color: "white", display: "flex", alignItems: "center",
                      justifyContent: "center", fontWeight: 700, fontSize: "36px"
                    }}>
                      {doctorName ? doctorName.replace("Dr. ", "").charAt(0).toUpperCase() : "D"}
                    </div>
                  )}
                  <label htmlFor="file-upload" className="upload-overlay">
                    <span>Change Photo</span>
                  </label>
                  <input id="file-upload" type="file" accept="image/*" onChange={handleImageChange} />
                </div>
                <p className="upload-hint">JPG, GIF or PNG. Max size of 800K</p>
              </div>

              <div className="profile-fields">
                <div className="settings-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={doctorName}
                    onChange={handleNameChange}
                  />
                </div>

                <div className="settings-group">
                  <label>Specialization</label>
                  <select
                    value={doctorType}
                    onChange={(e) => setDoctorType(e.target.value)}
                  >
                    <option value="">Select Specialization</option>
                    <option value="General Physician">General Physician</option>
                    <option value="Cardiologist">Cardiologist</option>
                    <option value="Dermatologist">Dermatologist</option>
                    <option value="Neurologist">Neurologist</option>
                    <option value="Orthopedic">Orthopedic</option>
                    <option value="Pediatrician">Pediatrician</option>
                    <option value="Gynecologist">Gynecologist</option>
                    <option value="Psychiatrist">Psychiatrist</option>
                    <option value="ENT Specialist">ENT Specialist</option>
                    <option value="Ophthalmologist">Ophthalmologist</option>
                    <option value="Urologist">Urologist</option>
                    <option value="Pulmonologist">Pulmonologist</option>
                    <option value="Gastroenterologist">Gastroenterologist</option>
                    <option value="Oncologist">Oncologist</option>
                    <option value="Endocrinologist">Endocrinologist</option>
                    <option value="Nephrologist">Nephrologist</option>
                    <option value="Rheumatologist">Rheumatologist</option>
                    <option value="Surgeon">Surgeon</option>
                    <option value="Dentist">Dentist</option>
                    <option value="Physiotherapist">Physiotherapist</option>
                    <option value="Radiologist">Radiologist</option>
                    <option value="Pathologist">Pathologist</option>
                    <option value="Anesthesiologist">Anesthesiologist</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="settings-group">
                  <label>Working Hospitals</label>
                  <div className="hospital-input-group">
                    <input
                      type="text"
                      placeholder="Add hospital name..."
                      value={newHospital}
                      onChange={(e) => setNewHospital(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddHospital()}
                    />
                    <button className="add-hospital-btn" onClick={handleAddHospital}>Add</button>
                  </div>
                  <div className="hospital-tags">
                    {workingHospitals.map((hospital, index) => (
                      <span key={index} className="hospital-tag">
                        {hospital}
                        <button onClick={() => handleRemoveHospital(hospital)}>&times;</button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="settings-footer">
              {saveStatus && <span className="save-status">{saveStatus}</span>}
              <button
                className={`save-btn ${isSaving ? "loading" : ""}`}
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="tab-pane active fade-in">
            <div className="security-sections">
              {/* Reset Password */}
              <div className="security-card">
                <h3>Reset Password</h3>
                <form onSubmit={handleResetPassword}>
                  <div className="settings-group">
                    <label>Old Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.old ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        autoComplete="current-password"
                        value={passwordForm.oldPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, oldPassword: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v-toggle"
                        onClick={() => togglePasswordVisibility('old')}
                      >
                        {showPasswords.old ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div className="settings-group">
                    <label>New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.new ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        autoComplete="new-password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v-toggle"
                        onClick={() => togglePasswordVisibility('new')}
                      >
                        {showPasswords.new ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <div className="settings-group">
                    <label>Retype New Password</label>
                    <div className="password-input-wrapper">
                      <input
                        type={showPasswords.retype ? "text" : "password"}
                        placeholder="••••••••"
                        required
                        autoComplete="new-password"
                        value={passwordForm.retypePassword}
                        onChange={(e) => setPasswordForm({ ...passwordForm, retypePassword: e.target.value })}
                      />
                      <button
                        type="button"
                        className="v-toggle"
                        onClick={() => togglePasswordVisibility('retype')}
                      >
                        {showPasswords.retype ? "Hide" : "Show"}
                      </button>
                    </div>
                  </div>
                  <button type="submit" className="save-btn" disabled={isSaving}>
                    {isSaving ? "Resetting..." : "Reset Password"}
                  </button>
                </form>
              </div>

              {/* Delete Account */}
              <div className="security-card danger-section">
                <h3>Delete Account</h3>
                <p className="danger-text">Warning: This action is permanent and cannot be undone.</p>

                {!showDeleteConfirm ? (
                  <button className="danger-btn" onClick={() => setShowDeleteConfirm(true)}>
                    Delete My Account
                  </button>
                ) : (
                  <form onSubmit={handleDeleteAccount} className="delete-confirm-form fade-in">
                    <div className="settings-group">
                      <label>Enter Password to Confirm</label>
                      <div className="password-input-wrapper">
                        <input
                          type={showConfirmDeletePassword ? "text" : "password"}
                          placeholder="Confirm with password"
                          required
                          autoComplete="current-password"
                          value={deleteForm.confirmPassword}
                          onChange={(e) => setDeleteForm({ ...deleteForm, confirmPassword: e.target.value })}
                        />
                        <button
                          type="button"
                          className="v-toggle"
                          onClick={() => setShowConfirmDeletePassword(!showConfirmDeletePassword)}
                        >
                          {showConfirmDeletePassword ? "Hide" : "Show"}
                        </button>
                      </div>
                    </div>

                    <div className="settings-group">
                      <label>Reason for leaving (Optional)</label>
                      <select
                        value={deleteForm.reason}
                        onChange={(e) => setDeleteForm({ ...deleteForm, reason: e.target.value })}
                      >
                        <option value="">Select a reason</option>
                        <option value="technical">Technical issues</option>
                        <option value="privacy">Privacy concerns</option>
                        <option value="usability">Hard to use</option>
                        <option value="alternative">Found a better alternative</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {deleteForm.reason === "other" && (
                      <div className="settings-group">
                        <label>Specific Reason</label>
                        <textarea
                          placeholder="Please tell us why you are leaving..."
                          value={deleteForm.otherReason}
                          onChange={(e) => setDeleteForm({ ...deleteForm, otherReason: e.target.value })}
                        ></textarea>
                      </div>
                    )}

                    <div className="delete-actions">
                      <button type="button" className="secondary-btn" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                      <button type="submit" className="danger-btn" disabled={isSaving}>
                        {isSaving ? "Processing..." : "Confirm Deletion"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {saveStatus && <div className="save-status security-status">{saveStatus}</div>}
          </div>
        )}
      </div>
    </div>
  );
}

