import React, { useContext } from "react";
import { ProductContext } from "../context/ProductContext";
import API from "../api/axios";
import "../styles/categories.css";

function Categories() {
  const { products, setProducts } = useContext(ProductContext);

  const handleDelete = async (id, name) => {
    const confirm = window.confirm(`Are you sure you want to delete "${name}"?`);
    if (!confirm) return;

    try {
      const res = await API.delete(`/products/${id}`);
      if (res.data?.success) {
        setProducts(products.filter((p) => p.id !== id));
      } else {
        alert("Product not found or already deleted.");
      }
    } catch (err) {
      console.error("❌ Delete error:", err.response?.data || err.message);
      alert("Failed to delete product.");
    }
  };

  const grouped = products.reduce((acc, product) => {
    const cat = product.category || "Uncategorized";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(product);
    return acc;
  }, {});

  return (
    <div className="categories-content">
      <h2>📂 Product Categories</h2>
      <p className="subtitle">Products grouped by category</p>

      {Object.entries(grouped).map(([category, items]) => (
        <div key={category} className="category-section">
          <h4>{category}</h4>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Expiry</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>₹{p.price}</td>
                  <td>{p.stock}</td>
                  <td>{new Date(p.expiryDate).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(p.id, p.name)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <hr />
        </div>
      ))}
    </div>
  );
}

export default Categories;