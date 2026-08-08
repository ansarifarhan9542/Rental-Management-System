import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/portal/Home";
import Catalog from "./pages/portal/Catalog";

import Login from "./pages/auth/Login";
import SignUp from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";

function Placeholder({ title }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-950">
          {title}
        </h1>

        <p className="mt-2 text-slate-500">
          This page will be built next.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =========================
            PORTAL
        ========================= */}

        <Route path="/" element={<Home />} />

        <Route path="/catalog" element={<Catalog />} />

        {/* =========================
            AUTHENTICATION
        ========================= */}

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<SignUp />} />

        <Route path="/signup" element={<SignUp />} />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />

        {/* =========================
            PLACEHOLDER
            OTHER PAGES
        ========================= */}

        <Route
          path="*"
          element={<Placeholder title="Page Not Found" />}
        />
      </Routes>
    </BrowserRouter>
  );
}
