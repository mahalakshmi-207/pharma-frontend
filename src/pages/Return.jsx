import React, { useState, useEffect } from "react";
import API from "../api/axios";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import "../styles/return.css";

function Return() {
  const [sales, setSales] = useState([]);
  const [selectedSale, setSelectedSale] = useState("");
  const [items, setItems] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");

  const [returns, setReturns] = useState([]);
  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  useEffect(() => {
    API.get("/sales").then((res) => setSales(res.data));
  }, []);

  useEffect(() => {
    if (selectedSale) {
      API.get(`/sales/${selectedSale}/items`).then((res) => setItems(res.data));
    } else {
      setItems([]);
    }
  }, [selectedSale]);

  useEffect(() => {
    fetchReturns();
  }, [customer, product, fromDate, toDate, page]);

  const fetchReturns = () => {
    API.get("/returns", {
      params: { customer, product, from: fromDate, to: toDate, page, limit },
    }).then((res) => setReturns(res.data));
  };

  const handleReturn = () => {
    if (!selectedSale || !selectedProduct || !quantity) {
      setMessage("⚠️ Please select sale, product, and quantity.");
      return;
    }

    API.post("/returns", {
      sale_id: selectedSale,
      product_id: selectedProduct,
      quantity: Number(quantity),
    })
      .then(() => {
        setMessage("✅ Return processed and stock updated.");
        setQuantity("");
        setSelectedProduct("");
        API.get(`/sales/${selectedSale}/items`).then((res) => setItems(res.data));
        fetchReturns();
      })
      .catch((err) => {
        console.error("Return failed:", err);
        setMessage("❌ Return failed.");
      });
  };

  const exportToCSV = () => {
    const csv = [
      ["Customer", "Phone", "Product", "Qty", "Date"],
      ...returns.map((r) => [
        r.customer_name,
        r.customer_phone,
        r.product_name,
        r.quantity,
        new Date(r.created_at).toLocaleString(),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "return_history.csv";
    a.click();
  };

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <div className="content">
          <h2 className="mb-4">🔁 Process Product Return</h2>

          <div className="row g-3 mb-3">
            <div className="col-md-4">
              <select className="form-select" value={selectedSale} onChange={(e) => setSelectedSale(e.target.value)}>
                <option value="">Select Sale</option>
                {sales.map((s) => (
                  <option key={s.id} value={s.id}>
                    Sale #{s.id} — ₹{s.total}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <select className="form-select" value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)}>
                <option value="">Select Product</option>
                {items.map((i) => (
                  <option key={i.product_id} value={i.product_id}>
                    {i.name} (Sold: {i.qty}, Returned: {i.returned_qty})
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-4">
              <input
                type="number"
                className="form-control"
                placeholder="Return Quantity"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleReturn}>
            Process Return
          </button>

          {message && <div className="mt-3 alert alert-info">{message}</div>}

          <hr className="my-5" />
          <h3 className="mb-3">📋 Return History</h3>

          <div className="row g-3 mb-3">
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Filter by customer"
                value={customer}
                onChange={(e) => setCustomer(e.target.value)}
              />
            </div>
            <div className="col-md-3">
              <input
                type="text"
                className="form-control"
                placeholder="Filter by product"
                value={product}
                onChange={(e) => setProduct(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <input
                type="date"
                className="form-control"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <input
                type="date"
                className="form-control"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
            <div className="col-md-2">
              <button className="btn btn-success w-100" onClick={exportToCSV}>
                ⬇️ Export to CSV
              </button>
            </div>
          </div>

          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Product</th>
                <th>Qty</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {returns.map((r, i) => (
                <tr key={i}>
                  <td>{r.customer_name}</td>
                  <td>{r.customer_phone}</td>
                  <td>{r.product_name}</td>
                  <td>{r.quantity}</td>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="d-flex justify-content-between">
            <button className="btn btn-outline-primary" disabled={page === 1} onClick={() => setPage(page - 1)}>
              ◀ Prev
            </button>
            <span>Page {page}</span>
            <button className="btn btn-outline-primary" onClick={() => setPage(page + 1)}>
              Next ▶
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Return;