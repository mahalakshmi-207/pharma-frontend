import { useEffect, useState } from "react";
import API from "../api/axios";
import "../styles/dashboard.css";
import "../styles/sidebar.css";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";
import SupplierSummary from "../components/SupplierSummary";
import RecentPurchases from "../components/RecentPurchase";

function Dashboard() {
  const [sales, setSales] = useState([]);
  const [salesToday, setSalesToday] = useState(0);
  const [weeklySales, setWeeklySales] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [sendingSMS, setSendingSMS] = useState(false);

  const fetchSales = () => {
    API.get("/sales")
      .then((res) => {
        setSales(res.data);

        const today = new Date().toISOString().slice(0, 10);
        const todaySales = res.data.filter((s) => s.date?.startsWith(today));
        const totalToday = todaySales.reduce((sum, s) => sum + Number(s.total || 0), 0);
        setSalesToday(totalToday);

        const last7 = res.data.filter((s) => {
          const saleDate = new Date(s.date);
          const now = new Date();
          return (now - saleDate) / (1000 * 60 * 60 * 24) <= 7;
        });

        const dailyTotals = {};
        last7.forEach((s) => {
          const day = s.date.slice(0, 10);
          dailyTotals[day] = (dailyTotals[day] || 0) + Number(s.total || 0);
        });

        const sorted = Object.entries(dailyTotals)
          .sort(([a], [b]) => new Date(a) - new Date(b))
          .map(([date, total]) => ({ date, total }));

        setWeeklySales(sorted);
      })
      .catch((err) => console.error("❌ Failed to fetch sales:", err));
  };

  const fetchAlerts = () => {
    API.get("/products")
      .then((res) => {
        const products = res.data;
        const today = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(today.getDate() + 30);

        const alertsList = [];

        products.forEach((p) => {
          if (p.stock < 10) {
            alertsList.push(`🟠 Low stock: ${p.name} (${p.stock})`);
          }
          if (p.expiryDate) {
            const expiry = new Date(p.expiryDate);
            if (expiry < today) {
              alertsList.push(`🔴 Expired: ${p.name} (${expiry.toLocaleDateString("en-IN")})`);
            } else if (expiry >= today && expiry <= nextMonth) {
              alertsList.push(`🟡 Expiring soon: ${p.name} (${expiry.toLocaleDateString("en-IN")})`);
            }
          }
        });

        setAlerts(alertsList);
      })
      .catch((err) => console.error("❌ Failed to fetch alerts:", err));
  };

  const handleSendSMS = () => {
  setSendingSMS(true);
  API.get("/sms/low-stock")
    .then(() => alert("✅ SMS alert sent"))
    .catch((err) => {
      if (err.response?.status === 429) {
        alert("⚠️ SMS quota exceeded — try again tomorrow");
      } else {
        alert("❌ Failed to send SMS");
      }
    })
    .finally(() => setSendingSMS(false));
};

  useEffect(() => {
    fetchSales();
    fetchAlerts();

    API.get("/sms/low-stock")
      .then(() => console.log("✅ SMS auto-sent"))
      .catch(() => console.warn("❌ SMS auto-send failed"));

    // Optional expiry SMS
    API.get("/sms/expiry-alerts")
     .then(() => console.log("✅ Expiry SMS sent"))
       .catch(() => console.warn("❌ Expiry SMS failed"));
  }, []);

  const totalSales = sales.reduce((sum, s) => sum + Number(s.total || 0), 0);

  return (
    <div className="dashboard-container">
      <Sidebar />
      <div className="main-content">
        <Header />
        <div className="content">
          <h2 className="mb-4">Dashboard Overview</h2>

          {alerts.length > 0 && (
            <div className="alert alert-warning p-2 mb-3 rounded">
              <marquee behavior="scroll" direction="left">
                {alerts.join(" | ")}
              </marquee>
            </div>
          )}

          <div className="text-end mb-3">
            <button className="btn btn-danger" onClick={handleSendSMS} disabled={sendingSMS}>
              {sendingSMS ? "Sending..." : "📲 Send SMS Alert"}
            </button>
          </div>

          <div className="alert alert-success text-center">
            You've helped patients today with ₹{salesToday.toFixed(2)} in total sales — keep going!
          </div>

          <div className="dashboard-cards mb-4">
            <div className="card summary-card bg-primary text-white">
              <h4>Total Sales</h4>
              <p>₹ {totalSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
              <button className="btn btn-light btn-sm mt-2" onClick={fetchSales}>
                🔄 Refresh
              </button>
            </div>
          </div>

          <div className="card mb-4">
            <div className="card-body">
              <h5 className="card-title">Weekly Sales Trend</h5>
              <ul className="list-group">
                {weeklySales.map((day) => (
                  <li key={day.date} className="list-group-item d-flex justify-content-between">
                    <span>{day.date}</span>
                    <strong>₹ {day.total.toFixed(2)}</strong>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* ✅ Supplier Summary Widget */}
          <SupplierSummary />

          {/* ✅ Recent Purchases Widget */}
          <RecentPurchases />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;