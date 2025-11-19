import React, { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/suppliers.css";

function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "", gst_number: "" });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = () => {
    API.get("/suppliers").then((res) => setSuppliers(res.data));
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const endpoint = editId ? `/suppliers/${editId}` : "/suppliers";
    const method = editId ? API.put : API.post;

    method(endpoint, form)
      .then(() => {
        setMessage(editId ? "✅ Supplier updated" : "✅ Supplier added");
        setForm({ name: "", phone: "", email: "", address: "", gst_number: "" });
        setEditId(null);
        fetchSuppliers();
      })
      .catch(() => setMessage("❌ Failed to save supplier"));
  };

  const handleEdit = (supplier) => {
    setEditId(supplier.id);
    setForm(supplier);
  };

  const handleDelete = (id) => {
    if (!window.confirm("Are you sure you want to delete this supplier?")) return;
    API.delete(`/suppliers/${id}`)
      .then(() => {
        setMessage("🗑️ Supplier deleted");
        fetchSuppliers();
      })
      .catch(() => setMessage("❌ Failed to delete supplier"));
  };

  return (
    <div className="suppliers-page">
      <h2>🚚 Supplier Management</h2>

      {message && <div className="alert alert-info">{message}</div>}

      <form onSubmit={handleSubmit} className="card p-3 mb-4">
        <h5>{editId ? "✏️ Edit Supplier" : "➕ Add Supplier"}</h5>
        <div className="row g-2">
          <div className="col-md-4">
            <input name="name" value={form.name} onChange={handleChange} className="form-control" placeholder="Name" required />
          </div>
          <div className="col-md-4">
            <input name="phone" value={form.phone} onChange={handleChange} className="form-control" placeholder="Phone" />
          </div>
          <div className="col-md-4">
            <input name="email" value={form.email} onChange={handleChange} className="form-control" placeholder="Email" />
          </div>
          <div className="col-md-6">
            <input name="gst_number" value={form.gst_number} onChange={handleChange} className="form-control" placeholder="GST Number" />
          </div>
          <div className="col-md-6">
            <input name="address" value={form.address} onChange={handleChange} className="form-control" placeholder="Address" />
          </div>
        </div>
        <button type="submit" className="btn btn-success mt-3">
          {editId ? "Update Supplier" : "Add Supplier"}
        </button>
      </form>

      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Name</th>
            <th>Phone</th>
            <th>Email</th>
            <th>GST</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {suppliers.map((s) => (
            <tr key={s.id}>
              <td>{s.name}</td>
              <td>{s.phone}</td>
              <td>{s.email}</td>
              <td>{s.gst_number}</td>
              <td>
                <button className="btn btn-sm btn-primary me-2" onClick={() => handleEdit(s)}>Edit</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(s.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Suppliers;