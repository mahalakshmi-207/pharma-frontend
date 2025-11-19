import { useState, useEffect } from "react";
import "../styles/transactions.css";
import API from "../api/axios";

function Transactions() {
  const [sales, setSales] = useState([]);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [selectedSale, setSelectedSale] = useState(null);
  const [reminderWindow, setReminderWindow] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
useEffect(() => {
  console.log("🔍 useEffect triggered");

  API.get("/sales")
    .then((res) => {
      console.log("✅ API response received:", res.data);

      if (!Array.isArray(res.data)) {
        console.warn("⚠️ Unexpected response format:", res.data);
        setError("Invalid sales data format");
        return;
      }
      const parsed = res.data.map((s) => {
  const customer = {
    name: s.customer_name || "Unknown",
    phone: s.customer_phone || "",
  };
  const items = Array.isArray(s.items) ? s.items : [];
  return { ...s, customer, items };
});
      
      setSales(parsed);
    })
    .catch((err) => {
      console.error("❌ API error:", err.response?.data || err.message);
      setError("Failed to fetch sales");
    })
    .finally(() => {
      console.log("⏹️ Loading complete");
      setLoading(false);
    });
}, []);
  const formatCurrency = (num) => `₹ ${Number(num || 0).toFixed(2)}`;
  const formatDate = (d) =>
    new Date(d).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });

  const filterSales = (sale) => {
    const saleDate = new Date(sale.date);
    const now = new Date();

    if (filter === "today") return saleDate.toDateString() === now.toDateString();
    if (filter === "week") {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay());
      return saleDate >= weekStart;
    }
    if (filter === "month")
      return saleDate.getMonth() === now.getMonth() &&
             saleDate.getFullYear() === now.getFullYear();

    return true;
  };

  const filteredSales = sales
    .filter(filterSales)
    .filter((s) => {
      const productMatch = s.items?.some(
        (i) => typeof i.name === "string" && i.name.toLowerCase().includes(search.toLowerCase())
      );
      const customerMatch =
        s.customer &&
        ((s.customer.name?.toLowerCase().includes(search.toLowerCase())) ||
         s.customer.phone?.includes(search));
      return productMatch || customerMatch;
    });

  const totalRevenue = filteredSales.reduce((sum, s) => sum + Number(s.total || 0), 0);

  const repeatMap = {};
  sales.forEach((s) => {
    const key = s.customer?.phone;
    if (key) repeatMap[key] = (repeatMap[key] || 0) + 1;
  });

  const followUps = sales.reduce((acc, s) => {
    const key = s.customer?.phone;
    if (!key) return acc;
    const existing = acc[key];
    if (!existing || new Date(s.date) > new Date(existing.date)) {
      acc[key] = s;
    }
    return acc;
  }, {});

  const reminders = Object.values(followUps).filter((s) => {
    const daysSince = (new Date() - new Date(s.date)) / (1000 * 60 * 60 * 24);
    return daysSince > reminderWindow;
  });

  if (loading) return <p className="text-center mt-3">Loading sales...</p>;
  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  return (
    <div className="transactions-container">
      <h2>Transactions</h2>

      {/* Filters */}
      <div className="filters">
        <input
          type="text"
          placeholder="Search product, patient name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All</option>
          <option value="today">Today</option>
          <option value="week">This Week</option>
          <option value="month">This Month</option>
        </select>
      </div>

      {/* Summary */}
      <div className="summary">
        <p>
          Showing <strong>{filteredSales.length}</strong> sales | Total Revenue:{" "}
          <strong>{formatCurrency(totalRevenue)}</strong>
        </p>
      </div>

      {/* Reminder Controls */}
      <div className="reminder-controls mb-2">
        <label>Reminder Window (days):</label>
        <input
          type="number"
          className="form-control"
          style={{ width: "100px", display: "inline-block", marginLeft: "10px" }}
          value={reminderWindow}
          onChange={(e) => setReminderWindow(Number(e.target.value))}
        />
      </div>

      {/* Follow-up Reminders */}
      {reminders.length > 0 && (
        <div className="reminders">
          <h5>🔔 Follow-Up Reminders</h5>
          <ul>
            {reminders.map((r, i) => (
              <li key={r.id || r.customer?.phone || i}>
                {r.customer?.name} ({r.customer?.phone}) — Last visit: {formatDate(r.date)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Transactions Table */}
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Date</th>
            <th>Items</th>
            <th>Patient Name</th>
            <th>Total (₹)</th>
            <th>Action</th>
          </tr>
        </thead>
        <tbody>
          {filteredSales.length > 0 ? (
            filteredSales.map((s, i) => (
              <tr key={s.id || s.date + i}>
                <td>{formatDate(s.date)}</td>
                <td>
                  {s.items.length > 0
                    ? s.items.map((i2, idx2) => i2.name || `Item ${idx2 + 1}`).join(", ")
                    : "No items"}
                </td>
                <td>{s.customer?.name || "Unknown"}</td>
                <td>{formatCurrency(s.total)}</td>
                <td>
                  <button
                    className="btn btn-sm btn-info"
                    onClick={() => setSelectedSale(s)}
                  >
                    View Receipt
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="5" className="text-center">No transactions found</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Receipt Modal */}
      {selectedSale && (
        <div className="receipt-modal" onClick={() => setSelectedSale(null)}>
          <div className="receipt" onClick={(e) => e.stopPropagation()}>
            <h4>🧾 Receipt</h4>
            <p>
              <strong>Patient:</strong> {selectedSale.customer?.name}{" "}
              {repeatMap[selectedSale.customer?.phone] > 1 && (
                <span className="badge bg-success">
                  Repeat Buyer ({repeatMap[selectedSale.customer?.phone]})
                </span>
              )}
            </p>
            <p><strong>Phone:</strong> {selectedSale.customer?.phone}</p>
            <p><strong>Date:</strong> {formatDate(selectedSale.date)}</p>
            <hr />
            <ul>
              {selectedSale.items.length > 0 ? (
                selectedSale.items.map((item, i) => (
                  <li key={item.product_id || item.name + i}>
                    {item.name || `Product #${item.product_id}`} × {item.qty} = {formatCurrency(item.price * item.qty)}
                  </li>
                ))
              ) : (
                <li>No items found</li>
              )}
            </ul>
            <hr />
            <p>Subtotal: {formatCurrency(selectedSale.subtotal)}</p>
            <p>Discount ({selectedSale.discount || 0}%): -{formatCurrency(selectedSale.discount_amount)}</p>
            <p>GST ({selectedSale.gst || 0}%): +{formatCurrency(selectedSale.gst_amount)}</p>
            <h5>Total: {formatCurrency(selectedSale.total)}</h5>
            <button className="btn btn-secondary mt-2" onClick={() => setSelectedSale(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;