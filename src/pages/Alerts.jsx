import React, { useContext, useState, useMemo, useRef } from "react";
import { ProductContext } from "../context/ProductContext";
import API from "../api/axios";
import * as XLSX from "xlsx";

function Alerts() {
  const { products } = useContext(ProductContext);
  const [selectedId, setSelectedId] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [refreshFlag, setRefreshFlag] = useState(false);
  const toastRef = useRef(null);

  const today = new Date();
  const nextMonth = new Date();
  nextMonth.setDate(today.getDate() + 30);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stock < 10);
  }, [products, refreshFlag]);

  const expiringSoonProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.expiryDate) return false;
      const expiry = new Date(p.expiryDate);
      return expiry >= today && expiry <= nextMonth;
    });
  }, [products, refreshFlag]);

  const expiredProducts = useMemo(() => {
    return products.filter((p) => {
      if (!p.expiryDate) return false;
      const expiry = new Date(p.expiryDate);
      return expiry < today;
    });
  }, [products, refreshFlag]);

  const marqueeAlerts = [];
  lowStockProducts.forEach((p) =>
    marqueeAlerts.push(`🟠 Low stock: ${p.name} (${p.stock})`)
  );
  expiredProducts.forEach((p) =>
    marqueeAlerts.push(
      `🔴 Expired: ${p.name} (${new Date(p.expiryDate).toLocaleDateString("en-IN")})`
    )
  );
  expiringSoonProducts.forEach((p) =>
    marqueeAlerts.push(
      `🟡 Expiring soon: ${p.name} (${new Date(p.expiryDate).toLocaleDateString("en-IN")})`
    )
  );

  const handleExpiryUpdate = () => {
    if (!selectedId || !expiryDate) return;

    API.put("/products/expiry", {
      id: selectedId,
      expiry_date: expiryDate,
    })
      .then(() => {
        setSelectedId("");
        setExpiryDate("");
        setRefreshFlag((prev) => !prev);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
      })
      .catch((err) => {
        console.error("❌ Update failed:", err);
      });
  };

  const handleSendSMS = () => {
    API.get("/sms/all-alerts")
      .then(() => alert("✅ SMS alert sent"))
      .catch(() => alert("❌ Failed to send SMS"));
  };

  const exportTable = (tableId, filename) => {
    const table = document.getElementById(tableId);
    const wb = XLSX.utils.table_to_book(table);
    XLSX.writeFile(wb, `${filename}.xlsx`);
  };

  return (
    <div className="container mt-4">
      {marqueeAlerts.length > 0 && (
        <div className="alert alert-warning p-2 mb-3 rounded">
          <marquee behavior="scroll" direction="left">
            {marqueeAlerts.join(" | ")}
          </marquee>
        </div>
      )}

      <h2 className="mb-4 d-flex justify-content-between align-items-center">
        ⚠️ Alerts
        <button className="btn btn-danger" onClick={handleSendSMS}>
          📲 Send SMS Alert
        </button>
      </h2>

      {/* Low Stock */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <h4>📦 Low Stock Products</h4>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => exportTable("low-stock-table", "LowStock")}
          >
            Export to Excel
          </button>
        </div>
        {lowStockProducts.length > 0 ? (
          <table id="low-stock-table" className="table table-striped table-bordered">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Current Stock</th>
              </tr>
            </thead>
            <tbody>
              {lowStockProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td className="text-danger fw-bold">{p.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="alert alert-success">✅ All products have sufficient stock.</div>
        )}
      </div>

      {/* Expiring Soon */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <h4>⏳ Expiring Soon (within 30 days)</h4>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => exportTable("expiring-soon-table", "ExpiringSoon")}
          >
            Export to Excel
          </button>
        </div>
        {expiringSoonProducts.length > 0 ? (
          <table id="expiring-soon-table" className="table table-striped table-bordered">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Expiry Date</th>
              </tr>
            </thead>
            <tbody>
              {expiringSoonProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td className="text-warning fw-bold">
                    {new Date(p.expiryDate).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="alert alert-success">✅ No products expiring within 30 days.</div>
        )}
      </div>

      {/* Expired */}
      <div className="mb-4">
        <div className="d-flex justify-content-between align-items-center">
          <h4>❌ Already Expired Products</h4>
          <button
            className="btn btn-outline-secondary btn-sm"
            onClick={() => exportTable("expired-table", "Expired")}
          >
            Export to Excel
          </button>
        </div>
        {expiredProducts.length > 0 ? (
          <table id="expired-table" className="table table-striped table-bordered">
            <thead className="table-light">
              <tr>
                <th>Name</th>
                <th>Expiry Date</th>
              </tr>
            </thead>
            <tbody>
              {expiredProducts.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td className="text-danger fw-bold">
                    {new Date(p.expiryDate).toLocaleDateString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="alert alert-success">✅ No expired products.</div>
        )}
      </div>

      {/* Expiry Update Form */}
      <div className="card p-3 mb-4">
        <h5 className="mb-3">🛠️ Update Expiry Dates</h5>
        <div className="row g-2 align-items-center">
          <div className="col-md-4">
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="form-select"
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="form-control"
            />
          </div>

          <div className="col-md-4">
            <button className="btn btn-primary w-100" onClick={handleExpiryUpdate}>
              Update Expiry
            </button>
          </div>
        </div>
      </div>

      {/* Bootstrap Toast */}
      <div
        className={`toast-container position-fixed bottom-0 end-0 p-3`}
        style={{ zIndex: 9999 }}
      >
        <div
          ref={toastRef}
          className={`toast align-items-center text-bg-success ${showToast ? "show" : ""}`}
          role="alert"
        >
          <div className="d-flex">
            <div className="toast-body">✅ Expiry date updated successfully.</div>
            <button
              type="button"
              className="btn-close btn-close-white me-2 m-auto"
                          onClick={() => setShowToast(false)}
              aria-label="Close"
            ></button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Alerts;