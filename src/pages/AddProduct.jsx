import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ProductContext } from "../context/ProductContext";
import "../styles/form.css"
function AddProduct() {
  const { addProduct } = useContext(ProductContext);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    category: "",
    stock: "",
    expiry: "",
    cost: "",
    price: "",
    sold: 0,
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const formattedProduct = {
      name: form.name,
      category: form.category,
      stock: parseInt(form.stock),
      cost: parseFloat(form.cost),
      price: parseFloat(form.price),
      sold: parseInt(form.sold),
      expiryDate: form.expiry, // backend expects this field
    };

    addProduct(formattedProduct);
    navigate("/products");
  };

  return (
    <div className="container mt-4">
      <h2>Add Product</h2>
      <form onSubmit={handleSubmit} className="mt-3">
        <div className="mb-3">
          <label className="form-label">Name</label>
          <input
            type="text"
            name="name"
            className="form-control"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Category</label>
          <input
            type="text"
            name="category"
            className="form-control"
            value={form.category}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Stock</label>
          <input
            type="number"
            name="stock"
            className="form-control"
            value={form.stock}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Expiry</label>
          <input
            type="date"
            name="expiry"
            className="form-control"
            value={form.expiry}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Cost Price</label>
          <input
            type="number"
            name="cost"
            className="form-control"
            value={form.cost}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Selling Price</label>
          <input
            type="number"
            name="price"
            className="form-control"
            value={form.price}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-success">
          Save Product
        </button>
      </form>
    </div>
  );
}

export default AddProduct;