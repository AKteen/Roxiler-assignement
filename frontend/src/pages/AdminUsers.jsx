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

function applyFilterAndSort(list, filter, sort) {
  const filtered = list.filter((u) =>
    u.name.toLowerCase().includes(filter.name.toLowerCase()) &&
    u.email.toLowerCase().includes(filter.email.toLowerCase()) &&
    u.address.toLowerCase().includes(filter.address.toLowerCase())
  );
  if (!sort.field) return filtered;
  return [...filtered].sort((a, b) => {
    const valA = (a[sort.field] ?? "").toString().toLowerCase();
    const valB = (b[sort.field] ?? "").toString().toLowerCase();
    return sort.dir === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
  });
}

export default function AdminUsers() {
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [userFilter, setUserFilter] = useState({ name: "", email: "", address: "" });
  const [ownerFilter, setOwnerFilter] = useState({ name: "", email: "", address: "" });
  const [userSort, setUserSort] = useState({ field: null, dir: "asc" });
  const [ownerSort, setOwnerSort] = useState({ field: null, dir: "asc" });

  const fetchData = async () => {
    try {
      const { data } = await axios.get(`${API}/users`, { withCredentials: true });
      setAllUsers(data);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSort = (current, setter, field) => {
    setter(current.field === field
      ? { field, dir: current.dir === "asc" ? "desc" : "asc" }
      : { field, dir: "asc" }
    );
  };

  const users = applyFilterAndSort(allUsers.filter((u) => u.role === "USER"), userFilter, userSort);
  const owners = applyFilterAndSort(allUsers.filter((u) => u.role === "STORE_OWNER"), ownerFilter, ownerSort);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-black">Users</h1>
        <button
          onClick={() => setShowModal(true)}
          className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
        >
          Add User
        </button>
      </div>

      {loading && <p className="text-sm text-gray-400">Loading...</p>}

      {!loading && (
        <div className="grid grid-cols-2 gap-6">
          {/* Users */}
          <div>
            <h2 className="text-base font-semibold text-black mb-3">Users</h2>
            <div className="flex flex-col gap-2 mb-3">
              <input
                placeholder="Filter by name"
                value={userFilter.name}
                onChange={(e) => setUserFilter({ ...userFilter, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <input
                placeholder="Filter by email"
                value={userFilter.email}
                onChange={(e) => setUserFilter({ ...userFilter, email: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <input
                placeholder="Filter by address"
                value={userFilter.address}
                onChange={(e) => setUserFilter({ ...userFilter, address: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <div className="flex gap-2">
                <SortButton label="Name" field="name" sort={userSort} onSort={(f) => handleSort(userSort, setUserSort, f)} />
                <SortButton label="Email" field="email" sort={userSort} onSort={(f) => handleSort(userSort, setUserSort, f)} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {users.length === 0 && <p className="text-sm text-gray-400">No users found.</p>}
              {users.map((u) => <UserRow key={u.id} user={u} />)}
            </div>
          </div>

          {/* Store Owners */}
          <div>
            <h2 className="text-base font-semibold text-black mb-3">Store Owners</h2>
            <div className="flex flex-col gap-2 mb-3">
              <input
                placeholder="Filter by name"
                value={ownerFilter.name}
                onChange={(e) => setOwnerFilter({ ...ownerFilter, name: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <input
                placeholder="Filter by email"
                value={ownerFilter.email}
                onChange={(e) => setOwnerFilter({ ...ownerFilter, email: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <input
                placeholder="Filter by address"
                value={ownerFilter.address}
                onChange={(e) => setOwnerFilter({ ...ownerFilter, address: e.target.value })}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
              />
              <div className="flex gap-2">
                <SortButton label="Name" field="name" sort={ownerSort} onSort={(f) => handleSort(ownerSort, setOwnerSort, f)} />
                <SortButton label="Email" field="email" sort={ownerSort} onSort={(f) => handleSort(ownerSort, setOwnerSort, f)} />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {owners.length === 0 && <p className="text-sm text-gray-400">No store owners found.</p>}
              {owners.map((o) => <OwnerRow key={o.id} owner={o} />)}
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <AddUserModal
          onClose={() => setShowModal(false)}
          onSuccess={() => { setShowModal(false); fetchData(); }}
        />
      )}
    </div>
  );
}

function UserRow({ user }) {
  return (
    <div className="border border-gray-200 rounded-xl px-4 py-3">
      <p className="text-sm font-medium text-black">{user.name}</p>
      <p className="text-xs text-gray-500">{user.email}</p>
      <p className="text-xs text-gray-400 mt-0.5">{user.address}</p>
      <span className="text-xs font-medium text-orange-500 mt-1 inline-block">{user.role}</span>
    </div>
  );
}

function OwnerRow({ owner }) {
  return (
    <div className="border border-gray-200 rounded-xl px-4 py-3">
      <p className="text-sm font-medium text-black">{owner.name}</p>
      <p className="text-xs text-gray-500">{owner.email}</p>
      <p className="text-xs text-gray-400 mt-0.5">{owner.address}</p>
      <p className="text-xs text-gray-500 mt-1">
        Avg Rating: <span className="font-medium text-black">{owner.avgRating ?? "—"}</span>
      </p>
    </div>
  );
}

function AddUserModal({ onClose, onSuccess }) {
  const [form, setForm] = useState({ name: "", email: "", address: "", password: "", role: "USER" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({ ...form, [e.target.name]: e.target.value }); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await axios.post(`${API}/users`, form, { withCredentials: true });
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
        <h2 className="text-lg font-semibold text-black mb-5">Add User</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Name</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} placeholder="Min 20 characters" className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Email</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Address</label>
            <textarea name="address" value={form.address} onChange={handleChange} rows={2} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition resize-none" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Password</label>
            <input type="password" name="password" value={form.password} onChange={handleChange} placeholder="8-16 chars, uppercase & special char" className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition" required />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Role</label>
            <select name="role" value={form.role} onChange={handleChange} className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition">
              <option value="USER">User</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3 mt-1">
            <button type="button" onClick={onClose} className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2.5 rounded-lg text-sm transition">Cancel</button>
            <button type="submit" disabled={loading} className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-60">{loading ? "Adding..." : "Add User"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
