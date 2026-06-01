import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/admin";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API}/dashboard`, { withCredentials: true })
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold text-black mb-6">Dashboard</h1>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <KpiCard label="Total Users" value={stats.userCount} />
          <KpiCard label="Total Stores" value={stats.storeCount} />
          <KpiCard label="Total Ratings" value={stats.ratingCount} />
        </div>
      )}
    </div>
  );
}

function KpiCard({ label, value }) {
  return (
    <div className="border border-gray-200 rounded-xl p-6">
      <p className="text-sm text-gray-500 mb-1">{label}</p>
      <p className="text-3xl font-bold text-black">{value}</p>
    </div>
  );
}
