import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api/admin";

function SortButton({ label, field, sort, onSort }) {
  const active = sort.field === field;
  return (
    <button
      onClick={() => onSort(field)}
      className={`text-xs font-medium px-2 py-1 rounded border transition ${
        active ? "border-orange-500 text-orange-500" : "border-gray-300 text-gray-500 hover:border-orange-400"
      }`}
    >
      {label} {active ? (sort.dir === "asc" ? "↑" : "↓") : "↕"}
    </button>
  );
}

export default function AdminStores() {
  const [allStores, setAllStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState({ name: "", email: "", address: "" });
  const [sort, setSort] = useState({ field: null, dir: "asc" });

  const fetchStores = async () => {
    try {
      const { data } = await axios.get(`${API}/stores`, { withCredentials: true });
      setAllStores(data);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStores(); }, []);

  const handleSort = (field) => {
    setSort(sort.field === field
      ? { field, dir: sort.dir === "asc" ? "desc" : "asc" }
      : { field, dir: "asc" }
    );
  };

  const stores = allStores
    .filter((s) =>
      s.name.toLowerCase().includes(filter.name.toLowerCase()) &&
      s.email.toLowerCase().includes(filter.email.toLowerCase()) &&
      s.address.toLowerCase().includes(filter.address.toLowerCase())
    )
    .sort((a, b) => {
      if (!sort.field) return 0;
      const valA = (a[sort.field] ?? "").toString().toLowerCase();
      const valB = (b[sort.field] ?? "").toString().toLowerCase();
      return sort.dir === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
    });

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-black">Stores</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          Add Store
        </button>
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      {!loading && (
        <>
          <div className="flex gap-3 mb-3">
            <input
              placeholder="Filter by name"
              value={filter.name}
              onChange={(e) => setFilter({ ...filter, name: e.target.value })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
            />
            <input
              placeholder="Filter by email"
              value={filter.email}
              onChange={(e) => setFilter({ ...filter, email: e.target.value })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
            />
            <input
              placeholder="Filter by address"
              value={filter.address}
              onChange={(e) => setFilter({ ...filter, address: e.target.value })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
            />
          </div>
          <div className="flex gap-2 mb-4">
            <SortButton label="Name" field="name" sort={sort} onSort={handleSort} />
            <SortButton label="Email" field="email" sort={sort} onSort={handleSort} />
            <SortButton label="Address" field="address" sort={sort} onSort={handleSort} />
          </div>
          <div className="flex flex-col gap-3">
            {stores.length === 0 && <p className="text-sm text-gray-400">No stores found.</p>}
            {stores.map((store) => <StoreRow key={store.id} store={store} />)}
          </div>
        </>
      )}

      {showModal && (
        <AddStoreModal
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchStores(); }}
        />
      )}
    </div>
  );
}

function StoreRow({ store }) {
  return (
    <div className="border border-gray-200 rounded-xl px-5 py-4 flex items-center justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-semibold text-black">{store.name}</p>
        <p className="text-xs text-gray-500">{store.email}</p>
        <p className="text-xs text-gray-400">{store.address}</p>
        <p className="text-xs text-gray-500 mt-1">
          Owner: <span className="font-medium text-black">{store.owner.name}</span>
        </p>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-500">Avg Rating</p>
        <p className="text-xl font-bold text-black">{store.avgRating ?? "—"}</p>
      </div>
    </div>
  );
}

function AddStoreModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [owners, setOwners] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API}/users`, { withCredentials: true })
      .then(({ data }) => setOwners(data.filter((u) => u.role === "STORE_OWNER")))
      .catch(() => {});
  }, []);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post(`${API}/stores`, { ...form, ownerId: parseInt(form.ownerId) }, { withCredentials: true });
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-lg">
        <h2 className="text-lg font-semibold text-black mb-5">Add Store</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Store Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Min 20 characters" className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Store Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} rows={2} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition resize-none" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Owner</label>
            <select name="ownerId" value={form.ownerId} onChange={handleChange} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required>
              <option value="">Select a store owner</option>
              {owners.map((o) => <option key={o.id} value={o.id}>{o.name} — {o.email}</option>)}
            </select>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3 mt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2.5 rounded-lg text-sm transition">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-60">{loading ? "Adding..." : "Add Store"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
