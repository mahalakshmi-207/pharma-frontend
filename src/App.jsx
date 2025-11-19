import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import POS from "./pages/POS";
import Transactions from "./pages/Transactions";
import Alerts from "./pages/Alerts";
import Categories from "./pages/Categories";
import AddProduct from "./pages/AddProduct";
import Return from "./pages/Return";

// ✅ Supplier Module Pages
import Suppliers from "./pages/Suppliers";
import PurchaseEntry from "./pages/PurchaseEntry";
import SupplierLedger from "./pages/SupplierLedger";

// Auth Guard
import ProtectedRoute from "./components/ProtectedRoute";

// Context
import { ProductProvider } from "./context/ProductContext";
import { SalesProvider } from "./context/SalesContext";

function App() {
  return (
    <ProductProvider>
      <SalesProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/products"
              element={
                <ProtectedRoute>
                  <Products />
                </ProtectedRoute>
              }
            />
            <Route
              path="/categories"
              element={
                <ProtectedRoute>
                  <Categories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/pos"
              element={
                <ProtectedRoute>
                  <POS />
                </ProtectedRoute>
              }
            />
            <Route
              path="/transactions"
              element={
                <ProtectedRoute>
                  <Transactions />
                </ProtectedRoute>
              }
            />
            <Route
              path="/alerts"
              element={
                <ProtectedRoute>
                  <Alerts />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-product"
              element={
                <ProtectedRoute>
                  <AddProduct />
                </ProtectedRoute>
              }
            />
            <Route
              path="/return"
              element={
                <ProtectedRoute>
                  <Return />
                </ProtectedRoute>
              }
            />

          
            {/* ✅ Supplier Module Routes — Admin Only */}
<Route
  path="/suppliers"
  element={
    <ProtectedRoute requiredRole="admin">
      <Suppliers />
    </ProtectedRoute>
  }
/>
<Route
  path="/purchase-entry"
  element={
    <ProtectedRoute requiredRole="admin">
      <PurchaseEntry />
    </ProtectedRoute>
  }
/>
<Route
  path="/supplier-ledger"
  element={
    <ProtectedRoute requiredRole="admin">
      <SupplierLedger />
    </ProtectedRoute>
  }
/>
             

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/login" />} />
          </Routes>
        </Router>
      </SalesProvider>
    </ProductProvider>
  );
}

export default App;