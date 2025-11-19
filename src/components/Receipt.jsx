// src/components/Receipt.jsx
import React from "react";
import "../styles/receipt.css";

function Receipt({ sale, onClose }) {
  const handlePrint = () => {
    const printContent = document.getElementById("receipt-content").innerHTML;
    const w = window.open("", "", "width=300,height=600");
    w.document.write(printContent);
    w.document.close();
    w.print();
  };

  return (
    <div className="receipt-modal">
      <div className="receipt-box">
        <div id="receipt-content">
          <h4 className="text-center">🧾 PharmaPOS</h4>
          <p>Date: {sale.date}</p>
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {sale.items.map((i) => (
                <tr key={i.id}>
                  <td>{i.name}</td>
                  <td>{i.qty}</td>
                  <td>₹ {i.price * i.qty}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <h5 className="text-end">Grand Total: ₹ {sale.total}</h5>
          <p className="text-center">Thank you, Visit again! 🙏</p>
        </div>

        <div className="receipt-actions">
          <button className="btn btn-primary btn-sm me-2" onClick={handlePrint}>
            🖨️ Print
          </button>
          <button className="btn btn-secondary btn-sm" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default Receipt;
