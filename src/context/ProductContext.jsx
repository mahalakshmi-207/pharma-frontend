// src/context/ProductContext.jsx
import { createContext, useState, useEffect } from "react";
import API from "../api/axios";

export const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);

  // ✅ Fetch products from backend
  useEffect(() => {
    API.get("/products")
      .then((res) => {
        console.log("📦 Products loaded:", res.data);
        setProducts(res.data);
      })
      .catch((err) => console.error("❌ Failed to fetch products:", err));
  }, []);

  // ✅ Add new product
  const addProduct = async (product) => {
    try {
      const res = await API.post("/products", product);
      setProducts((prev) => [...prev, { ...product, id: res.data.id }]);
    } catch (err) {
      console.error("❌ Failed to add product:", err);
    }
  };

  // ✅ Record sale and deduct stock
  const addSale = async (sale) => {
    try {
      await API.post("/sales", sale);
      setSales((prev) => [sale, ...prev]);
      await deductStock(sale.items);
    } catch (err) {
      console.error("❌ Sale failed:", err);
    }
  };

  // ✅ Deduct stock and preserve product fields
  const deductStock = async (items) => {
    const updated = await Promise.all(
      products.map(async (p) => {
        const sold = items.find((i) => i.id === p.id);
        if (sold) {
          const newStock = Math.max(0, p.stock - sold.qty);
          try {
            console.log("🛠 Updating stock for:", {
              id: p.id,
              name: p.name,
              price: p.price,
              stock: newStock,
              category: p.category,
            });

            await API.put(`/products/${p.id}`, {
              name: p.name,
              price: p.price,
              stock: newStock,
              category: p.category, // ✅ Ensure category is preserved
            });
          } catch (err) {
            console.error(`❌ Failed to update stock for product ${p.id}:`, err);
          }
          return { ...p, stock: newStock };
        }
        return p;
      })
    );
    setProducts(updated);
  };

  return (
    <ProductContext.Provider
      value={{ products, setProducts, sales, addProduct, addSale, deductStock }}
    >
      {children}
    </ProductContext.Provider>
  );
};