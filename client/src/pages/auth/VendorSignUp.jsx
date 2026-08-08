import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import AuthLayout from "../../components/auth/AuthLayout";
import AuthInput from "../../components/auth/AuthInput";
import AuthButton from "../../components/auth/AuthButton";
import { vendorSignup } from "../../services/authServices";

export default function VendorSignUp() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    businessName: "",
    ownerName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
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

  const validate = () => {
    if (
      !formData.businessName ||
      !formData.ownerName ||
      !formData.email ||
      !formData.password ||
      !formData.confirmPassword
    ) {
      return "Please fill in all required fields.";
    }

    if (formData.password.length < 8) {
      return "Password must be at least 8 characters long.";
    }

    if (formData.password !== formData.confirmPassword) {
      return "Passwords do not match.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      // Backend call — adjust the payload/response shape to match your API.
      await vendorSignup({
        businessName: formData.businessName,
        ownerName: formData.ownerName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
      });

      navigate("/vendor/login");
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to create your vendor account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Become a Vendor"
      description="Register your business to start listing products for rent on Rentify."
      footer={
        <>
          Already have a vendor account?{" "}
          <Link
            to="/vendor/login"
            className="font-bold text-indigo-600 hover:text-indigo-800"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <AuthInput
          label="Business Name"
          name="businessName"
          type="text"
          placeholder="Your business name"
          value={formData.businessName}
          onChange={handleChange}
          autoComplete="organization"
        />

        <AuthInput
          label="Owner / Contact Name"
          name="ownerName"
          type="text"
          placeholder="Full name"
          value={formData.ownerName}
          onChange={handleChange}
          autoComplete="name"
        />

        <AuthInput
          label="Business Email"
          name="email"
          type="email"
          placeholder="you@yourbusiness.com"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
        />

        <AuthInput
          label="Phone Number"
          name="phone"
          type="tel"
          placeholder="Enter your phone number"
          value={formData.phone}
          onChange={handleChange}
          autoComplete="tel"
          required={false}
        />

        <AuthInput
          label="Password"
          name="password"
          type="password"
          placeholder="Create a password"
          value={formData.password}
          onChange={handleChange}
          autoComplete="new-password"
        />

        <AuthInput
          label="Confirm Password"
          name="confirmPassword"
          type="password"
          placeholder="Confirm your password"
          value={formData.confirmPassword}
          onChange={handleChange}
          autoComplete="new-password"
        />

        {error && (
          <div className="rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
            {error}
          </div>
        )}

        <AuthButton disabled={loading}>
          {loading ? "Creating account..." : "Create Vendor Account"}
        </AuthButton>
      </form>

      <div className="mt-6 text-center text-xs text-slate-400">
        Are you a customer?{" "}
        <Link to="/signup" className="font-semibold text-indigo-600 hover:text-indigo-800">
          Go to customer sign up
        </Link>
      </div>
    </AuthLayout>
  );
}