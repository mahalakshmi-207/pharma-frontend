import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/purchase.css";

function PurchaseEntry() {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({
    supplier_id: "",
    product_id: "",
    qty: "",
    cost_price: "",
    expiry_date: "",
  });
  const [message, setMessage] = useState("");

  useEffect(() => {
    API.get("/suppliers").then((res) => setSuppliers(res.data));
    API.get("/products").then((res) => setProducts(res.data));
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    API.post("/purchases", form)
      .then(() => {
        setMessage("✅ Purchase recorded and stock updated");
        setForm({ supplier_id: "", product_id: "", qty: "", cost_price: "", expiry_date: "" });
      })
      .catch(() => setMessage("❌ Failed to record purchase"));
  };

  return (
    <div className="purchase-entry">
      <h2>📦 Supplier Purchase Entry</h2>
      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <div className="row g-3">
          <div className="col-md-4">
            <select name="supplier_id" value={form.supplier_id} onChange={handleChange} className="form-select" required>
              <option value="">Select Supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-4">
            <select name="product_id" value={form.product_id} onChange={handleChange} className="form-select" required>
              <option value="">Select Product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="col-md-2">
            <input type="number" name="qty" value={form.qty} onChange={handleChange} className="form-control" placeholder="Qty" required />
          </div>
          <div className="col-md-2">
            <input type="number" step="0.01" name="cost_price" value={form.cost_price} onChange={handleChange} className="form-control" placeholder="Cost ₹" required />
          </div>
          <div className="col-md-4">
            <input type="date" name="expiry_date" value={form.expiry_date} onChange={handleChange} className="form-control" required />
          </div>
        </div>
        <button type="submit" className="btn btn-success mt-3">Record Purchase</button>
      </form>
    </div>
  );
}

export default PurchaseEntry;