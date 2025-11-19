import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/ledger.css";

function SupplierLedger() {
  const [suppliers, setSuppliers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [purchases, setPurchases] = useState([]);
  const [message, setMessage] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  useEffect(() => {
    API.get("/suppliers").then((res) => setSuppliers(res.data));
  }, []);

  useEffect(() => {
    if (selectedSupplier) {
      API.get("/purchases", {
        params: { supplier_id: selectedSupplier, from, to },
      })
        .then((res) => setPurchases(res.data))
        .catch(() => setMessage("❌ Failed to fetch purchases"));
    } else {
      setPurchases([]);
    }
  }, [selectedSupplier, from, to]);

  const totalAmount = purchases.reduce(
    (sum, p) => sum + (p.cost_price * p.qty),
    0
  );

  const exportToCSV = () => {
    const csv = [
      ["Date", "Product", "Qty", "Cost Price", "Expiry"],
      ...purchases.map((p) => [
        new Date(p.purchase_date).toLocaleDateString(),
        p.product_name,
        p.qty,
        p.cost_price,
        new Date(p.expiry_date).toLocaleDateString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "supplier_ledger.csv";
    a.click();
  };

  return (
    <div className="supplier-ledger">
      <h2>📒 Supplier Ledger</h2>

      <div className="mb-3">
        <select
          className="form-select"
          value={selectedSupplier}
          onChange={(e) => setSelectedSupplier(e.target.value)}
        >
          <option value="">Select Supplier</option>
          {suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div className="row g-2 mb-3">
        <div className="col-md-3">
          <input
            type="date"
            className="form-control"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <input
            type="date"
            className="form-control"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </div>
        <div className="col-md-3">
          <button className="btn btn-success w-100" onClick={exportToCSV}>
            ⬇️ Export CSV
          </button>
        </div>
      </div>

      {message && <div className="alert alert-info">{message}</div>}

      {purchases.length > 0 && (
        <>
          <p>
            <strong>Total Purchase:</strong> ₹{totalAmount.toFixed(2)}
          </p>

          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Cost Price</th>
                <th>Expiry</th>
              </tr>
            </thead>
            <tbody>
              {purchases.map((p) => (
                <tr key={p.id}>
                  <td>{new Date(p.purchase_date).toLocaleDateString()}</td>
                  <td>{p.product_name}</td>
                  <td>{p.qty}</td>
                  <td>₹{p.cost_price}</td>
                  <td>{new Date(p.expiry_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
}

export default SupplierLedger;