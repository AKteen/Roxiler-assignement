import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const navItems = [
  { label: "Stores", path: "/user", icon: null },
  { label: "Profile", path: "/user/profile", icon: null },
];

export default function UserLayout() {
  return (
    <div className="flex min-h-screen bg-white">
      <Sidebar navItems={navItems} />
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
