// src/context/SalesContext.jsx
import { createContext, useState, useEffect } from "react";
import API from "../api/axios";

export const SalesContext = createContext();

export function SalesProvider({ children }) {
  const [sales, setSales] = useState([]);

  useEffect(() => {
    API.get("/sales")
      .then((res) => setSales(res.data))
      .catch((err) => console.error("Failed to fetch sales:", err));
  }, []);

  const addSale = (sale) => {
    setSales((prev) => [...prev, sale]);
  };

  const refreshSales = async () => {
    try {
      const res = await API.get("/sales");
      setSales(res.data);
    } catch (err) {
      console.error("Failed to refresh sales:", err);
    }
  };

  return (
    <SalesContext.Provider value={{ sales, addSale, refreshSales }}>
      {children}
    </SalesContext.Provider>
  );
}