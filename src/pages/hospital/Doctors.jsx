import { useState, useEffect, useRef } from "react";
import { fetchActivePlan, isSubExpired } from "../../utils/planUtils";
import api from "../../services/api";
import "../../styles/doctors.css";

export default function Doctors() {

  const [search, setSearch] = useState("");
  const [doctors, setDoctors] = useState([]);
  const [page, setPage] = useState(1);
  const [subscription, setSubscription] = useState(null);

  const [perPage, setPerPage] = useState(25);

  const doctorIdRef = useRef(null);

  const [form, setForm] = useState({
    doctorId: ""
  });

  useEffect(() => {
    // Fetch subscription
    fetchActivePlan().then(sub => setSubscription(sub));

    const loadDoctors = async () => {
      try {
        const res = await api.get("/hospital/doctors");
        const mapped = (res.data.data || []).map(d => ({
          id: d.mappingId || d._id || Date.now(),
          doctorId: d.userId?.userId || d.doctorId || "-",
          name: d.userId?.name || d.name || "-",
          experience: d.experienceYears?.toString() || d.experience || "-",
          doctorType: d.specialization || d.doctorType || "-",
          accountStatus: d.mappingStatus === "active" ? "Active" : "Inactive",
          workingStatus: d.mappingStatus === "active" ? "On Duty" : "Off Duty",
          joinedOn: d.joinedAt ? new Date(d.joinedAt).toLocaleDateString() : "-",
        }));
        setDoctors(mapped);
      } catch (err) {
        console.warn("API /hospital/doctors failed:", err);
        setDoctors([]);
      }
    };
    loadDoctors();
  }, []);

  /* ================= FILTER ================= */

  const filteredDoctors = doctors.filter((doc) => {
    const id = doc.doctorId || "";
    const name = doc.name || "";

    return (
      id.toLowerCase().includes(search.toLowerCase()) ||
      name.toLowerCase().includes(search.toLowerCase())
    );
  });

  useEffect(() => setPage(1), [search]);

  const totalPages = Math.ceil(filteredDoctors.length / perPage);
  const start = (page - 1) * perPage;
  const currentDoctors = filteredDoctors.slice(start, start + perPage);

  /* ================= ADD DOCTOR ================= */

  const handleAddDoctor = async () => {

    if (!subscription || !subscription.isActive || isSubExpired(subscription)) {
      alert("No active subscription. Please purchase a plan first.");
      return;
    }

    const doctorId = form.doctorId.trim();
    if (!doctorId) return alert("Enter Doctor ID");

    const exists = doctors.find(d => d.doctorId === doctorId);
    if (exists) return alert(`Doctor already added (${exists.accountStatus})`);

    try {
      const res = await api.post("/hospital/doctors", { doctorId });
      const d = res.data?.data;

      const newDoctor = {
        id: d?.mappingId || d?._id || Date.now(),
        doctorId: d?.userId?.userId || doctorId,
        name: d?.userId?.name || d?.name || "-",
        experience: d?.experienceYears?.toString() || "-",
        doctorType: d?.specialization || "-",
        accountStatus: "Active",
        workingStatus: "On Duty",
        joinedOn: d?.joinedAt ? new Date(d.joinedAt).toLocaleDateString() : new Date().toLocaleDateString(),
      };

      setDoctors(prev => [...prev, newDoctor]);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add doctor");
      return;
    }

    setForm({ doctorId: "" });
    doctorIdRef.current.focus();
  };

  /* ================= UPDATE ================= */

  const updateDoctor = async (id, changes) => {

    const updated = doctors.map(d => {

      if (d.id !== id) return d;

      let newDoc = { ...d, ...changes };

      if (changes.accountStatus) {

        if (changes.accountStatus === "Active") {
          newDoc.workingStatus = "On Duty";
          newDoc.suspendedOn = null;
        }

        if (changes.accountStatus === "Inactive") {
          newDoc.workingStatus = "Off Duty";
          newDoc.suspendedOn = null;
        }

        if (changes.accountStatus === "Suspended") {
          newDoc.workingStatus = "Not Working";
          newDoc.suspendedOn = new Date().toISOString().split("T")[0];
        }
      }

      return newDoc;
    });

    setDoctors(updated);

    try {
      await api.patch(`/hospital/doctors/${id}`, changes);
    } catch (err) {
      console.warn("API doctor update failed:", err);
    }
  };

  /* ================= ROW COLOR ================= */

  const getRowClass = (status) => {
    if (status === "Suspended") return "row-suspended";
    if (status === "Inactive") return "row-inactive";
    return "row-active";
  };

  return (

    <div className="doctors-wrapper">

      <h2>🧑‍⚕️ Doctors</h2>

      <div className="doctors-form">

        <input
          ref={doctorIdRef}
          placeholder="Enter Doctor ID"
          value={form.doctorId}
          onChange={(e) => setForm({ doctorId: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAddDoctor();
          }}
        />

        <button
          className="doctors-primary-btn"
          onClick={handleAddDoctor}
        >
          + Add Doctor
        </button>

        <button
          className="doctors-cancel-btn"
          onClick={() => {
            setForm({ doctorId: "" });
            doctorIdRef.current.focus();
          }}
        >
           Cancel
        </button>

      </div>

      <input
        type="text"
        placeholder=" 🔍 Search by Doctor ID or Name"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="doctors-search"
      />

      <div className="doctors-table-wrapper">

        <table className="doctors-table">

          <thead>
            <tr>
              <th>Sr No</th>
              <th>Doctor ID</th>
              <th>Name</th>
              <th>Account Status</th>
              <th>Working Status</th>
              <th>Suspended On</th>
              <th>Joined Date</th>
            </tr>
          </thead>

          <tbody>

            {currentDoctors.map((d, index) => (

              <tr key={d.id} className={getRowClass(d.accountStatus)}>

                <td>{start + index + 1}</td>
                <td>{d.doctorId}</td>
                <td>{d.name}</td>

                <td>
                  <select
                    className="table-select"
                    value={d.accountStatus}
                    onChange={(e) =>
                      updateDoctor(d.id, {
                        accountStatus: e.target.value
                      })
                    }
                  >
                    <option>Active</option>
                    <option>Suspended</option>
                    <option>Inactive</option>
                  </select>
                </td>

                <td>{d.workingStatus}</td>
                <td>{d.suspendedOn || "-"}</td>
                <td>{d.joinedOn || "-"}</td>

              </tr>

            ))}

          </tbody>

        </table>

      </div>

      <div className="pagination">

        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <button disabled={page === 1} onClick={() => setPage(page - 1)}>
          Prev
        </button>

        <span>Page {page} / {totalPages || 1}</span>

        <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>

      </div>

    </div>

  );
}