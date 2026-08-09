import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, ShieldCheck, Boxes, Calendar, RotateCcw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function Signup() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agree: true,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!form.agree) {
      setError('You must agree to the Terms of Service');
      return;
    }

    setLoading(true);
    try {
      await register({
        name:     `${form.firstName} ${form.lastName}`.trim(),
        email:    form.email,
        phone:    form.phone,
        password: form.password,
      });
      navigate('/catalog');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4 relative overflow-hidden">
      {/* Decorative pink blob top right */}
      <div className="absolute -top-32 -right-32 w-[420px] h-[420px] bg-pink-200 rounded-full blur-3xl opacity-40 pointer-events-none" />
      {/* Decorative dotted grid bottom right */}
      <div className="absolute bottom-10 right-10 grid grid-cols-5 gap-2 opacity-30 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="w-1 h-1 rounded-full bg-purple-400" />
        ))}
      </div>

      <div className="w-full max-w-5xl grid md:grid-cols-2 rounded-3xl overflow-hidden shadow-lg bg-white relative z-10">
        {/* LEFT PANEL */}
        <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-purple-50 via-purple-50 to-pink-50 relative overflow-hidden">
          {/* Big wavy purple blob bottom-left, like reference */}
          <svg
            className="absolute bottom-0 left-0 w-full h-64 pointer-events-none"
            viewBox="0 0 500 260"
            preserveAspectRatio="none"
            fill="none"
          >
            <path
              d="M0 260 L0 140 C 60 100, 120 180, 190 160 C 270 138, 300 60, 380 90 C 430 108, 460 150, 500 140 L500 260 Z"
              fill="#ddd6fe"
              opacity="0.5"
            />
          </svg>

          {/* Dotted grid top-left */}
          <div className="absolute top-8 left-8 grid grid-cols-4 gap-2 opacity-40 z-10">
            {[...Array(16)].map((_, i) => (
              <div key={i} className="w-1 h-1 rounded-full bg-purple-400" />
            ))}
          </div>

          {/* Small ring decoration */}
          <div className="absolute top-24 right-6 w-3 h-3 rounded-full border-2 border-purple-300 z-10" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 via-pink-300 to-purple-400" />
              <span className="text-xl font-bold text-indigo-950">Rentify</span>
            </div>

            <h1 className="text-3xl font-bold text-indigo-950 mb-3 leading-tight">
              Create your account<br />and <span className="text-pink-500">get started</span>
            </h1>
            <p className="text-gray-500 mb-8 text-[15px] max-w-sm">
              Join Rentify and explore a wide range of products to rent for any occasion.
            </p>

            <div className="space-y-5">
              {[
                [ShieldCheck, 'bg-indigo-100 text-indigo-500', 'Trusted & Secure', 'Your data is safe with us. We use top security to protect your account.'],
                [Boxes, 'bg-pink-100 text-pink-500', 'Wide Variety', 'Cameras, laptops, event gear and more. Everything you need, anytime.'],
                [Calendar, 'bg-indigo-100 text-indigo-500', 'Flexible Rentals', 'Choose your dates and rent at your convenience.'],
                [RotateCcw, 'bg-pink-100 text-pink-500', 'Easy Returns', 'Hassle-free returns and quick deposit refunds.'],
              ].map(([Icon, color, title, desc]) => (
                <div key={title} className="flex gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-indigo-950 text-sm">{title}</p>
                    <p className="text-gray-500 text-sm">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* ILLUSTRATION */}
          <div className="relative h-64 mt-8 hidden md:block z-10">
            {/* Dashed connector lines */}
            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 260" fill="none">
              <line x1="200" y1="55" x2="75" y2="105" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="215" y1="55" x2="290" y2="105" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="75" y1="120" x2="140" y2="175" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="290" y1="120" x2="165" y2="180" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="170" y1="185" x2="245" y2="205" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="295" y1="125" x2="270" y2="195" stroke="#c4b5fd" strokeWidth="1.5" strokeDasharray="4 4" />
              <circle cx="200" cy="55" r="3" fill="#c4b5fd" />
              <circle cx="75" cy="112" r="3" fill="#c4b5fd" />
              <circle cx="292" cy="112" r="3" fill="#c4b5fd" />
              <circle cx="155" cy="180" r="3" fill="#c4b5fd" />
              <circle cx="258" cy="200" r="3" fill="#c4b5fd" />
            </svg>

            {/* Camera bubble */}
            <div className="absolute top-2 left-[172px] w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <rect x="2" y="7" width="20" height="14" rx="3" fill="#6d5bd0" />
                <circle cx="12" cy="14" r="4.2" fill="#efeafe" />
                <circle cx="12" cy="14" r="2.4" fill="#6d5bd0" />
                <rect x="8" y="4" width="8" height="4" rx="1.5" fill="#6d5bd0" />
                <circle cx="18.5" cy="10" r="1" fill="#efeafe" />
              </svg>
            </div>

            {/* Drone bubble */}
            <div className="absolute top-16 left-2 w-12 h-12 rounded-2xl bg-pink-100 shadow-sm flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <circle cx="5" cy="5" r="2.5" fill="#e8749a" />
                <circle cx="19" cy="5" r="2.5" fill="#e8749a" />
                <circle cx="5" cy="19" r="2.5" fill="#e8749a" />
                <circle cx="19" cy="19" r="2.5" fill="#e8749a" />
                <line x1="5" y1="5" x2="10" y2="10" stroke="#e8749a" strokeWidth="1.5" />
                <line x1="19" y1="5" x2="14" y2="10" stroke="#e8749a" strokeWidth="1.5" />
                <line x1="5" y1="19" x2="10" y2="14" stroke="#e8749a" strokeWidth="1.5" />
                <line x1="19" y1="19" x2="14" y2="14" stroke="#e8749a" strokeWidth="1.5" />
                <rect x="9" y="9" width="6" height="6" rx="1.5" fill="#e8749a" />
              </svg>
            </div>

            {/* Speaker bubble */}
            <div className="absolute top-16 left-[266px] w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <rect x="6" y="2" width="12" height="20" rx="4" fill="#6d5bd0" />
                <circle cx="12" cy="9" r="2.6" fill="#efeafe" />
                <circle cx="12" cy="17" r="2.6" fill="#efeafe" />
              </svg>
            </div>

            {/* Laptop bubble */}
            <div className="absolute top-[152px] left-[120px] w-14 h-14 rounded-2xl bg-white shadow-md flex items-center justify-center">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="11" rx="1.5" fill="#6d5bd0" />
                <rect x="5" y="7" width="14" height="7" fill="#efeafe" />
                <path d="M1 18 L23 18 L21 21 L3 21 Z" fill="#6d5bd0" />
              </svg>
            </div>

            {/* Tent bubble */}
            <div className="absolute top-[172px] left-[232px] w-12 h-12 rounded-2xl bg-pink-100 shadow-sm flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 3 L22 20 H2 Z" fill="#e8749a" />
                <path d="M12 3 L16 20 H8 Z" fill="#d45f88" />
                <path d="M12 12 L9.5 20 H14.5 Z" fill="#efeafe" />
              </svg>
            </div>

            {/* Small floating ring/dot decorations */}
            <div className="absolute top-0 right-6 w-2 h-2 rounded-full border-2 border-purple-300" />
            <div className="absolute top-28 right-0 w-1.5 h-1.5 rounded-full bg-purple-300" />

            {/* PERSON illustration */}
            <svg className="absolute bottom-0 left-0 w-44 h-44 z-10" viewBox="0 0 180 180" fill="none">
              {/* plant pot */}
              <rect x="6" y="132" width="30" height="22" rx="3" fill="#7c6bd6" />
              <path d="M20 132 C10 108 28 96 20 72" stroke="#8bc98b" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              <path d="M20 122 C30 104 12 98 20 78" stroke="#a6dba6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
              {/* chair */}
              <rect x="52" y="98" width="80" height="60" rx="18" fill="#f4a6bd" />
              {/* legs */}
              <line x1="60" y1="158" x2="55" y2="172" stroke="#4b3b6b" strokeWidth="3" strokeLinecap="round" />
              <line x1="122" y1="158" x2="127" y2="172" stroke="#4b3b6b" strokeWidth="3" strokeLinecap="round" />
              {/* torso */}
              <rect x="66" y="74" width="40" height="52" rx="16" fill="#8b7ce0" />
              {/* crossed legs */}
              <path d="M76 122 Q112 132 132 108" stroke="#2f2350" strokeWidth="11" strokeLinecap="round" fill="none" />
              <path d="M76 122 Q95 128 108 122" stroke="#3a2c66" strokeWidth="11" strokeLinecap="round" fill="none" />
              {/* shoes */}
              <ellipse cx="133" cy="108" rx="8" ry="5" fill="#2f2350" />
              <ellipse cx="106" cy="123" rx="8" ry="5" fill="#3a2c66" />
              {/* head */}
              <circle cx="85" cy="55" r="17" fill="#f1b48a" />
              {/* hair */}
              <path d="M68 53 Q85 28 102 53 Q99 40 85 38 Q71 40 68 53 Z" fill="#2f2350" />
              {/* arm holding phone */}
              <path d="M66 92 Q48 96 45 84" stroke="#f1b48a" strokeWidth="8" strokeLinecap="round" fill="none" />
              <rect x="36" y="76" width="11" height="18" rx="2" fill="#2f2350" />
              <rect x="38" y="78" width="7" height="12" rx="1" fill="#8b7ce0" opacity="0.6" />
            </svg>
          </div>
        </div>

        {/* RIGHT PANEL — FORM */}
        <div className="p-8 md:p-12">
          <h2 className="text-2xl font-bold text-indigo-950 text-center">Sign up</h2>
          <p className="text-gray-500 text-center text-sm mb-6">
            Create your account to continue
          </p>

          <button
            type="button"
            className="w-full flex items-center justify-center gap-2 border border-indigo-200 rounded-lg py-2.5 mb-4 font-medium text-indigo-700 hover:bg-indigo-50 transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="h-px bg-gray-200 flex-1" />
            <span className="text-xs text-gray-400">or sign up with email</span>
            <div className="h-px bg-gray-200 flex-1" />
          </div>

          {error && (
            <p className="text-red-500 text-sm mb-3 text-center">{error}</p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700">First Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="Enter your first name"
                    required
                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Last Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                  <input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Enter your last name"
                    required
                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Email Address</label>
              <div className="relative mt-1">
                <Mail className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter your email address"
                  required
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Phone Number (Optional)</label>
              <div className="relative mt-1">
                <Phone className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter your phone number"
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  minLength={8}
                  className="w-full pl-9 pr-9 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-2.5 text-gray-400"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Confirm Password</label>
              <div className="relative mt-1">
                <Lock className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  required
                  className="w-full pl-9 pr-9 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((v) => !v)}
                  className="absolute right-3 top-2.5 text-gray-400"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                name="agree"
                checked={form.agree}
                onChange={handleChange}
                className="rounded border-gray-300 text-indigo-600"
              />
              I agree to the{' '}
              <span className="text-indigo-600 underline cursor-pointer">Terms of Service</span> and{' '}
              <span className="text-indigo-600 underline cursor-pointer">Privacy Policy</span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-60"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{' '}
            <Link to="/login" className="text-pink-500 font-medium">
              Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;