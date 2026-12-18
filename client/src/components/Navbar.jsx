import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

import { FaTicketAlt, FaBars, FaTimes, FaChevronDown, FaUserCircle, FaSignOutAlt, FaTachometerAlt, FaCompass } from "react-icons/fa";

import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);

  const profileRef = useRef(null);

  // Decide dashboard based on user role
  const dashboardPath = user?.role === "admin" ? "/admin" : "/dashboard";

  // Close menus
  const closeMenus = () => {
    setMobileMenu(false);
    setProfileMenu(false);
  };

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!profileMenu) return;

    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileMenu(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [profileMenu]);

  // Logout
  const handleLogout = () => {
    logout();
    closeMenus();
    navigate("/login");
  };

  // Navigation link styling
  const navLinkClass = ({ isActive }) =>
    `transition-colors duration-200 ${isActive ? "font-semibold text-violet-600" : "text-gray-600 hover:text-violet-600"}`;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Logo */}
        <Link to="/" onClick={closeMenus} className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white shadow-lg shadow-violet-200">
            <FaTicketAlt className="text-xl" />
          </div>

          <div className="flex flex-col">
            <span className="text-2xl font-extrabold tracking-tight text-gray-900">
              Event<span className="text-violet-600">Hub</span>
            </span>

            <span className="-mt-1 text-[10px] font-medium tracking-[2px] text-gray-400">MAKE EVERY MOMENT COUNT</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 lg:flex">
          <NavLink to="/" end onClick={closeMenus} className={navLinkClass}>
            Home
          </NavLink>

          <NavLink to="/events" onClick={closeMenus} className={navLinkClass}>
            Explore Events
          </NavLink>

          <Link
            to="/#categories"
            onClick={closeMenus}
            className="text-gray-600 transition-colors hover:text-violet-600"
            >
            Categories
            </Link>

            <Link
            to="/#about-us"
            onClick={closeMenus}
            className="text-gray-600 transition-colors hover:text-violet-600"
            >
            About Us
            </Link>

          {user && (
            <NavLink to={dashboardPath} onClick={closeMenus} className={navLinkClass}>
              Dashboard
            </NavLink>
          )}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-4 lg:flex">
          {!loading && !user && (
            <>
              <Link to="/login" onClick={closeMenus} className="px-4 py-2 font-semibold text-gray-700 transition hover:text-violet-600">
                Log in
              </Link>

              <Link
                to="/register"
                onClick={closeMenus}
                className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                Get Started
              </Link>
            </>
          )}

          {/* Profile Dropdown */}
          {user && !loading && (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenu((prev) => !prev)}
                aria-expanded={profileMenu}
                aria-haspopup="true"
                aria-controls="profile-dropdown"
                className="flex items-center gap-3 rounded-full border border-gray-200 px-3 py-2 transition hover:border-violet-300 hover:bg-violet-50"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                  <FaUserCircle className="text-xl" />
                </div>

                <div className="text-left">
                  <p className="max-w-28 truncate text-sm font-semibold text-gray-800">{user.name || "My Account"}</p>

                  <p className="text-xs text-gray-500">{user.role === "admin" ? "Admin" : "Attendee"}</p>
                </div>

                <FaChevronDown className={`text-xs text-gray-500 transition-transform ${profileMenu ? "rotate-180" : ""}`} />
              </button>

              {/* Dropdown Content */}
              {profileMenu && (
                <div
                  id="profile-dropdown"
                  className="absolute right-0 top-14 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white py-2 shadow-xl"
                >
                  <div className="border-b border-gray-100 px-4 py-3">
                    <p className="font-semibold text-gray-800">{user.name}</p>

                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                  </div>

                  <Link
                    to={dashboardPath}
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-violet-50 hover:text-violet-600"
                  >
                    <FaTachometerAlt />
                    {user.role === "admin" ? "Admin Dashboard" : "My Dashboard"}
                  </Link>

            

                  <Link
                    to="/events"
                    onClick={closeMenus}
                    className="flex items-center gap-3 px-4 py-3 text-sm text-gray-600 transition hover:bg-violet-50 hover:text-violet-600"
                  >
                    <FaCompass />
                    Explore Events
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 border-t border-gray-100 px-4 py-3 text-left text-sm text-red-500 transition hover:bg-red-50"
                  >
                    <FaSignOutAlt />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Loading Placeholder */}
          {loading && <div className="h-11 w-36 animate-pulse rounded-full bg-gray-100" />}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileMenu((prev) => !prev)}
          aria-label={mobileMenu ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenu}
          aria-controls="mobile-navigation"
          className="rounded-lg p-2 text-2xl text-gray-700 transition hover:bg-violet-50 hover:text-violet-600 lg:hidden"
        >
          {mobileMenu ? <FaTimes /> : <FaBars />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenu && (
        <div id="mobile-navigation" className="border-t border-gray-100 bg-white px-5 py-5 shadow-lg lg:hidden">
          <div className="flex flex-col gap-5">
            <NavLink to="/" end onClick={closeMenus} className={navLinkClass}>
              Home
            </NavLink>

            <NavLink to="/events" onClick={closeMenus} className={navLinkClass}>
              Explore Events
            </NavLink>

            <Link
  to="/#categories"
  onClick={closeMenus}
  className="text-gray-600 transition-colors hover:text-violet-600"
>
  Categories
</Link>

<Link
  to="/#about-us"
  onClick={closeMenus}
  className="text-gray-600 transition-colors hover:text-violet-600"
>
  About Us
</Link>

            {user && (
              <>


                <NavLink to={dashboardPath} onClick={closeMenus} className={navLinkClass}>
                  {user.role === "admin" ? "Admin Dashboard" : "My Dashboard"}
                </NavLink>
              </>
            )}

            <div className="border-t border-gray-100 pt-4">
              {!loading && !user && (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/login"
                    onClick={closeMenus}
                    className="rounded-full border border-gray-200 py-3 text-center font-semibold text-gray-700 transition hover:border-violet-400 hover:text-violet-600"
                  >
                    Log in
                  </Link>

                  <Link
                    to="/register"
                    onClick={closeMenus}
                    className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3 text-center font-semibold text-white shadow-md"
                  >
                    Get Started
                  </Link>
                </div>
              )}

              {user && (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-700">
                      <FaUserCircle className="text-xl" />
                    </div>

                    <div>
                      <p className="font-semibold text-gray-800">{user.name}</p>

                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </div>

                  <button type="button" onClick={handleLogout} className="flex items-center gap-2 font-semibold text-red-500">
                    <FaSignOutAlt />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
export default Navbar;