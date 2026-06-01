import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/store-owner";

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${API}/dashboard`, { withCredentials: true })
      .then(({ data }) => setData(data))
      .catch((err) => setError(err.response?.data?.message || "Failed to load dashboard"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-gray-400">Loading...</p>;
  if (error) return <p className="text-sm text-red-500">{error}</p>;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-black mb-1">{data.storeName}</h1>
      <p className="text-sm text-gray-500 mb-6">{data.storeAddress}</p>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="border border-gray-200 rounded-xl p-6">
          <p className="text-sm text-gray-500 mb-1">Average Rating</p>
          <p className="text-3xl font-bold text-black">{data.avgRating ?? "—"}</p>
        </div>
        <div className="border border-gray-200 rounded-xl p-6">
          <p className="text-sm text-gray-500 mb-1">Total Ratings</p>
          <p className="text-3xl font-bold text-black">{data.totalRatings}</p>
        </div>
      </div>

      {/* Raters list */}
      <h2 className="text-base font-semibold text-black mb-3">Users who rated your store</h2>

      {data.raters.length === 0 && (
        <p className="text-sm text-gray-400">No ratings submitted yet.</p>
      )}

      <div className="flex flex-col gap-2">
        {data.raters.map((r) => (
          <div key={r.id} className="border border-gray-200 rounded-xl px-5 py-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-black">{r.user.name}</p>
              <p className="text-xs text-gray-500">{r.user.email}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Rating</p>
              <p className="text-lg font-bold text-orange-500">{r.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
