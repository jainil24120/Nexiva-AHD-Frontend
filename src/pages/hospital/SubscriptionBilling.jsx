import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../styles/subscriptionBilling.css";

export default function SubscriptionBilling() {
  const [plans, setPlans] = useState([]);
  const [currentSub, setCurrentSub] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(null);

  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [plansRes, subRes] = await Promise.allSettled([
        api.get("/plans"),
        api.get("/hospital/subscription"),
      ]);

      if (plansRes.status === "fulfilled") {
        setPlans(plansRes.value.data.data || plansRes.value.data.plans || []);
      } else {
        console.warn("Plans fetch failed:", plansRes.reason?.response?.data?.message);
      }

      if (subRes.status === "fulfilled") {
        const sub = subRes.value.data.subscription || subRes.value.data.data || null;
        setCurrentSub(sub);
      }
    } catch (err) {
      setError("Failed to load billing data. Please refresh.");
      console.warn("Load subscription data failed:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleBuyPlan = async (plan) => {
    setBuying(plan._id);

    try {
      // Step 1: Create Razorpay order
      const { data } = await api.post("/subscription/create-order", {
        planId: plan._id,
      });

      const { order, key } = data;

      // Step 2: Open Razorpay checkout
      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        name: "Nexiva",
        description: `${plan.name} Plan Subscription`,
        order_id: order.id,
        handler: async (response) => {
          try {
            // Step 3: Verify payment on backend
            const verifyRes = await api.post("/subscription/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planId: plan._id,
            });

            if (verifyRes.data.success) {
              alert("Payment Successful! Subscription activated.");
              setCurrentSub(verifyRes.data.subscription);
            }
          } catch (err) {
            alert("Payment verification failed. Please contact support.");
            console.error("Verify error:", err);
          }
          setBuying(null);
        },
        theme: { color: "#6366f1" },
        modal: {
          ondismiss: () => setBuying(null),
        },
      };

      // Lazy-load Razorpay SDK if not already loaded
      if (!window.Razorpay) {
        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = resolve;
          script.onerror = () => reject(new Error("Failed to load Razorpay"));
          document.head.appendChild(script);
        });
      }

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (response) => {
        alert("Payment failed. Please try again.");
        console.error("Payment failed:", response.error);
        setBuying(null);
      });
      rzp.open();
    } catch (err) {
      const msg = err.response?.data?.message || "Could not initiate payment. Please try again.";
      alert(msg);
      console.error("Order creation error:", msg, err);
      setBuying(null);
    }
  };

  if (loading) {
    return (
      <div className="subscription-wrapper">
        <div style={{ textAlign: "center", padding: "60px", color: "#6366f1" }}>Loading subscription plans...</div>
      </div>
    );
  }

  const isCurrentPlan = (plan) => {
    if (!currentSub || !currentSub.isActive) return false;
    return currentSub.plan?.toUpperCase() === plan.name?.toUpperCase();
  };

  return (
    <div className="subscription-wrapper">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Subscription & Billing</h2>
        <button onClick={loadData} style={{ padding: "8px 16px", borderRadius: 8, background: "rgba(30,200,232,0.15)", color: "#1ec8e8", border: "1px solid rgba(30,200,232,0.25)", cursor: "pointer", fontWeight: 600, fontSize: 13 }}>
          Refresh
        </button>
      </div>

      {error && (
        <div style={{ padding: "12px 16px", marginBottom: 16, borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.25)", color: "#f87171", fontSize: 13 }}>
          {error}
        </div>
      )}

      {/* CURRENT PLAN */}
      {currentSub && currentSub.isActive ? (
        <div className="subscription-current">
          <h3>Current Plan: {currentSub.plan}</h3>
          <p><b>Price:</b> INR {currentSub.price}</p>
          <p><b>Start Date:</b> {new Date(currentSub.startDate).toLocaleDateString()}</p>
          <p><b>Expiry Date:</b> {new Date(currentSub.endDate).toLocaleDateString()}</p>
          <p><b>Status:</b> {currentSub.paymentStatus}</p>
        </div>
      ) : (
        <div className="subscription-current">
          <h3>No Active Subscription</h3>
          <p>Please purchase a plan to unlock features.</p>
        </div>
      )}

      {/* PLAN CARDS FROM BACKEND */}
      <div className="subscription-grid">
        {plans.length === 0 && (
          <p style={{ gridColumn: "1/-1", textAlign: "center", color: "#94a3b8", padding: "30px" }}>
            No plans available. Contact admin.
          </p>
        )}

        {plans.map((plan) => {
          const active = isCurrentPlan(plan);
          const isBuying = buying === plan._id;

          return (
            <div key={plan._id} className={`subscription-card ${active ? "active-plan" : ""}`}>
              <h3>{plan.name}</h3>
              <p className="plan-price">INR {plan.price} <span>/ {plan.duration} days</span></p>

              <p>Max Doctors: {plan.features?.doctorsLimit || "-"}</p>
              <p>Max Patients: {plan.features?.patientsLimit || "-"}</p>
              <p>Store Access: {plan.features?.storeAccess ? "Yes" : "No"}</p>
              <p>Emergency Access: {plan.features?.emergencyAccess ? "Yes" : "No"}</p>

              <button
                className={`subscription-btn ${active ? "active-btn" : ""}`}
                disabled={active || isBuying}
                onClick={() => handleBuyPlan(plan)}
              >
                {active ? "Active Plan" : isBuying ? "Processing..." : "Buy Now"}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
