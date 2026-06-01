import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";

export default function UserProfile() {
  const { auth } = useAuth();
  const [showResetModal, setShowResetModal] = useState(false);

  const initials = auth.name
    ? auth.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
    : "U";

  return (
    <div className="max-w-md">
      <h1 className="text-2xl font-semibold text-black mb-6">Profile</h1>

      <div className="border border-gray-200 rounded-2xl p-8 shadow-sm flex flex-col items-center gap-5">

        {/* Avatar */}
        <div className="w-20 h-20 rounded-full bg-orange-500 flex items-center justify-center text-white text-2xl font-bold">
          {initials}
        </div>

        {/* Info */}
        <div className="w-full flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Name</span>
            <span className="text-sm font-medium text-black">{auth.name || "—"}</span>
          </div>
          <div className="w-full h-px bg-gray-100" />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Email</span>
            <span className="text-sm font-medium text-black">{auth.email || "—"}</span>
          </div>
          <div className="w-full h-px bg-gray-100" />
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-gray-400 uppercase tracking-wide">Role</span>
            <span className="text-sm font-medium text-black capitalize">{auth.role?.toLowerCase().replace("_", " ") || "—"}</span>
          </div>
        </div>

        {/* Reset Password Button */}
        <button
          onClick={() => setShowResetModal(true)}
          className="w-full mt-2 border border-orange-500 text-orange-500 hover:bg-orange-500 hover:text-white font-semibold py-2.5 rounded-lg text-sm transition"
        >
          Reset Password
        </button>

      </div>

      {/* Reset Password Modal */}
      {showResetModal && (
        <ResetPasswordModal onClose={() => setShowResetModal(false)} />
      )}
    </div>
  );
}

function ResetPasswordModal({ onClose }) {
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      const { data } = await axios.put(
        "http://localhost:5000/api/auth/change-password",
        form,
        { withCredentials: true }
      );
      setSuccess(data.message);
      setForm({ currentPassword: "", newPassword: "" });
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-lg">
        <h2 className="text-lg font-semibold text-black mb-5">Reset Password</h2>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">Current Password</label>
            <input
              type="password"
              name="currentPassword"
              value={form.currentPassword}
              onChange={handleChange}
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
              required
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700">New Password</label>
            <input
              type="password"
              name="newPassword"
              value={form.newPassword}
              onChange={handleChange}
              placeholder="8-16 chars, uppercase & special char"
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition"
              required
            />
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}
          {success && <p className="text-sm text-green-500">{success}</p>}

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
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-semibold py-2.5 rounded-lg text-sm transition"
            >
              Update
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
