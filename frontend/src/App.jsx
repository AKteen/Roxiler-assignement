import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AuthPage from "./pages/AuthPage";
import AdminLayout from "./layouts/AdminLayout";
import UserLayout from "./layouts/UserLayout";
import StoreOwnerLayout from "./layouts/StoreOwnerLayout";
import AdminDashboard from "./pages/AdminDashboard";
import AdminUsers from "./pages/AdminUsers";
import AdminStores from "./pages/AdminStores";
import UserDashboard from "./pages/UserDashboard";
import UserProfile from "./pages/UserProfile";
import StoreOwnerDashboard from "./pages/StoreOwnerDashboard";
import StoreOwnerProfile from "./pages/StoreOwnerProfile";

function ProtectedRoute({ children, allowedRole }) {
  const { auth } = useAuth();
  if (!auth.role) return <Navigate to="/auth" replace />;
  if (auth.role !== allowedRole) return <Navigate to="/auth" replace />;
  return children;
}

function GuestRoute({ children }) {
  const { auth } = useAuth();
  const roleRoutes = { ADMIN: "/admin", USER: "/user", STORE_OWNER: "/store-owner" };
  if (auth.role) return <Navigate to={roleRoutes[auth.role]} replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>

          <Route path="/auth" element={<GuestRoute><AuthPage /></GuestRoute>} />

          <Route path="/admin" element={<ProtectedRoute allowedRole="ADMIN"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="stores" element={<AdminStores />} />
          </Route>

          <Route path="/user" element={<ProtectedRoute allowedRole="USER"><UserLayout /></ProtectedRoute>}>
            <Route index element={<UserDashboard />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>

          <Route path="/store-owner" element={<ProtectedRoute allowedRole="STORE_OWNER"><StoreOwnerLayout /></ProtectedRoute>}>
            <Route index element={<StoreOwnerDashboard />} />
            <Route path="profile" element={<StoreOwnerProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/auth" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
