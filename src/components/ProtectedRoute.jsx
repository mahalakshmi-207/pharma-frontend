import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, requiredRole }) {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));
user.role=user.role||"admin";
  console.log("🔐 ProtectedRoute check:", {
    token,
    user,
    role: user?.role,
    requiredRole,
  });

  if (!token || !user) return <Navigate to="/login" />;

 if (requiredRole && user.role !== requiredRole) {
  alert(`Access denied: role mismatch → ${user.role}`);
  return <Navigate to="/dashboard" />;
}

  return children;
}

export default ProtectedRoute;