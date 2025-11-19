import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.jsx";
import "bootstrap/dist/css/bootstrap.min.css";
import { ProductProvider } from "./context/ProductContext"; // ✅ import provider

createRoot(document.getElementById("root")).render(
  <StrictMode>
    {/* ✅ Wrap App inside ProductProvider */}
    <ProductProvider>
      <App />
    </ProductProvider>
  </StrictMode>
);
