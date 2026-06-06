import { BookOpen, GraduationCap, LayoutDashboard, LogOut, Menu, Moon, ShieldCheck, Sun, UserRound, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import { useTheme } from "../../contexts/ThemeContext.jsx";
import { classNames } from "../../utils/format.js";
import Button from "../ui/Button.jsx";

const publicLinks = [
  { to: "/notes", label: "Notes", icon: BookOpen },
  { to: "/papers", label: "Papers", icon: GraduationCap },
  { to: "/premium", label: "Premium", icon: ShieldCheck }
];

function NavItem({ to, label, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        classNames(
          "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition",
          isActive
            ? "bg-vault-100 text-vault-900 dark:bg-vault-900 dark:text-vault-50"
            : "text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
        )
      }
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </NavLink>
  );
}

export default function Header() {
  const { currentUser, profile, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const accountLinks = currentUser
    ? [
        { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { to: "/profile", label: "Profile", icon: UserRound },
        ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: ShieldCheck }] : [])
      ]
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-950/95">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 font-black tracking-tight text-vault-900 dark:text-vault-50">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-vault-700 text-white">
            <GraduationCap className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl">EduVault</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {publicLinks.map((link) => (
            <NavItem key={link.to} {...link} />
          ))}
          {accountLinks.map((link) => (
            <NavItem key={link.to} {...link} />
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={toggleTheme}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
          {currentUser ? (
            <Button variant="secondary" onClick={logout}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          ) : (
            <Link
              to="/login"
              className="inline-flex min-h-10 items-center justify-center rounded-md bg-vault-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-vault-900"
            >
              Login
            </Link>
          )}
        </div>

        <button
          className="inline-flex h-10 w-10 items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800 md:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Open navigation"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 px-4 py-3 dark:border-slate-800 md:hidden">
          <nav className="flex flex-col gap-1">
            {[...publicLinks, ...accountLinks].map((link) => (
              <NavItem key={link.to} {...link} onClick={() => setOpen(false)} />
            ))}
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
            <button onClick={toggleTheme} className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              Theme
            </button>
            {currentUser ? (
              <Button variant="secondary" onClick={logout}>
                Sign out
              </Button>
            ) : (
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-semibold text-vault-700">
                Login
              </Link>
            )}
          </div>
          {profile?.premiumStatus === "active" && (
            <p className="mt-2 rounded-md bg-vault-50 px-3 py-2 text-sm text-vault-900 dark:bg-vault-900 dark:text-vault-50">
              Premium active
            </p>
          )}
        </div>
      )}
    </header>
  );
}
