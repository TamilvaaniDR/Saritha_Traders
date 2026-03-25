import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
const AppLayout = () => {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();

  const adminLinks = [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/orders", label: "Orders" },
    { to: "/admin/analytics", label: "Analytics" },
    { to: "/admin/filter-analytics", label: "Filter Analytics" },
    { to: "/admin/inventory", label: "Inventory" }
  ];
  const managerLinks = [
    { to: "/admin/analytics", label: "Analytics" },
    { to: "/admin/filter-analytics", label: "Filter Analytics" },
    { to: "/admin/inventory", label: "Inventory" }
  ];
  const staffLinks = [
    { to: "/user/create-order", label: "Create Order" },
    { to: "/user/my-orders", label: "My Orders" },
    { to: "/user/products", label: "Products" }
  ];

  let links = staffLinks;
  if (user?.role === "admin") links = adminLinks;
  else if (user?.role === "manager") links = managerLinks;

  return (
    <div className="min-h-screen md:flex bg-slate-100 text-slate-800 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <aside className="bg-slate-900 text-white w-full md:w-64 p-5 md:min-h-screen dark:bg-slate-950 dark:border-r dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-6">
          <h1 className="text-lg font-bold">Smart Inventory</h1>
          <button
            type="button"
            onClick={toggle}
            className="rounded bg-slate-800 px-2 py-1 text-xs hover:bg-slate-700"
            title="Toggle theme"
          >
            {dark ? "Light" : "Dark"}
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-3 capitalize">
          {user?.name} · {user?.role}
        </p>
        <nav className="space-y-2">
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="block rounded bg-slate-800 px-3 py-2 hover:bg-slate-700">
              {link.label}
            </Link>
          ))}
        </nav>
        <button onClick={logout} className="mt-8 w-full bg-red-600 py-2 rounded hover:bg-red-500">
          Logout
        </button>
      </aside>
      <main className="flex-1 p-6 transition-colors duration-200">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;
