import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { FaTicketAlt, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaCalendarAlt, FaUsers } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      await login(formData.email, formData.password);

      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-80px)] bg-gray-50">
      {/* Left Branding Panel */}
      <div className="relative hidden overflow-hidden bg-gray-950 lg:flex lg:w-1/2 lg:flex-col lg:justify-between lg:p-14">
        <div className="absolute -left-32 top-20 h-96 w-96 rounded-full bg-violet-700/30 blur-[110px]" />
        <div className="absolute -bottom-20 right-0 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[110px]" />

        <Link to="/" className="relative flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
            <FaTicketAlt className="text-2xl" />
          </div>

          <span className="text-3xl font-extrabold text-white">
            Event<span className="text-violet-400">Hub</span>
          </span>
        </Link>

        <div className="relative max-w-xl">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-violet-200">Welcome Back!</span>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight text-white xl:text-6xl">
            Every Event Has
            <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">A Story.</span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-gray-300">
            Sign in to discover amazing experiences, manage your bookings and make every moment count.
          </p>

          <div className="mt-12 flex flex-wrap gap-8 text-gray-300">
            <div className="flex items-center gap-3">
              <FaCalendarAlt className="text-xl text-violet-400" />
              <span className="text-sm">Discover Events</span>
            </div>

            <div className="flex items-center gap-3">
              <FaUsers className="text-xl text-violet-400" />
              <span className="text-sm">Create Memories</span>
            </div>
          </div>
        </div>

        <p className="relative text-sm text-gray-500">© {new Date().getFullYear()} EventHub. All rights reserved.</p>
      </div>

      {/* Right Login Form */}
      <div className="flex w-full items-center justify-center px-5 py-14 sm:px-10 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link to="/" className="mb-10 flex items-center justify-center gap-2 lg:hidden">
            <FaTicketAlt className="text-3xl text-violet-600" />
            <span className="text-2xl font-extrabold text-gray-900">
              Event<span className="text-violet-600">Hub</span>
            </span>
          </Link>

          <div className="mb-9">
            <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Welcome Back</p>

            <h2 className="mt-3 text-4xl font-extrabold text-gray-900">Log in to your account</h2>

            <p className="mt-3 text-gray-500">Enter your details to continue your EventHub journey.</p>
          </div>

          {/* Error */}
          {error && (
            <div role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">Email Address</label>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
                <FaEnvelope className="text-gray-400" />

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full bg-transparent px-4 py-4 text-sm text-gray-800 outline-none"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex justify-between">
                <label className="text-sm font-semibold text-gray-700">Password</label>
              </div>

              <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
                <FaLock className="text-gray-400" />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full bg-transparent px-4 py-4 text-sm text-gray-800 outline-none"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="text-gray-400 transition hover:text-violet-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Log In"}

              {!loading && <FaArrowRight />}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="font-bold text-violet-600 hover:text-fuchsia-600">
              Create Account
            </Link>
          </p>

          <Link to="/" className="mt-6 block text-center text-sm text-gray-400 transition hover:text-violet-600">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
