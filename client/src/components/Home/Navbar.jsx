import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">

        <Link
          to="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
            R
          </div>

          <span className="text-2xl font-extrabold tracking-tight text-indigo-950">
            Rentify
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Link
            to="/catalog"
            className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Products
          </Link>

          <a
            href="#categories"
            className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Categories
          </a>

          <a
            href="#how-it-works"
            className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            How It Works
          </a>

          <a
            href="#support"
            className="text-sm font-semibold text-slate-700 transition hover:text-indigo-600"
          >
            Support
          </a>
        </nav>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="hidden px-4 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 sm:block"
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

      </div>
    </header>
  );
}