import api from "../services/api";

// Fetch current subscription from backend
export const fetchActivePlan = async () => {
  try {
    const res = await api.get("/hospital/subscription");
    return res.data.subscription || null;
  } catch {
    return null;
  }
};

// Check if a subscription object is expired
export const isSubExpired = (sub) => {
  if (!sub || !sub.endDate) return true;
  return new Date() > new Date(sub.endDate);
};
