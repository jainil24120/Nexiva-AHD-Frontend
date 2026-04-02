import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/signup.css";
import logo from "../assets/logo.png";
import api from "../services/api";

export default function Signup() {
  const navigate = useNavigate();

  // Clear admin session — this is the doctor/hospital signup page
  if (localStorage.getItem("nexivaAdminSession")) {
    localStorage.removeItem("nexivaAdminSession");
    localStorage.removeItem("token");
  }

  const [role, setRole] = useState("doctor");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [fileName, setFileName] = useState("");
  const [fileData, setFileData] = useState(null);
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    userId: "",
    phone: "",
    state: "",
    city: "",
    pincode: "",
    type: "",
    regNo: "",
    address: "",
    experience: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [idStatus, setIdStatus] = useState("");

  const inputRefs = useRef([]);

  // ================= HANDLE CHANGE =================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    validateField(name, value);
  };

  // ================= VALIDATION =================

  const validateField = async (name, value) => {
    let message = "";

    if (name === "email") {
      if (!value.includes("@")) {
        message = "Email must contain @";
      }
    }

    if (name === "userId") {
      if (!value.trim()) {
        setIdStatus("");
        message = "User ID required";
      } else {
        const strongId =
          /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*_)[A-Za-z\d_]{6,}$/;

        if (!strongId.test(value)) {
          message =
            "Min 6 chars, Upper, Lower, Number & _ required";
          setIdStatus("");
        } else {
          try {
            await api.post("/auth/check-userid", { userId: value, role });
            setIdStatus("✅ Available");
          } catch {
            setIdStatus("❌ Already taken");
            message = "ID already used";
          }
        }
      }
    }

    if (name === "password") {
      const strongPass =
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

      if (!strongPass.test(value)) {
        message =
          "Min 8 chars, Upper, Lower, Number & Special required";
      }
    }

    if (name === "confirmPassword") {
      if (value !== form.password) {
        message = "Passwords do not match";
      }
    }

    setErrors((prev) => ({
      ...prev,
      [name]: message,
    }));
  };

  // ================= ENTER KEY =================

  const handleKeyDown = (e, index) => {
    if (e.key === "Enter") {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  // ================= FILE =================

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 1024 * 1024) {
      alert("File must be less than 1MB");
      fileRef.current.value = "";
      setFileName("");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setFileData(reader.result);
    };

    reader.readAsDataURL(file);

    setFileName(file.name);
  };

  const deleteFile = () => {
    fileRef.current.value = "";
    setFileName("");
    setFileData(null);
  };

  // ================= SUBMIT =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    let newErrors = {};

    const requiredCommon = [
      "fullName",
      "email",
      "userId",
      "phone",
      "password",
      "confirmPassword",
    ];

    requiredCommon.forEach((field) => {
      if (!form[field].trim()) {
        newErrors[field] = "Required";
      }
    });

    if (role === "doctor") {
      if (!form.type.trim()) newErrors.type = "Required";
    }

    if (role === "hospital") {
      ["state", "city", "pincode", "type", "regNo"].forEach(
        (field) => {
          if (!form[field].trim())
            newErrors[field] = "Required";
        }
      );
    }

    if (!fileName) {
      alert("Document upload required");
      return;
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    try {
      const formData = new FormData();
      formData.append("name", form.fullName);
      formData.append("email", form.email);
      formData.append("password", form.password);
      formData.append("role", role);
      formData.append("userId", form.userId);
      formData.append("phone", form.phone);

      if (role === "doctor") {
        formData.append("specialization", form.type);
        formData.append("experience", form.experience);
        formData.append("address", form.address);
      }

      if (role === "hospital") {
        formData.append("state", form.state);
        formData.append("city", form.city);
        formData.append("pincode", form.pincode);
        formData.append("hospital_type", form.type);
        formData.append("registration_number", form.regNo);
        formData.append("full_address", form.address);
      }

      if (fileRef.current?.files[0]) {
        formData.append("verificationDocument", fileRef.current.files[0]);
      }

      await api.post("/auth/register", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (role === "doctor") {
        alert("Account created successfully! You can login now.");
      } else {
        alert(
          "Hospital account created.\nYour account is under verification by admin."
        );
      }

      navigate(`/login?role=${role}`);
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
      return;
    }
  };

  return (
    <div className="signup-container">
      <div className="signup-card">
        <img src={logo} className="signup-logo" />

        <h2>Create Account</h2>

        <div className="role-toggle">
          <button
            type="button"
            className={role === "doctor" ? "active-role" : ""}
            onClick={() => setRole("doctor")}
          >
            Doctor
          </button>

          <button
            type="button"
            className={role === "hospital" ? "active-role" : ""}
            onClick={() => setRole("hospital")}
          >
            Hospital
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid">
            {renderInput(" Name", "fullName", 0)}
            {renderInput("Email", "email", 1)}
            {renderInput(
              role === "doctor"
                ? "Create Doctor_ID"
                : "Create Hospital_ID",
              "userId",
              2,
              idStatus
            )}
            {renderInput("Phone", "phone", 3)}

            {role === "doctor" && (
              <>
                {renderDoctorTypeSelect("Specialization", "type", 4)}
                {renderInput("Experience (Years)", "experience", 5)}
                {renderInput("Detailed Address (Optional)", "address", 6)}
              </>
            )}

            {role === "hospital" && (
              <>
                {renderInput("State", "state", 4)}
                {renderInput("City / Village", "city", 5)}
                {renderInput("Pincode", "pincode", 6)}
                {renderSelect("Hospital Type", "type", 7)}
                {renderInput("License / Registration No.", "regNo", 8)}
                {renderInput("Detailed Address", "address", 9)}
              </>
            )}

            {renderPassword("Create Password", "password", showPass, () => setShowPass(!showPass), 10)}
            {renderPassword("Confirm Password", "confirmPassword", showConfirm, () => setShowConfirm(!showConfirm), 11)}
          </div>

          <div className="file-section">
            <label>
              Upload {role === "doctor"
                ? "Doctor License"
                : "Hospital Registration Document"} (Max 1MB)
            </label>

            <div className="file-box">
              <input
                type="file"
                ref={fileRef}
                onChange={handleFile}
                id="fileUpload"
                hidden
              />

              <label htmlFor="fileUpload" className="custom-file-btn">
                Choose File
              </label>

              <span className="file-name">
                {fileName || "No file chosen"}
              </span>

              {fileName && (
                <button type="button" onClick={deleteFile}>
                  Delete
                </button>
              )}
            </div>
          </div>

          <button className="submit-btn" type="submit">
            Create Account
          </button>
        </form>

        <p className="login-link">
          Already have an account?
          <span onClick={() => navigate("/login")}>
            Login
          </span>
        </p>
      </div>
    </div>
  );

  function renderInput(label, name, index, extra) {
    return (
      <div className="input-box">
        <input
          ref={(el) => (inputRefs.current[index] = el)}
          name={name}
          value={form[name]}
          onChange={handleChange}
          onKeyDown={(e) => handleKeyDown(e, index)}
          placeholder={label}
        />
        {errors[name] && (
          <small className="error">{errors[name]}</small>
        )}
        {extra && (
          <small className="id-status">{extra}</small>
        )}
      </div>
    );
  }
  function renderSelect(label, name, index) {
    return (
      <div className="input-box">
        <select
          required
          ref={(el) => (inputRefs.current[index] = el)}
          name={name}
          value={form[name]}
          onChange={handleChange}
          onKeyDown={(e) => handleKeyDown(e, index)}
          style={{ color: form[name] ? "white" : "#757575" }}
        >
          <option value="">{label}</option>
          <option value="Government">Government</option>
          <option value="Private">Private</option>
          <option value="Semi-Government">Semi-Government / Trust</option>
          <option value="NGO">NGO / Charitable Hospital</option>
          <option value="Clinic">Clinic / Small Healthcare Center</option>
          <option value="Multi-Speciality">Multi-Speciality Hospital</option>
          <option value="Super-Speciality">Super Speciality Hospital</option>
        </select>

        {errors[name] && (
          <small className="error">{errors[name]}</small>
        )}
      </div>
    );
  }

  function renderDoctorTypeSelect(label, name, index) {
    return (
      <div className="input-box">
        <select
          required
          ref={(el) => (inputRefs.current[index] = el)}
          name={name}
          value={form[name]}
          onChange={handleChange}
          onKeyDown={(e) => handleKeyDown(e, index)}
          style={{ color: form[name] ? "white" : "#757575" }}
        >
          <option value="">{label}</option>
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

        {errors[name] && (
          <small className="error">{errors[name]}</small>
        )}
      </div>
    );
  }

  function renderPassword(label, name, show, toggle, index) {
    return (
      <div className="input-box password-box">
        <input
          ref={(el) => (inputRefs.current[index] = el)}
          type={show ? "text" : "password"}
          name={name}
          value={form[name]}
          onChange={handleChange}
          onKeyDown={(e) => handleKeyDown(e, index)}
          placeholder={label}
          autoComplete={name === "password" ? "new-password" : "new-password"}
        />

        <span className="eye" onClick={toggle}>
          {show ? (
            /* OPEN EYE */
            <svg viewBox="0 0 24 24" className="eye-svg">
              <path
                d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12z"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
              <circle cx="12" cy="12" r="3" fill="white" />
            </svg>
          ) : (
            /* CLOSED EYE */
            <svg viewBox="0 0 24 24" className="eye-svg">
              <path d="M3 3l18 18" stroke="white" strokeWidth="2" />
              <path
                d="M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M9.88 5.08A10.94 10.94 0 0112 5c7 0 10 7 10 7"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
              <path
                d="M6.1 6.1A13.16 13.16 0 002 12s3 7 10 7"
                fill="none"
                stroke="white"
                strokeWidth="2"
              />
            </svg>
          )}
        </span>

        {errors[name] && (
          <small className="error">{errors[name]}</small>
        )}
      </div>
    );
  }
}