import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/portal/Home";
import Catalog from "./pages/portal/Catalog";

function Placeholder({ title }) {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900">{title}</h1>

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
        <Route path="/" element={<Home />} />

        <Route path="/catalog" element={<Catalog />} />

        <Route
          path="/login"
          element={<Placeholder title="Login" />}
        />

        <Route
          path="/register"
          element={<Placeholder title="Create Account" />}
        />

        <Route
          path="*"
          element={<Placeholder title="Page Not Found" />}
        />
      </Routes>
    </BrowserRouter>
  );
}
