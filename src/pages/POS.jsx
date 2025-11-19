import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ProductContext } from "../context/ProductContext";
import { SalesContext } from "../context/SalesContext";
import "../styles/pos.css";
import API from "../api/axios";

function POS() {
  const navigate = useNavigate();
  const { products, setProducts } = useContext(ProductContext);
  const { sales, refreshSales } = useContext(SalesContext);

  const [cart, setCart] = useState([]);
  const [customer, setCustomer] = useState({ name: "", phone: "" });
  const [discount, setDiscount] = useState(0);
  const [gst, setGst] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState(null);

  const categories = ["all", ...new Set(products.map((p) => p.category))];

  const filteredProducts = products.filter((p) => {
    const matchesSearch = (p.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === "all" || p.category === category;
    return matchesSearch && matchesCategory;
  });

  const addToCart = (product) => {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      setCart(cart.map((item) =>
        item.id === product.id ? { ...item, qty: item.qty + 1 } : item
      ));
    } else {
      setCart([...cart, { ...product, qty: 1 }]);
    }
  };

  const increaseQty = (id) => {
    setCart(cart.map((item) =>
      item.id === id ? { ...item, qty: item.qty + 1 } : item
    ));
  };

  const decreaseQty = (id) => {
    setCart(cart
      .map((item) =>
        item.id === id ? { ...item, qty: item.qty - 1 } : item
      )
      .filter((item) => item.qty > 0)
    );
  };

  const repeatCount = sales.filter(
    (s) => s.customer?.phone === customer.phone
  ).length;

  const repeatDiscount = repeatCount >= 2 ? 5 : 0;
  const effectiveDiscount = discount + repeatDiscount;

  const subtotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  const discountAmount = (subtotal * effectiveDiscount) / 100;
  const gstAmount = ((subtotal - discountAmount) * gst) / 100;
  const total = subtotal - discountAmount + gstAmount;

  const handleCheckout = async () => {
    if (!customer.name || !customer.phone) {
      alert("Please enter Patient Name and Phone Number before checkout!");
      return;
    }

    const newSale = {
      items: cart,
      subtotal,
      discount: effectiveDiscount,
      discountAmount,
      gst,
      gstAmount,
      total,
      customer,
      date: new Date().toISOString().slice(0, 19).replace("T", " "),
    };

    try {
      const res = await API.post("/sales", newSale);
      const saleId = res.data.saleId || Date.now(); // fallback if no ID returned

      setLastSale({ ...newSale, id: saleId });
      setShowReceipt(true);
      await refreshSales();

      const updatedProducts = products.map((p) => {
        const cartItem = cart.find((item) => item.id === p.id);
        return cartItem ? { ...p, stock: p.stock - cartItem.qty } : p;
      });
      setProducts(updatedProducts);

      await Promise.all(
        cart.map((item) =>
          API.put(`/products/${item.id}`, {
            name: item.name,
            price: item.price,
            stock: item.stock - item.qty,
            category: item.category,
          })
        )
      );

      setCart([]);
      setDiscount(0);
      setGst(0);
      setCustomer({ name: "", phone: "" });
    } catch (err) {
      console.error("❌ Checkout failed:", err.response?.data || err.message);
      alert("Something went wrong during checkout.");
    }
  };

  return (
    <div className="container mt-4">
      <h2>Billing (POS)</h2>
      <div className="row mt-3">
        <div className="col-md-7">
          <h4>Products</h4>
          <input
            type="text"
            className="form-control mb-2"
            placeholder="🔍 Search medicine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="mb-2">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm me-2 ${category === cat ? "btn-dark" : "btn-outline-dark"}`}
                onClick={() => setCategory(cat)}
              >
                {cat}
              </button>
            ))}
            <button className="btn btn-sm btn-success float-end" onClick={() => navigate("/add-product")}>
              ➕ Add Product
            </button>
          </div>
          <table className="table table-bordered">
            <thead>
              <tr>
                <th>Name</th>
                <th>Price (₹)</th>
                <th>Stock</th>
                <th>Add</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>
                    <td>{p.price}</td>
                    <td>{p.stock}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-primary"
                        onClick={() => addToCart(p)}
                        disabled={p.stock === 0}
                      >
                        ➕
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">No products available</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="col-md-5">
          <h4>Cart</h4>
          <div className="checkout-info mb-2">
            <input
              type="text"
              placeholder="Patient Name"
              value={customer.name}
              onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Phone Number"
              value={customer.phone}
              onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
              required
            />
          </div>

          <table className="table table-striped">
            <thead>
              <tr>
                <th>Name</th>
                <th>Qty</th>
                <th>Price (₹)</th>
                <th>Total (₹)</th>
              </tr>
            </thead>
            <tbody>
              {cart.length > 0 ? (
                cart.map((item) => (
                  <tr key={item.id}>
                    <td>{item.name}</td>
                    <td>
                      <button className="btn btn-sm btn-secondary me-1" onClick={() => decreaseQty(item.id)}>-</button>
                      {item.qty}
                      <button className="btn btn-sm btn-secondary ms-1" onClick={() => increaseQty(item.id)}>+</button>
                    </td>
                    <td>{item.price}</td>
                    <td>{(item.price * item.qty).toFixed(2)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="text-center">Cart is empty</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="d-flex gap-2 mb-2">
            <select className="form-select" value={discount} onChange={(e) => setDiscount(Number(e.target.value))}>
              <option value="0">Discount 0%</option>
              <option value="5">5%</option>
              <option value="10">10%</option>
              <option value="15">15%</option>
            </select>

            <select className="form-select" value={gst} onChange={(e) => setGst(Number(e.target.value))}>
              <option value="0">GST 0%</option>
              <option value="5">5%</option>
              <option value="12">12%</option>
              <option value="18">18%</option>
            </select>
          </div>

          <h5>Subtotal: ₹{subtotal.toFixed(2)}</h5>
          <h6>Discount ({effectiveDiscount}%): -₹{discountAmount.toFixed(2)}</h6>
                    <h6>GST: +₹{gstAmount.toFixed(2)}</h6>
          <h4>Total: ₹{total.toFixed(2)}</h4>

          <button
            className="btn btn-success mt-2"
            disabled={cart.length === 0}
            onClick={handleCheckout}
          >
            ✅ Checkout
          </button>
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && lastSale && (
        <div className="receipt-modal" onClick={() => setShowReceipt(false)}>
          <div className="receipt" onClick={(e) => e.stopPropagation()}>
            <img
              src="https://png.pngtree.com/png-vector/20220707/ourmid/pngtree-pharmacy-logo-icon-vector-illustration-design-template-png-image_5655290.png"
              alt="PharmaPOS Logo"
              className="receipt-logo"
            />
            <h3>🧾 PharmaPOS Receipt</h3>
            <p><strong>Patient:</strong> {lastSale.customer.name}</p>
            <p><strong>Phone:</strong> {lastSale.customer.phone}</p>
            <p><strong>Date:</strong> {lastSale.date}</p>
            {repeatCount > 1 && (
              <p className="text-success">
                🔁 Repeat Buyer ({repeatCount} purchases)
              </p>
            )}
            <hr />
            {lastSale.items.map((i, idx) => (
              <p key={idx}>
                {i.name} × {i.qty} = ₹ {(i.price * i.qty).toFixed(2)}
              </p>
            ))}
            <hr />
            <p>Subtotal: ₹ {lastSale.subtotal.toFixed(2)}</p>
            <p>Discount ({lastSale.discount}%): -₹ {lastSale.discountAmount.toFixed(2)}</p>
            <p>GST ({lastSale.gst}%): +₹ {lastSale.gstAmount.toFixed(2)}</p>
            <h4>Total: ₹ {lastSale.total.toFixed(2)}</h4>
            <hr />
            <p>✅ Thank you for choosing PharmaPOS!</p>
            <div className="receipt-actions">
              <button onClick={() => window.print()}>🖨️ Print</button>
              <button onClick={() => setShowReceipt(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default POS;