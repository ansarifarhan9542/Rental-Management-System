import { BrowserRouter, Routes, Route } from "react-router-dom";

// Portal pages
import Home        from "./pages/portal/Home";
import Catalog     from "./pages/portal/Catalog";
import Product     from "./pages/portal/Product";
import Cart        from "./pages/portal/Cart";
import Checkout    from "./pages/portal/Checkout";
import Profile     from "./pages/portal/Profile";
import OrderDetail from "./pages/portal/OrderDetail";

// Auth pages
import Login          from "./pages/auth/Login";
import SignUp         from "./pages/auth/SignUp";
import ForgotPassword from "./pages/auth/ForgotPassword";
import VendorLogin    from "./pages/auth/VendorLogin";
import VendorSignUp   from "./pages/auth/VendorSignUp";

// Admin pages
import Dashboard     from "./pages/admin/Dashboard";
import Inventory     from "./pages/admin/Inventory";
import Pickups       from "./pages/admin/Pickups";
import Returns       from "./pages/admin/Returns";
import Quotations    from "./pages/admin/Quotations";
import AdminSettings from "./pages/admin/Settings";
import AdminUsers    from "./pages/admin/Users";

// Route guards
import ProtectedRoute from "./components/auth/ProtectedRoute";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="rounded-2xl bg-white p-10 text-center shadow-lg">
        <h1 className="text-2xl font-bold text-indigo-950">404 — Page Not Found</h1>
        <p className="mt-2 text-slate-500">The page you're looking for doesn't exist.</p>
        <a href="/" className="mt-4 inline-block text-indigo-600 font-semibold hover:underline">
          Go Home →
        </a>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* =====================
            PUBLIC PORTAL
        ===================== */}
        <Route path="/"            element={<Home />} />
        <Route path="/catalog"     element={<Catalog />} />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/cart"        element={<Cart />} />

        {/* =====================
            AUTHENTICATED PORTAL
        ===================== */}
        <Route path="/checkout" element={
          <ProtectedRoute><Checkout /></ProtectedRoute>
        } />
        <Route path="/profile" element={
          <ProtectedRoute><Profile /></ProtectedRoute>
        } />
        <Route path="/orders/:id" element={
          <ProtectedRoute><OrderDetail /></ProtectedRoute>
        } />

        {/* =====================
            AUTHENTICATION
        ===================== */}
        <Route path="/login"           element={<Login />} />
        <Route path="/register"        element={<SignUp />} />
        <Route path="/signup"          element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/admin/login"     element={<VendorLogin />} />
        <Route path="/admin/register"  element={<VendorSignUp />} />

        {/* =====================
            ADMIN (protected)
        ===================== */}
        <Route path="/admin" element={
          <ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>
        } />
        <Route path="/admin/inventory" element={
          <ProtectedRoute adminOnly><Inventory /></ProtectedRoute>
        } />
        <Route path="/admin/pickups" element={
          <ProtectedRoute adminOnly><Pickups /></ProtectedRoute>
        } />
        <Route path="/admin/returns" element={
          <ProtectedRoute adminOnly><Returns /></ProtectedRoute>
        } />
        <Route path="/admin/quotations" element={
          <ProtectedRoute adminOnly><Quotations /></ProtectedRoute>
        } />
        <Route path="/admin/settings" element={
          <ProtectedRoute adminOnly><AdminSettings /></ProtectedRoute>
        } />
        <Route path="/admin/users" element={
          <ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>
        } />

        {/* =====================
            CATCH-ALL
        ===================== */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}
