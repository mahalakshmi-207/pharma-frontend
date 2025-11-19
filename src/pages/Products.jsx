import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProductContext } from "../context/ProductContext";
import API from "../api/axios";
import "../styles/product.css";

function Products() {
  const { products, setProducts } = useContext(ProductContext);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({ name: "", price: "", stock: "" });
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;
  const navigate = useNavigate();
const handleDelete = async (id) => {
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
  const handleEdit = (product) => {
    setEditId(product.id);
    setEditData({ name: product.name, price: product.price, stock: product.stock });
  };

  const handleSave = async () => {
    try {
      const res = await API.put(`/products/${editId}`, {
        name: editData.name,
        price: Number(editData.price),
        stock: Number(editData.stock),
      });
      if (res.data?.message === "Product updated") {
        setProducts(products.map((p) => (p.id === editId ? { ...p, ...editData } : p)));
        setEditId(null);
        setEditData({ name: "", price: "", stock: "" });
      } else {
        alert("Update failed.");
      }
    } catch (err) {
      console.error("❌ Update error:", err.response?.data || err.message);
      alert("Failed to update product.");
    }
  };

  const filteredProducts = products
  .filter((p) => !p.isDeleted)
  .filter((p) => {
    const name = p.name || "";
    const matchesSearch = name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirst, indexOfLast);

  return (
    <div className="products-page">
      <h2>Products</h2>

      <div className="search-filter-container">
        <input
          type="text"
          placeholder="🔍 Search medicine..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="all">All Categories</option>
          <option value="Tablet">Tablet</option>
          <option value="Syrup">Syrup</option>
          <option value="Injection">Injection</option>
        </select>
        <button className="add-product-btn" onClick={() => navigate("/add-product")}>
          ➕ Add Product
        </button>
      </div>

      <table className="products-table table table-striped table-bordered">
        <thead className="table-dark">
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price (₹)</th>
            <th>Stock</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {currentProducts.length === 0 ? (
            <tr>
              <td colSpan="5" className="text-center">No products found</td>
            </tr>
          ) : (
            currentProducts.map((product) => (
              <tr key={product.id}>
                <td>
                  {editId === product.id ? (
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                    />
                  ) : (
                    product.name
                  )}
                </td>
                <td>{product.category}</td>
                <td>
                  {editId === product.id ? (
                    <input
                      type="number"
                      value={editData.price}
                      onChange={(e) => setEditData({ ...editData, price: e.target.value })}
                    />
                  ) : (
                    `₹ ${product.price}`
                  )}
                </td>
                <td className={product.stock <= 20 ? "low-stock" : ""}>
                  {editId === product.id ? (
                    <input
                      type="number"
                      value={editData.stock}
                      onChange={(e) => setEditData({ ...editData, stock: e.target.value })}
                    />
                  ) : (
                    product.stock
                  )}
                </td>
                <td>
                  {editId === product.id ? (
                    <>
                      <button className="btn btn-success btn-sm me-2" onClick={handleSave}>Save</button>
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-primary btn-sm me-2" onClick={() => handleEdit(product)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(product.id)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {totalPages > 1 && (
        <div className="pagination-container">
          <button disabled={currentPage === 1} onClick={() => setCurrentPage((prev) => prev - 1)}>⬅ Prev</button>
          <span>Page {currentPage} of {totalPages}</span>
          <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((prev) => prev + 1)}>Next ➡</button>
        </div>
      )}
    </div>
  );
}

export default Products;