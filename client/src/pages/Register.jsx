import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { FaTicketAlt, FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight, FaCalendarAlt, FaUsers, FaCheckCircle } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

const Register = () => {
  const { register, verifyOtp } = useAuth();
  const navigate = useNavigate();

  const [otpStep, setOtpStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Register user
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      await register(formData.name, formData.email, formData.password);

      setOtpStep(true);
      setSuccess("Registration successful! Please check your email for the OTP.");
    } catch (err) {
      const responseData = err.response?.data;
      const message =
        (typeof responseData === "string" && responseData) ||
        responseData?.message ||
        responseData?.error ||
        responseData?.details ||
        err.message;

      setError(message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      await verifyOtp(formData.email, otp);

      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "OTP verification failed. Please try again.");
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
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-violet-200">
            Your Journey Starts Here
          </span>

          <h1 className="mt-7 text-5xl font-extrabold leading-tight text-white xl:text-6xl">
            Find Your People.
            <span className="block bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Find Your Events.</span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-gray-300">
            Join EventHub and explore concerts, workshops, conferences and experiences waiting for you.
          </p>

          <div className="mt-12 flex flex-wrap gap-8 text-gray-300">
            <div className="flex items-center gap-3">
              <FaCalendarAlt className="text-xl text-violet-400" />
              <span className="text-sm">Explore Experiences</span>
            </div>

            <div className="flex items-center gap-3">
              <FaUsers className="text-xl text-violet-400" />
              <span className="text-sm">Join the Community</span>
            </div>
          </div>
        </div>

        <p className="relative text-sm text-gray-500">© {new Date().getFullYear()} EventHub. All rights reserved.</p>
      </div>

      {/* Right Signup Form */}
      <div className="flex w-full items-center justify-center px-5 py-12 sm:px-10 lg:w-1/2">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <Link to="/" className="mb-8 flex items-center justify-center gap-2 lg:hidden">
            <FaTicketAlt className="text-3xl text-violet-600" />
            <span className="text-2xl font-extrabold text-gray-900">
              Event<span className="text-violet-600">Hub</span>
            </span>
          </Link>

          {!otpStep ? (
            <>
              <div className="mb-8">
                <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Get Started</p>

                <h2 className="mt-3 text-4xl font-extrabold text-gray-900">Create your account</h2>

                <p className="mt-3 text-gray-500">Sign up today and discover experiences worth remembering.</p>
              </div>

              {error && (
                <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleRegister} className="space-y-5">
                {/* Name */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Full Name</label>

                  <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
                    <FaUser className="text-gray-400" />

                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                      className="w-full bg-transparent px-4 py-3.5 text-sm outline-none"
                    />
                  </div>
                </div>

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
                      className="w-full bg-transparent px-4 py-3.5 text-sm outline-none"
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Password</label>

                  <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
                    <FaLock className="text-gray-400" />

                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create a password"
                      autoComplete="new-password"
                      minLength={6}
                      required
                      className="w-full bg-transparent px-4 py-3.5 text-sm outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="text-gray-400 hover:text-violet-600"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Confirm Password</label>

                  <div className="flex items-center rounded-xl border border-gray-200 bg-white px-4 transition focus-within:border-violet-500 focus-within:ring-4 focus-within:ring-violet-100">
                    <FaLock className="text-gray-400" />

                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      placeholder="Confirm your password"
                      autoComplete="new-password"
                      required
                      className="w-full bg-transparent px-4 py-3.5 text-sm outline-none"
                    />

                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="text-gray-400 hover:text-violet-600"
                    >
                      {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Creating Account..." : "Create Account"}

                  {!loading && <FaArrowRight />}
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="mb-8 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl text-violet-600">
                  <FaCheckCircle />
                </div>

                <h2 className="mt-6 text-3xl font-extrabold text-gray-900">Verify Your Email</h2>

                <p className="mt-3 leading-7 text-gray-500">
                  We've sent a 6-digit verification code to
                  <span className="block font-semibold text-gray-800">{formData.email}</span>
                </p>
              </div>

              {success && <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{success}</div>}

              {error && (
                <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                  {error}
                </div>
              )}

              <form onSubmit={handleVerifyOtp} className="space-y-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Enter OTP</label>

                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="------"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-5 text-center text-3xl font-bold tracking-[15px] text-violet-700 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Verifying..." : "Verify & Continue"}
                  {!loading && <FaArrowRight />}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOtpStep(false);
                    setOtp("");
                    setError("");
                    setSuccess("");
                  }}
                  className="w-full text-sm font-semibold text-gray-500 hover:text-violet-600"
                >
                  ← Back to registration
                </button>
              </form>
            </>
          )}

          <p className="mt-8 text-center text-sm text-gray-500">
            {otpStep ? "Already have an account?" : "Already have an account?"}{" "}
            <Link to="/login" className="font-bold text-violet-600 hover:text-fuchsia-600">
              Log In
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

export default Register;
