// src/components/Header.jsx
import "../styles/header.css";

function Header() {
  return (
    <header className="header">
         
      <div className="header-actions">
        <span className="user">Admin</span>
        <button className="btn btn-sm btn-danger">Logout</button>
      </div>
    </header>
  );
}

export default Header;
