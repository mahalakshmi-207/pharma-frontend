import { useNavigate, NavLink } from "react-router-dom";
import "../styles/sidebar.css"; // optional styling

function Sidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <img
          src="https://png.pngtree.com/png-vector/20220707/ourmid/pngtree-pharmacy-logo-icon-vector-illustration-design-template-png-image_5655290.png"
          alt="PharmaPOS Logo"
          className="sidebar-logo"
        />
        <h4>Welcome, {user?.name}</h4>
        <p className="sidebar-email">{user?.email}</p>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/dashboard">📊 Dashboard</NavLink>
        <NavLink to="/products">💊 Products</NavLink>
        <NavLink to="/categories">📁 Categories</NavLink>
        <NavLink to="/pos">🧾 POS</NavLink>
        <NavLink to="/transactions">📂 Transactions</NavLink>
        <NavLink to="/alerts">⚠️ Alerts</NavLink>
        <NavLink to="/return">🔁 Returns</NavLink>

        {/* ✅ Supplier Module Links */}
        <NavLink to="/suppliers">🚚 Suppliers</NavLink>
        <NavLink to="/purchase-entry">📦 Purchase Entry</NavLink>
        <NavLink to="/supplier-ledger">📒 Supplier Ledger</NavLink>
      </nav>

      <button className="btn btn-danger mt-3 w-100" onClick={handleLogout}>
        🔓 Logout
      </button>
    </div>
  );
}

export default Sidebar;