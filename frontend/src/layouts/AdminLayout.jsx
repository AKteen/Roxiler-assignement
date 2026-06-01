import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const navItems = [
  { label: "Dashboard", path: "/admin", icon: null },
  { label: "Users", path: "/admin/users", icon: null },
  { label: "Stores", path: "/admin/stores", icon: null },
];

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar navItems={navItems} />
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
