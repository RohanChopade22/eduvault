import { BarChart3, CreditCard, FilePlus2, Files, Users } from "lucide-react";
import { NavLink } from "react-router-dom";
import { classNames } from "../../utils/format.js";

const links = [
  { to: "/admin", label: "Dashboard", icon: BarChart3 },
  { to: "/admin/upload", label: "Upload", icon: FilePlus2 },
  { to: "/admin/content", label: "Content", icon: Files },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/payments", label: "Payments", icon: CreditCard }
];

export default function AdminNav() {
  return (
    <nav className="mb-5 flex gap-2 overflow-x-auto">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          end={to === "/admin"}
          className={({ isActive }) =>
            classNames(
              "inline-flex min-h-10 items-center gap-2 rounded-md px-3 text-sm font-semibold",
              isActive
                ? "bg-vault-700 text-white"
                : "bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            )
          }
        >
          <Icon className="h-4 w-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

