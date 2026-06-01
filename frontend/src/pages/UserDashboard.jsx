import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

export default function UserDashboard() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratingModal, setRatingModal] = useState(null);
  const [search, setSearch] = useState({ name: "", address: "" });
  const [sort, setSort] = useState({ field: null, dir: "asc" });

  const fetchStores = async () => {
    try {
      const { data } = await axios.get(`${API}/stores`, { withCredentials: true });
      setStores(data);
    } catch (err) {
      setError("Failed to load stores.");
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

  const filtered = stores
    .filter((s) =>
      s.name.toLowerCase().includes(search.name.toLowerCase()) &&
      s.address.toLowerCase().includes(search.address.toLowerCase())
    )
    .sort((a, b) => {
      if (!sort.field) return 0;
      const valA = (a[sort.field] ?? "").toString().toLowerCase();
      const valB = (b[sort.field] ?? "").toString().toLowerCase();
      return sort.dir === "asc" ? valA.localeCompare(valB) : valB.localeCompare(valA);
    });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-black mb-6">Stores</h1>

      {loading && <p className="text-sm text-gray-400">Loading stores...</p>}
      {error && <p className="text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <>
          <div className="flex gap-3 mb-3">
            <input
              placeholder="Search by name"
              value={search.name}
              onChange={(e) => setSearch({ ...search, name: e.target.value })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
            />
            <input
              placeholder="Search by address"
              value={search.address}
              onChange={(e) => setSearch({ ...search, address: e.target.value })}
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-orange-500 transition"
            />
          </div>
          <div className="flex gap-2 mb-4">
            {["name", "address"].map((field) => (
              <button
                key={field}
                onClick={() => handleSort(field)}
                className={`text-xs font-medium px-2 py-1 rounded border transition ${
                  sort.field === field ? "border-orange-500 text-orange-500" : "border-gray-300 text-gray-500 hover:border-orange-400"
                }`}
              >
                {field.charAt(0).toUpperCase() + field.slice(1)}{" "}
                {sort.field === field ? (sort.dir === "asc" ? "↑" : "↓") : "↕"}
              </button>
            ))}
          </div>

          {filtered.length === 0 && <p className="text-sm text-gray-400">No stores found.</p>}

          <div className="flex flex-col gap-4">
            {filtered.map((store) => (
              <StoreCard
                key={store.id}
                store={store}
                onRate={() => setRatingModal({ store, mode: "submit" })}
                onEdit={() => setRatingModal({ store, mode: "edit" })}
              />
            ))}
          </div>
        </>
      )}

      {ratingModal && (
        <RatingModal
          store={ratingModal.store}
          mode={ratingModal.mode}
          onClose={() => setRatingModal(null)}
          onSuccess={() => {
            setRatingModal(null);
            fetchStores();
          }}
        />
      )}
    </div>
  );
}

function StoreCard({ store, onRate, onEdit }) {
  return (
    <div className="border border-gray-200 rounded-xl p-5 flex items-center justify-between">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-black">{store.name}</h2>
        <p className="text-sm text-gray-500">{store.address}</p>
        <div className="flex items-center gap-4 mt-1">
          <span className="text-sm text-gray-600">
            Overall: <span className="font-medium text-black">{store.overallRating ?? "No ratings yet"}</span>
          </span>
          <span className="text-sm text-gray-600">
            Your rating: <span className="font-medium text-black">{store.userRating ?? "—"}</span>
          </span>
        </div>
      </div>

      <div>
        {store.userRating === null ? (
          <button
            onClick={onRate}
            className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Rate
          </button>
        ) : (
          <button
            onClick={onEdit}
            className="border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white text-sm font-medium px-4 py-2 rounded-lg transition"
          >
            Edit Rating
          </button>
        )}
      </div>
    </div>
  );
}

function RatingModal({ store, mode, onClose, onSuccess }) {
  const [value, setValue] = useState(mode === "edit" ? store.userRating : 0);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (value < 1 || value > 5) return setError("Please select a rating between 1 and 5.");
    setLoading(true);
    setError("");
    try {
      if (mode === "submit") {
        await axios.post(
          `${API}/ratings`,
          { storeId: store.id, value },
          { withCredentials: true }
        );
      } else {
        await axios.put(
          `${API}/ratings/${store.userRatingId}`,
          { value },
          { withCredentials: true }
        );
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-lg">
        <h2 className="text-lg font-semibold text-black mb-1">
          {mode === "submit" ? "Submit Rating" : "Edit Rating"}
        </h2>
        <p className="text-sm text-gray-500 mb-5">{store.name}</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Rating (1 - 5)</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setValue(star)}
                  className={`w-10 h-10 rounded-lg border text-sm font-semibold transition ${
                    value === star
                      ? "bg-orange-500 text-white border-orange-500"
                      : "border-gray-300 text-gray-600 hover:border-orange-400"
                  }`}
                >
                  {star}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="flex gap-3 mt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 border border-gray-300 text-gray-600 hover:bg-gray-50 font-medium py-2.5 rounded-lg text-sm transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition disabled:opacity-60"
            >
              {loading ? "Saving..." : mode === "submit" ? "Submit" : "Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
