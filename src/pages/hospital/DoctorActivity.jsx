import { useState, useEffect } from "react";
import api from "../../services/api";
import "./DoctorActivity.css";

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];

function getMonthStr(year, month) {
  return `${year}-${String(month + 1).padStart(2, "0")}`;
}

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfWeek(year, month) {
  return new Date(year, month, 1).getDay(); // 0=Sun
}

// Assign a consistent color per doctor
const DOCTOR_COLORS = [
  "#6366f1", "#22c55e", "#f59e0b", "#ef4444", "#3b82f6",
  "#ec4899", "#14b8a6", "#a855f7", "#f97316", "#06b6d4",
];

export default function DoctorActivity() {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [calendar, setCalendar] = useState({});
  const [doctors, setDoctors] = useState([]);
  const [activeDoctors, setActiveDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const monthStr = getMonthStr(year, month);
      const [calRes, activeRes] = await Promise.allSettled([
        api.get(`/doctor-activity/calendar?month=${monthStr}`),
        api.get("/doctor-activity/active-now"),
      ]);

      if (calRes.status === "fulfilled") {
        setCalendar(calRes.value.data.calendar || {});
        setDoctors(calRes.value.data.doctors || []);
      }
      if (activeRes.status === "fulfilled") {
        setActiveDoctors(activeRes.value.data.data || []);
      }
    } catch (err) {
      console.warn("Fetch doctor activity failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [year, month]);

  // Auto-refresh active doctors every 30 seconds
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await api.get("/doctor-activity/active-now");
        setActiveDoctors(res.data?.data || []);
      } catch {}
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const prevMonth = () => {
    if (month === 0) { setMonth(11); setYear(year - 1); }
    else setMonth(month - 1);
  };

  const nextMonth = () => {
    if (month === 11) { setMonth(0); setYear(year + 1); }
    else setMonth(month + 1);
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfWeek(year, month);
  const todayStr = today.toISOString().split("T")[0];

  // Build doctor color map
  const colorMap = {};
  doctors.forEach((d, i) => {
    colorMap[d._id] = DOCTOR_COLORS[i % DOCTOR_COLORS.length];
  });

  // Build calendar grid cells
  const cells = [];
  for (let i = 0; i < firstDay; i++) cells.push(null); // empty before 1st
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const getDateStr = (day) => `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const getDayDoctors = (day) => {
    if (!day) return [];
    const entries = calendar[getDateStr(day)] || [];
    // Sort reverse chronological — latest activity first
    return [...entries].sort((a, b) => new Date(b.activeAt) - new Date(a.activeAt));
  };

  const selectedDayData = selectedDay ? getDayDoctors(selectedDay) : [];

  return (
    <div className="da-wrapper">
      {/* Header */}
      <div className="da-header">
        <div>
          <h2>Doctor Activity</h2>
          <p className="da-sub">Monthly calendar view of doctor attendance</p>
        </div>
        <button className="da-refresh-btn" onClick={fetchData} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* Active Now Banner */}
      {activeDoctors.length > 0 && (
        <div className="da-active-banner">
          <span className="da-pulse" />
          <strong>{activeDoctors.length} Doctor{activeDoctors.length > 1 ? "s" : ""} Active Now</strong>
          <div className="da-active-list">
            {activeDoctors.map((d, i) => (
              <span key={i} className="da-active-chip" style={{ borderColor: colorMap[d.doctorId] || "#6366f1" }}>
                {d.doctorName} <small>({d.activeSince})</small>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Month Navigator */}
      <div className="da-month-nav">
        <button onClick={prevMonth}>&larr;</button>
        <h3>{MONTH_NAMES[month]} {year}</h3>
        <button onClick={nextMonth}>&rarr;</button>
      </div>

      {/* Doctor Legend */}
      {doctors.length > 0 && (
        <div className="da-legend">
          {doctors.map((d) => (
            <div key={d._id} className="da-legend-item">
              <span className="da-legend-dot" style={{ background: colorMap[d._id] }} />
              <span>{d.name}</span>
              <small>{d.specialization}</small>
            </div>
          ))}
        </div>
      )}

      {/* Calendar Grid */}
      <div className="da-calendar">
        <div className="da-weekdays">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="da-weekday">{d}</div>
          ))}
        </div>

        <div className="da-grid">
          {cells.map((day, i) => {
            const dayDoctors = getDayDoctors(day);
            const isToday = day && getDateStr(day) === todayStr;
            const isSelected = day && day === selectedDay;
            const hasDoctors = dayDoctors.length > 0;

            return (
              <div
                key={i}
                className={`da-cell ${!day ? "da-cell-empty" : ""} ${isToday ? "da-cell-today" : ""} ${isSelected ? "da-cell-selected" : ""} ${hasDoctors ? "da-cell-has-data" : ""}`}
                onClick={() => day && setSelectedDay(day === selectedDay ? null : day)}
              >
                {day && (
                  <>
                    <span className="da-day-num">{day}</span>
                    {hasDoctors && (
                      <div className="da-dots">
                        {dayDoctors.slice(0, 5).map((d, j) => (
                          <span
                            key={j}
                            className={`da-dot ${d.isStillActive ? "da-dot-active" : ""}`}
                            style={{ background: colorMap[d.doctorId] || "#6366f1" }}
                            title={d.doctorName}
                          />
                        ))}
                        {dayDoctors.length > 5 && (
                          <span className="da-dot-more">+{dayDoctors.length - 5}</span>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Day Detail Panel */}
      {selectedDay && (
        <div className="da-detail">
          <div className="da-detail-header">
            <h3>{MONTH_NAMES[month]} {selectedDay}, {year}</h3>
            <button onClick={() => setSelectedDay(null)}>&times;</button>
          </div>

          {selectedDayData.length === 0 ? (
            <p className="da-no-data">No doctor activity on this day.</p>
          ) : (
            <div className="da-detail-list">
              {selectedDayData.map((d, i) => (
                <div key={i} className="da-detail-card" style={{ borderLeftColor: colorMap[d.doctorId] || "#6366f1" }}>
                  <div className="da-detail-name">
                    <strong>{d.doctorName}</strong>
                    <small>{d.specialization}</small>
                  </div>
                  <div className="da-detail-time">
                    <span>
                      {new Date(d.activeAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      {" - "}
                      {d.inactiveAt
                        ? new Date(d.inactiveAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                        : "Still Active"}
                    </span>
                    <span className="da-duration">
                      {d.isStillActive ? (
                        <span className="da-still-active">Active Now</span>
                      ) : (
                        `${d.durationMinutes} min`
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {!loading && doctors.length === 0 && (
        <div className="da-empty">
          <p>No doctor activity recorded this month.</p>
          <small>Doctors will appear here when they use the "Go Active" button.</small>
        </div>
      )}
    </div>
  );
}
