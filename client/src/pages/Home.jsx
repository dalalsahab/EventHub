import React, { useEffect, useMemo, useState } from "react";
import { Link, useLocation as useRouterLocation } from "react-router-dom";

import api from "../utils/axios";

import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaSearch,
  FaTicketAlt,
  FaShieldAlt,
  FaBolt,
  FaHeadset,
  FaArrowRight,
  FaStar,
  FaUsers,
  FaInstagram,
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaRegCalendarCheck,
  FaRegHeart,
  FaExclamationCircle,
} from "react-icons/fa";

const Home = () => {
  const routerLocation = useRouterLocation();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");

  // Fetch events from backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/events");

        const eventList = Array.isArray(data) ? data : data.events || [];

        setEvents(eventList);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError("Unable to load events. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Handle scrolling when navigating to a Home section
  useEffect(() => {
    if (routerLocation.pathname !== "/" || !routerLocation.hash) return;

    const sectionId = routerLocation.hash.slice(1);

    const frameId = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [routerLocation.pathname, routerLocation.hash]);

  // Get available categories
  const categories = useMemo(() => {
    return [...new Set(events.map((event) => event.category).filter(Boolean))];
  }, [events]);

  // Filter events
  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const matchesSearch =
        !search || event.title?.toLowerCase().includes(search.toLowerCase()) || event.description?.toLowerCase().includes(search.toLowerCase());

      const matchesLocation = !location || event.location?.toLowerCase().includes(location.toLowerCase());

      const matchesCategory = !category || event.category === category;

      const matchesDate = !date || (event.date && new Date(event.date).toISOString().slice(0, 10) === date);

      return matchesSearch && matchesLocation && matchesCategory && matchesDate;
    });
  }, [events, search, location, category, date]);

  // Show only upcoming events
  const upcomingEvents = filteredEvents
    .filter((event) => new Date(event.date) >= new Date(new Date().setHours(0, 0, 0, 0)))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 6);

  const handleSearch = (e) => {
    e.preventDefault();

    document.getElementById("upcoming-events")?.scrollIntoView({
      behavior: "smooth",
    });
  };

  const handleCategorySelect = (selectedCategory) => {
    setCategory(selectedCategory);
    setSearch("");
    setLocation("");
    setDate("");

    window.requestAnimationFrame(() => {
      document.getElementById("upcoming-events")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  };

  const formatDate = (eventDate) => {
    if (!eventDate) return "Date TBA";

    return new Date(eventDate).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const formatPrice = (price) => {
    return Number(price) === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const features = [
    {
      icon: <FaTicketAlt />,
      title: "Easy Booking",
      description: "Discover exciting events and book your tickets in just a few simple steps.",
    },
    {
      icon: <FaShieldAlt />,
      title: "Secure Experience",
      description: "Enjoy a reliable booking experience with transparent event information.",
    },
    {
      icon: <FaBolt />,
      title: "Quick Confirmation",
      description: "Track your bookings and stay updated on their confirmation status.",
    },
    {
      icon: <FaHeadset />,
      title: "Dedicated Support",
      description: "We make your event discovery and booking journey simple and convenient.",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* ================= HERO SECTION ================= */}

      <section className="relative overflow-hidden bg-gray-950">
        {/* Background decoration */}
        <div className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-violet-700/30 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-fuchsia-600/30 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-28 pt-20 sm:px-8 sm:pt-28 lg:px-10 lg:pb-36">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2 text-sm font-medium text-violet-200 backdrop-blur">
              <FaStar className="text-yellow-400" />
              Discover. Experience. Celebrate.
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
              Discover Events.
              <br />
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">Create Memories.</span>
            </h1>

            <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-300 sm:text-lg">
              From concerts and workshops to conferences and unforgettable experiences, find your next favourite event with EventHub.
            </p>

            <div className="mt-10 flex flex-wrap justify-center gap-8 text-sm text-gray-300">
              <div className="flex items-center gap-2">
                <FaTicketAlt className="text-violet-400" />
                Easy Ticket Booking
              </div>

              <div className="flex items-center gap-2">
                <FaUsers className="text-violet-400" />
                Amazing Experiences
              </div>

              <div className="flex items-center gap-2">
                <FaRegHeart className="text-violet-400" />
                Events You'll Love
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-16 grid max-w-6xl gap-3 rounded-3xl bg-white p-4 shadow-2xl shadow-black/30 sm:grid-cols-2 lg:grid-cols-5 lg:items-center lg:rounded-2xl lg:p-3"
          >
            {/* Search */}
            <div className="flex items-center gap-3 border-b border-gray-100 px-3 py-3 lg:border-b-0 lg:border-r">
              <FaSearch className="shrink-0 text-xl text-violet-500" />

              <input
                type="text"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* Date */}
            <div className="flex items-center gap-3 border-b border-gray-100 px-3 py-3 lg:border-b-0 lg:border-r">
              <FaCalendarAlt className="shrink-0 text-xl text-violet-500" />

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-gray-600 outline-none"
              />
            </div>

            {/* Location */}
            <div className="flex items-center gap-3 border-b border-gray-100 px-3 py-3 lg:border-b-0 lg:border-r">
              <FaMapMarkerAlt className="shrink-0 text-xl text-violet-500" />

              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />
            </div>

            {/* Category */}
            <div className="flex items-center gap-3 px-3 py-3">
              <FaTicketAlt className="shrink-0 text-xl text-violet-500" />

              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-w-0 bg-transparent text-sm text-gray-600 outline-none"
              >
                <option value="">All Categories</option>

                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Search Button */}
            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-4 font-semibold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              <FaSearch />
              Find Events
            </button>
          </form>
        </div>
      </section>

      {/* ================= WHY CHOOSE US ================= */}

      <section id="about-us" className="scroll-mt-24 bg-gray-50 px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Why EventHub?</span>

            <h2 className="mt-4 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Your Next Experience
              <span className="text-violet-600"> Starts Here</span>
            </h2>

            <p className="mt-5 leading-7 text-gray-500">Everything you need to discover, book and enjoy amazing events, all in one place.</p>
          </div>

          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="group rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition duration-300 hover:-translate-y-2 hover:border-violet-200 hover:shadow-xl"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-2xl text-violet-600 transition group-hover:bg-violet-600 group-hover:text-white">
                  {feature.icon}
                </div>

                <h3 className="text-xl font-bold text-gray-900">{feature.title}</h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CATEGORIES ================= */}

      <section id="categories" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Explore By Interest</span>

            <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Discover Events by <span className="text-violet-600">Category</span>
            </h2>

            <p className="mx-auto mt-4 max-w-xl text-gray-500">
              Find experiences that match your interests, from technology and business to music and entertainment.
            </p>
          </div>

          {categories.length > 0 ? (
            <div className="flex flex-wrap justify-center gap-4">
              {categories.map((item, index) => {
                const icons = ["🎵", "💻", "💼", "🎨", "🎤", "⚽", "📚", "🚀"];

                return (
                  <button
                    key={item}
                    onClick={() => handleCategorySelect(item)}
                    className="flex min-w-36 items-center gap-3 rounded-2xl border border-gray-100 bg-white px-6 py-5 font-semibold text-gray-700 shadow-sm transition hover:-translate-y-1 hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700 hover:shadow-lg"
                  >
                    <span className="text-2xl">{icons[index % icons.length]}</span>
                    {item}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-center text-gray-500">Categories will appear when events are available.</p>
          )}
        </div>
      </section>

      {/* ================= UPCOMING EVENTS ================= */}

      <section id="upcoming-events" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl">
          {/* Section Heading */}
          <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Don't Miss Out</span>

              <h2 className="mt-3 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Upcoming <span className="text-violet-600">Events</span>
              </h2>

              <p className="mt-3 text-gray-500">Find experiences worth remembering.</p>
            </div>

            <Link to="/events" className="flex items-center gap-2 font-semibold text-violet-600 transition hover:gap-3">
              Explore All Events
              <FaArrowRight />
            </Link>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="overflow-hidden rounded-2xl border border-gray-100">
                  <div className="h-52 animate-pulse bg-gray-200" />
                  <div className="space-y-4 p-5">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-gray-200" />
                    <div className="h-6 w-3/4 animate-pulse rounded bg-gray-200" />
                    <div className="h-4 w-full animate-pulse rounded bg-gray-200" />
                    <div className="h-10 animate-pulse rounded bg-gray-200" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {!loading && error && (
            <div className="rounded-2xl bg-red-50 px-6 py-12 text-center">
              <FaExclamationCircle className="mx-auto text-4xl text-red-400" />

              <p className="mt-4 font-semibold text-gray-800">{error}</p>

              <button
                onClick={() => window.location.reload()}
                className="mt-5 rounded-full bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Try Again
              </button>
            </div>
          )}

          {/* No Events */}
          {!loading && !error && upcomingEvents.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-16 text-center">
              <FaRegCalendarCheck className="mx-auto text-5xl text-violet-400" />

              <h3 className="mt-5 text-xl font-bold text-gray-800">No Upcoming Events Found</h3>

              <p className="mt-2 text-gray-500">Try changing your search filters or explore all events.</p>

              <button
                onClick={() => {
                  setSearch("");
                  setLocation("");
                  setCategory("");
                  setDate("");
                }}
                className="mt-6 rounded-full bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
              >
                Clear Filters
              </button>
            </div>
          )}

          {/* Event Cards */}
          {!loading && !error && upcomingEvents.length > 0 && (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((event) => (
                <div
                  key={event._id}
                  className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  {/* Event Image */}
                  <div className="relative h-56 overflow-hidden bg-gradient-to-br from-violet-600 to-fuchsia-500">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white">
                        <FaTicketAlt className="text-6xl opacity-40" />
                      </div>
                    )}

                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-violet-700 shadow">
                      {event.category}
                    </span>

                    <span className="absolute bottom-4 right-4 rounded-lg bg-gray-950/80 px-4 py-2 text-sm font-bold text-white backdrop-blur">
                      {formatPrice(event.ticketPrice)}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-sm font-medium text-violet-600">
                      <FaCalendarAlt />
                      {formatDate(event.date)}
                    </div>

                    <h3 className="mt-4 line-clamp-1 text-xl font-bold text-gray-900 transition group-hover:text-violet-600">{event.title}</h3>

                    <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">{event.description}</p>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-gray-100 pt-5">
                      <div className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
                        <FaMapMarkerAlt className="shrink-0 text-violet-500" />
                        <span className="truncate">{event.location}</span>
                      </div>

                      <span className="shrink-0 text-xs font-semibold text-gray-500">{event.availableSeats} seats left</span>
                    </div>

                    <Link
                      to={`/events/${event._id}`}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-50 py-3 font-semibold text-violet-700 transition hover:bg-violet-600 hover:text-white"
                    >
                      View Details
                      <FaArrowRight />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* View All */}
          {!loading && !error && upcomingEvents.length > 0 && (
            <div className="mt-12 text-center">
              <Link
                to="/events"
                className="inline-flex items-center gap-3 rounded-full border-2 border-violet-600 px-8 py-3 font-semibold text-violet-600 transition hover:bg-violet-600 hover:text-white"
              >
                Discover More Events
                <FaArrowRight />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}

      <section className="px-5 pb-20 sm:px-8 lg:px-10">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-violet-700 via-purple-700 to-fuchsia-600 px-7 py-16 text-center sm:px-12">
          <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border-[35px] border-white/10" />

          <div className="relative">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Ready for Your Next Adventure?</h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-violet-100">
              Explore exciting experiences, connect with people and make memories that last a lifetime.
            </p>

            <Link
              to="/events"
              className="mt-8 inline-flex items-center gap-3 rounded-full bg-white px-8 py-4 font-bold text-violet-700 shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
            >
              Explore Events
              <FaArrowRight />
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}

      <footer className="bg-gray-950 text-gray-400">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-500 text-white">
                <FaTicketAlt className="text-xl" />
              </div>

              <span className="text-2xl font-extrabold text-white">
                Event<span className="text-violet-400">Hub</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7">Your destination for discovering amazing events and creating unforgettable memories.</p>

            <div className="mt-6 flex gap-3">
              {[FaInstagram, FaFacebookF, FaTwitter, FaLinkedinIn].map((Icon, index) => (
                <a
                  key={index}
                  href="#"
                  aria-label={["Instagram", "Facebook", "Twitter", "LinkedIn"][index]}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-violet-600"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold text-white">Quick Links</h3>

            <ul className="mt-6 space-y-4 text-sm">
              <li>
                <Link to="/" className="transition hover:text-violet-400">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/events" className="transition hover:text-violet-400">
                  Explore Events
                </Link>
              </li>

              <li>
                <Link to="/login" className="transition hover:text-violet-400">
                  Login
                </Link>
              </li>

              <li>
                <Link to="/register" className="transition hover:text-violet-400">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-lg font-bold text-white">Popular Categories</h3>

            <ul className="mt-6 space-y-4 text-sm">
              {categories.length > 0 ? (
                categories.map((item) => (
                  <li key={item}>
                    <button onClick={() => handleCategorySelect(item)} className="text-left transition hover:text-violet-400">
                      {item}
                    </button>
                  </li>
                ))
              ) : (
                <li className="text-gray-500">No categories available yet.</li>
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-bold text-white">Get in Touch</h3>

            <p className="mt-6 text-sm leading-7">Have questions or need help with your bookings? We'd love to hear from you.</p>

            <a href="mailto:support@eventhub.com" className="mt-5 inline-block font-semibold text-violet-400 transition hover:text-violet-300">
              support@eventhub.com
            </a>

            <p className="mt-4 text-sm">Discover more. Experience more.</p>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-7 text-center text-sm sm:px-8 md:flex-row lg:px-10">
            <p>© {new Date().getFullYear()} EventHub. All rights reserved.</p>

            <div className="flex gap-6">
              <Link to="/" className="transition hover:text-white">
                Privacy Policy
              </Link>

              <Link to="/" className="transition hover:text-white">
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
