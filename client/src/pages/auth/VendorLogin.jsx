import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import AuthLayout  from "../../components/auth/AuthLayout";
import AuthInput   from "../../components/auth/AuthInput";
import AuthButton  from "../../components/auth/AuthButton";

export default function VendorLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }
    setLoading(true);
    try {
      const user = await login(formData.email, formData.password);
      if (user?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        setError("Access denied. This login is for admin/staff only.");
      }
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to sign in. Please check your credentials and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Admin Sign In"
      description="Sign in to manage rentals, inventory, pickups and returns."
      footer={
        <>
          Are you a customer?{" "}
          <Link to="/login" className="font-bold text-indigo-600 hover:text-indigo-800">
            Go to customer login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput
          label="Admin Email"
          name="email"
          type="email"
          placeholder="admin@rentify.com"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
        />

        <div>
          <AuthInput
            label="Password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
          />
          <div className="mt-2 text-right">
            <Link
              to="/forgot-password"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <AuthButton disabled={loading}>
          {loading ? "Signing in…" : "Sign In as Admin"}
        </AuthButton>
      </form>
    </AuthLayout>
  );
}