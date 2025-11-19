import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/form.css";
import API from "../api/axios"
function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async(e) => {
    e.preventDefault();
 try {
  const res = await API.post("/auth/register", form);
  if (res.data.token) {
    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify({
  name: res.data.name,
  email: res.data.email,
  role: res.data.role || "admin", // ✅ must be present
}));
    navigate("/dashboard");
  } else {
    setError("Registration failed");
  }
} catch (err) {
  if (err.response?.status === 409) {
    setError("Email already registered");
  } else {
    setError("Server error. Try again later.");
  }
}
};


  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-logo">
          <img
            src="https://png.pngtree.com/png-vector/20220707/ourmid/pngtree-pharmacy-logo-icon-vector-illustration-design-template-png-image_5655290.png"
            alt="Pharmacy POS Logo"
          />
        </div>

        <h2>Register Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group mb-3">
            <label>Name</label>
            <input
              type="text"
              name="name"
              className="form-control"
              placeholder="Enter full name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group mb-3">
            <label>Email</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="Enter email"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group mb-3">
            <label>Password</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="Enter password"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>
          {error && <div className="alert alert-danger">{error}</div>}
          <button type="submit" className="btn btn-success w-100">
            Register
          </button>
          <p className="mt-3 text-center">
            Already have an account? <a href="/login">Login</a>
          </p>
        </form>
      </div>
    </div>
  );
}

export default Register;