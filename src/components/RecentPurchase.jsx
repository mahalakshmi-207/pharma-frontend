import React, { useEffect, useState } from "react";
import API from "../api/axios";

function RecentPurchase() {
  const [purchases, setPurchases] = useState([]);

  useEffect(() => {
    API.get("/dashboard/recent-purchases").then((res) => setPurchases(res.data));
  }, []);

  return (
    <div className="card p-3 mb-4">
      <h5>🕒 Recent Supplier Purchases</h5>
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>Date</th>
            <th>Supplier</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Cost ₹</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p) => (
            <tr key={p.id}>
              <td>{new Date(p.purchase_date).toLocaleDateString()}</td>
              <td>{p.supplier_name}</td>
              <td>{p.product_name}</td>
              <td>{p.qty}</td>
              <td>₹{p.cost_price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecentPurchase;