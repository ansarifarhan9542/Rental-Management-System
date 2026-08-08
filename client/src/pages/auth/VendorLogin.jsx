import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";
import { vendorLogin } from "../../services/authServices";

export default function VendorLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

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
      // Backend call — adjust the response shape to match your API.
      await vendorLogin(formData);

      navigate("/vendor/dashboard");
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
      title="Vendor Sign In"
      description="Sign in to manage your rental inventory, pickups, and returns."
      footer={
        <>
          New vendor?{" "}
          <Link
            to="/vendor/signup"
            className="font-bold text-indigo-600 hover:text-indigo-800"
          >
            Create a vendor account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput
          label="Business Email"
          name="email"
          type="email"
          placeholder="you@yourbusiness.com"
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
              to="/vendor/forgot-password"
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
          {loading ? "Signing in..." : "Sign In"}
        </AuthButton>
      </form>

      <div className="mt-6 text-center text-xs text-slate-400">
        Are you a customer?{" "}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-800">
          Go to customer login
        </Link>
      </div>
    </AuthLayout>
  );
}