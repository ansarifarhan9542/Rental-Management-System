import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ShoppingCart, User, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { isLoggedIn, isAdmin, user, logout } = useAuth();
  const [cartCount, setCartCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);

  /* ── Cart badge count ──────────────────────────── */
  useEffect(() => {
    const update = () => {
      const cart = JSON.parse(localStorage.getItem("rentify_cart") || "[]");
      setCartCount(cart.length);
    };
    update();
    window.addEventListener("storage", update);
    // Also poll every 500ms to catch in-page cart updates
    const id = setInterval(update, 500);
    return () => { window.removeEventListener("storage", update); clearInterval(id); };
  }, []);

  const navLinks = [
    { to: "/catalog", label: "Products" },
    { href: "#categories", label: "Categories" },
    { href: "#how-it-works", label: "How It Works" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
            R
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-indigo-950">
            Rentify
          </span>
        </Link>

        {/* Desktop nav links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((l) =>
            l.to ? (
              <Link key={l.to} to={l.to} className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600">
                {l.label}
              </Link>
            ) : (
              <a key={l.href} href={l.href} className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600">
                {l.label}
              </a>
            )
          )}
        </nav>

        {/* Right side actions */}
        <div className="flex items-center gap-3">
          {/* Cart */}
          <Link to="/cart" className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition">
            <ShoppingCart size={18} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {isLoggedIn ? (
            <div className="hidden items-center gap-2 sm:flex">
              {isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  <LayoutDashboard size={14} /> Admin
                </Link>
              )}
              <Link
                to="/profile"
                className="flex items-center gap-2 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition"
              >
                <User size={14} />
                {user?.name?.split(" ")[0] || "My Account"}
              </Link>
              <button
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-red-50 hover:text-red-500 transition"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/login"
                className="px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition hover:bg-indigo-700"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile toggle */}
          <button
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 sm:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-5 pb-5 pt-3 sm:hidden">
          <nav className="flex flex-col gap-2">
            {navLinks.map((l) =>
              l.to ? (
                <Link key={l.to} to={l.to} onClick={() => setMobileOpen(false)} className="py-2 text-sm font-semibold text-slate-700">
                  {l.label}
                </Link>
              ) : (
                <a key={l.href} href={l.href} onClick={() => setMobileOpen(false)} className="py-2 text-sm font-semibold text-slate-700">
                  {l.label}
                </a>
              )
            )}
            <hr className="my-1 border-slate-100" />
            {isLoggedIn ? (
              <>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 py-2 text-sm font-semibold text-indigo-600">
                  <User size={14} /> My Account
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 py-2 text-sm font-semibold text-slate-700">
                    <LayoutDashboard size={14} /> Admin Panel
                  </Link>
                )}
                <button onClick={() => { logout(); setMobileOpen(false); }} className="flex items-center gap-2 py-2 text-sm font-semibold text-red-500">
                  <LogOut size={14} /> Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="py-2 text-sm font-semibold text-slate-700">Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="rounded-lg bg-indigo-600 px-4 py-2.5 text-center text-sm font-semibold text-white">
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}