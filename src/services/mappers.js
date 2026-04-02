/**
 * Transform backend API responses to match the localStorage data shapes
 * that existing frontend components expect.
 */

// Map backend hospital profile to the hospitalData shape the frontend expects
export const mapHospitalToSession = (user, hospital) => ({
  role: "hospital",
  email: user.email,
  userId: user.userId,
  status: user.status,
  _id: user._id,
  hospitalData: {
    hospitalName: hospital.name,
    hospitalId: user.userId,
    phone: hospital.phone || user.phone,
    state: hospital.location?.state || "",
    city: hospital.location?.city || "",
    pincode: hospital.location?.pincode || "",
    type: hospital.hospital_type,
    regNo: hospital.registration_number,
    address: hospital.full_address,
    logo: hospital.logo || null,
    access: hospital.access || "granted",
    createdAt: hospital.created_at,
    patients: [],
    doctors: [],
    visits: [],
    emergencies: [],
    store: [],
    subscription: null,
    revenue: 0,
    fileCounter: 1000,
  },
});

// Map backend doctor profile to the doctorData shape the frontend expects
export const mapDoctorToSession = (user, doctor) => ({
  role: "doctor",
  email: user.email,
  userId: user.userId,
  status: user.status,
  _id: user._id,
  doctorData: {
    fullName: doctor.name,
    doctorId: user.userId,
    phone: doctor.phone || user.phone,
    email: doctor.email,
    doctorType: doctor.specialization,
    experience: doctor.experienceYears?.toString() || "",
    address: doctor.address || "",
    createdAt: doctor.createdAt,
  },
});

// Map backend hospital from admin listing to the shape AdminHospitalRequests expects
export const mapHospitalRequest = (hospital) => {
  // Derive a clear display status from verification_status and User.status
  const vStatus = hospital.verification_status;
  const uStatus = hospital.userId?.status;
  let displayStatus = "pending";
  if (vStatus === "verified" || uStatus === "active") displayStatus = "approved";
  else if (vStatus === "rejected" || uStatus === "rejected") displayStatus = "rejected";
  else if (vStatus === "pending" || uStatus === "pending") displayStatus = "pending";

  return {
    role: "hospital",
    email: hospital.email,
    userId: hospital.userId?.userId || hospital.hospital_id,
    status: displayStatus,
    requestDate: hospital.created_at?.split("T")[0],
    hospitalData: {
      hospitalName: hospital.name,
      hospitalId: hospital.userId?.userId || hospital.hospital_id,
      phone: hospital.phone,
      state: hospital.location?.state,
      city: hospital.location?.city,
      pincode: hospital.location?.pincode,
      type: hospital.hospital_type,
      regNo: hospital.registration_number,
      address: hospital.full_address,
    },
    _backendId: hospital._id,
    _userId: hospital.userId?._id,
  };
};

// Map backend doctor from admin listing
export const mapAdminDoctor = (doctor) => ({
  role: "doctor",
  email: doctor.email || doctor.userId?.email,
  userId: doctor.userId?.userId,
  status: doctor.userId?.status || "active",
  requestDate: doctor.userId?.createdAt?.split("T")[0] || doctor.createdAt?.split("T")[0],
  doctorData: {
    fullName: doctor.name,
    doctorId: doctor.userId?.userId,
    phone: doctor.phone || doctor.userId?.phone,
    email: doctor.email,
    doctorType: doctor.specialization,
    experience: doctor.experienceYears?.toString() || "",
  },
  hospitals: (doctor.hospitals || []).map(h => h?.name || ""),
  _backendId: doctor._id,
});

// Map backend patient from admin listing
export const mapAdminPatient = (patient) => ({
  role: "patient",
  email: patient.userId?.email,
  userId: patient.userId?.userId,
  status: patient.userId?.status || "active",
  requestDate: patient.userId?.createdAt?.split("T")[0],
  firstName: patient.userId?.name?.split(" ")[0] || "",
  lastName: patient.userId?.name?.split(" ").slice(1).join(" ") || "",
  aadhaar: patient.adharcard_no,
  dob: patient.dateOfBirth,
  phone: patient.phone || patient.userId?.phone,
  hospitals: (patient.hospitals || []).map(h => h?.name || ""),
  _backendId: patient._id,
});
