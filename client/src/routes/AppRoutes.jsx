import { Routes, Route } from "react-router-dom";

import Home from "../pages/portal/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import VendorLogin from "../pages/auth/VendorLogin";
import VendorSignUp from "../pages/auth/VendorSignUp";

function Products() {
  return (
    <div className="min-h-screen p-10">
      <h1 className="text-3xl font-bold">Products</h1>
      <p className="mt-3 text-slate-500">
        Products page coming next.
      </p>
    </div>
  );
}

function Categories() {
  return (
    <div className="min-h-screen p-10">
      <h1 className="text-3xl font-bold">Categories</h1>
      <p className="mt-3 text-slate-500">
        Categories page coming next.
      </p>
    </div>
  );
}

function ProductDetails() {
  return (
    <div className="min-h-screen p-10">
      <h1 className="text-3xl font-bold">Product Details</h1>
      <p className="mt-3 text-slate-500">
        Product details page coming next.
      </p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/products" element={<Products />} />

      <Route path="/categories" element={<Categories />} />

      <Route path="/product/:id" element={<ProductDetails />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />

      <Route path="/vendor/login" element={<VendorLogin />} />

      <Route path="/vendor/signup" element={<VendorSignUp />} />
    </Routes>
  );
}