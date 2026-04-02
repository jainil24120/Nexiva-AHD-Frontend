import { useState, useEffect, useRef } from "react";
import api from "../../services/api";

import "../../styles/modal.css";
import "../../styles/store.css";

export default function Store() {
  const [subscription, setSubscription] = useState(null);
  const [subLoading, setSubLoading] = useState(true);
  const [storeItems, setStoreItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(25);

  const [form, setForm] = useState({
    name: "",
    category: "",
    quantity: "",
    costPrice: "",
    sellingPrice: "",
    expiry: "",
    batch: "",
  });

  const nameRef = useRef();
  const categoryRef = useRef();
  const quantityRef = useRef();
  const costRef = useRef();
  const sellRef = useRef();
  const expiryRef = useRef();
  const batchRef = useRef();

  // Fetch subscription status
  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/hospital/subscription");
        setSubscription(res.data.subscription || null);
      } catch {
        setSubscription(null);
      } finally {
        setSubLoading(false);
      }
    })();
  }, []);

  // Fetch inventory items
  useEffect(() => {
    if (subLoading) return;
    (async () => {
      try {
        const res = await api.get("/inventory/");
        const items = (res.data.data || []).map((item) => ({
          id: item._id,
          name: item.item_name || item.name || "",
          category: item.category || "",
          quantity: item.quantity || 0,
          costPrice: item.cost_per_unit || 0,
          sellingPrice: item.selling_price || 0,
          expiry: item.expiry_date ? item.expiry_date.split("T")[0] : "",
          batch: item.supplier_name || "",
        }));
        setStoreItems(items);
      } catch (err) {
        console.warn("Inventory load failed:", err);
        setStoreItems([]);
      }
    })();
  }, [subLoading]);

  const resetForm = () => {
    setForm({ name: "", category: "", quantity: "", costPrice: "", sellingPrice: "", expiry: "", batch: "" });
  };

  const isSubExpired = (sub) => {
    if (!sub || !sub.endDate) return true;
    return new Date() > new Date(sub.endDate);
  };

  const handleAddMedicine = async () => {
    if (!form.name || !form.category || !form.quantity || !form.costPrice || !form.sellingPrice || !form.expiry) {
      alert("Please fill all required fields.");
      return;
    }

    if (Number(form.quantity) <= 0) { alert("Quantity must be greater than 0."); return; }
    if (Number(form.costPrice) <= 0 || Number(form.sellingPrice) <= 0) { alert("Prices must be greater than 0."); return; }
    if (new Date(form.expiry) < new Date()) { alert("Expiry date cannot be in the past."); return; }

    try {
      const res = await api.post("/inventory/", {
        item_name: form.name,
        category: form.category,
        quantity: Number(form.quantity),
        unit: "pcs",
        expiry_date: form.expiry,
        supplier_name: form.batch || "",
        cost_per_unit: Number(form.costPrice),
      });

      const saved = res.data?.data;
      setStoreItems((prev) => [
        ...prev,
        {
          id: saved?._id || Date.now(),
          name: form.name,
          category: form.category,
          quantity: form.quantity,
          costPrice: form.costPrice,
          sellingPrice: form.sellingPrice,
          expiry: form.expiry,
          batch: form.batch,
        },
      ]);
      alert("Medicine added successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add medicine.");
    }

    resetForm();
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try {
      await api.delete(`/inventory/${id}`);
      setStoreItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete item.");
    }
  };

  const getStatus = (item) => {
    const today = new Date();
    const expiryDate = new Date(item.expiry);
    if (expiryDate < today) return <span className="status-expired">Expired</span>;
    if (Number(item.quantity) < 10) return <span className="status-low">Low Stock</span>;
    return <span className="status-available">Available</span>;
  };

  const handleEnter = (e, nextRef, isLast = false) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (isLast) handleAddMedicine();
      else nextRef?.current?.focus();
    }
  };

  const filteredItems = storeItems.filter(
    (item) =>
      item.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.batch?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentItems = filteredItems.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);

  // Loading state
  if (subLoading) {
    return <div style={{ padding: "40px", textAlign: "center", color: "#94a3b8" }}>Loading store...</div>;
  }

  // No subscription gate
  if (!subscription || !subscription.isActive || isSubExpired(subscription)) {
    return (
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <h3 style={{ color: "#f87171" }}>No Active Subscription</h3>
        <p style={{ color: "#64748b", marginTop: 8 }}>Please purchase a plan from the Billing page to access the Store.</p>
      </div>
    );
  }

  return (
    <div className="store-wrapper">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Store Inventory</h2>
        <button className="store-add-btn" onClick={() => { resetForm(); setShowModal(true); setTimeout(() => nameRef.current?.focus(), 100); }}>
          + Add Medicine
        </button>
      </div>

      {/* Search */}
      <div className="store-search-bar">
        <input
          type="text"
          placeholder="Search medicine, category or batch..."
          value={searchTerm}
          onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          className="store-search"
        />
      </div>

      {/* Table */}
      <div className="store-table-wrapper">
        <table className="store-table">
          <thead>
            <tr>
              <th>Sr No</th>
              <th>Name</th>
              <th>Category</th>
              <th>Qty</th>
              <th>Cost</th>
              <th>Selling</th>
              <th>Expiry</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {currentItems.length === 0 && (
              <tr><td colSpan="9" className="store-empty">No medicines added yet.</td></tr>
            )}
            {currentItems.map((item, index) => (
              <tr key={item.id}>
                <td>{indexOfFirst + index + 1}</td>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{item.quantity}</td>
                <td>{item.costPrice}</td>
                <td>{item.sellingPrice}</td>
                <td>{item.expiry}</td>
                <td>{getStatus(item)}</td>
                <td>
                  <button className="store-delete-btn" onClick={() => handleDelete(item.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <div className="rows-per-page">
          <label>Rows per page:</label>
          <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <button onClick={() => setCurrentPage((p) => p - 1)} disabled={currentPage === 1}>Prev</button>
        <span>Page {currentPage} of {totalPages || 1}</span>
        <button onClick={() => setCurrentPage((p) => p + 1)} disabled={currentPage >= totalPages}>Next</button>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-box store-modal">
            <h2>Add Medicine</h2>

            <input ref={nameRef} placeholder="Medicine Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} onKeyDown={(e) => handleEnter(e, categoryRef)} />

            <select className="store-select" ref={categoryRef} value={form.category || ""} onChange={(e) => setForm({ ...form, category: e.target.value })} onKeyDown={(e) => handleEnter(e, quantityRef)}>
              <option value="" disabled>Select Category</option>
              <option value="Tablet">Tablet</option>
              <option value="Injection">Injection</option>
              <option value="Capsule">Capsule</option>
              <option value="Syrup">Syrup</option>
              <option value="Cream">Cream</option>
              <option value="Drops">Drops</option>
              <option value="Powder">Powder</option>
              <option value="Other">Other</option>
            </select>

            <input ref={quantityRef} type="number" placeholder="Quantity" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} onKeyDown={(e) => handleEnter(e, costRef)} />

            <input ref={costRef} type="number" placeholder="Cost Price Per Unit" value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: e.target.value })} onKeyDown={(e) => handleEnter(e, sellRef)} />

            <input ref={sellRef} type="number" placeholder="Selling Price Per Unit" value={form.sellingPrice} onChange={(e) => setForm({ ...form, sellingPrice: e.target.value })} onKeyDown={(e) => handleEnter(e, expiryRef)} />

            <input ref={expiryRef} type="date" placeholder="Expiry Date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} onKeyDown={(e) => handleEnter(e, batchRef)} />

            <input ref={batchRef} placeholder="Batch No (optional)" value={form.batch} onChange={(e) => setForm({ ...form, batch: e.target.value })} onKeyDown={(e) => handleEnter(e, null, true)} />

            <button className="store-primary-btn" onClick={handleAddMedicine}>Add Medicine</button>
            <button className="store-cancel-btn" onClick={() => { resetForm(); setShowModal(false); }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
