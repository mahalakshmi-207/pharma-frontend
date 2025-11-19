import React, { useEffect, useState } from "react";
import API from "../api/axios";

function SupplierSummary() {
  const [summary, setSummary] = useState({
    totalSuppliers: 0,
    totalPurchases: 0,
    topSupplier: "",
  });

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await API.get("/dashboard/supplier-summary");
        console.log("📊 Supplier summary:", res.data);
        setSummary({
          totalSuppliers: res.data.totalSuppliers || 0,
          totalPurchases: Number(res.data.totalPurchases || 0),
          topSupplier: res.data.topSupplier || "N/A",
        });
      } catch (err) {
        console.error("❌ Summary fetch error:", err.message);
      }
    };

    fetchSummary();
  }, []);

  return (
    <div className="card p-3 mb-4">
      <h5>📊 Supplier Overview</h5>
      <ul className="list-group list-group-flush">
        <li className="list-group-item">
          Total Suppliers: {summary.totalSuppliers}
        </li>
        <li className="list-group-item">
          Total Purchases: ₹{summary.totalPurchases.toFixed(2)}
        </li>
        <li className="list-group-item">
          Top Supplier: {summary.topSupplier}
        </li>
      </ul>
    </div>
  );
}

export default SupplierSummary;