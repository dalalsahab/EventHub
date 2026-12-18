import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import api from "../utils/axios";

import { FaSearch, FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaArrowRight, FaSlidersH, FaExclamationCircle } from "react-icons/fa";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sortBy, setSortBy] = useState("date");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch all events from backend
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get("/events");

        setEvents(Array.isArray(data) ? data : data.events || []);
      } catch (err) {
        console.error("Error fetching events:", err);
        setError(err.response?.data?.message || "Unable to load events. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Get unique categories from events
  const categories = useMemo(() => {
    return ["All", ...new Set(events.map((event) => event.category).filter(Boolean))];
  }, [events]);

  // Search, filter and sort events
  const filteredEvents = useMemo(() => {
    let result = [...events];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((event) =>
        [event.title, event.description, event.category, event.location].filter(Boolean).some((value) => value.toLowerCase().includes(query)),
      );
    }

    if (category !== "All") {
      result = result.filter((event) => event.category === category);
    }

    result.sort((a, b) => {
      if (sortBy === "priceLow") {
        return a.ticketPrice - b.ticketPrice;
      }

      if (sortBy === "priceHigh") {
        return b.ticketPrice - a.ticketPrice;
      }

      if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      }

      return new Date(a.date) - new Date(b.date);
    });

    return result;
  }, [events, search, category, sortBy]);

  const formatPrice = (price) => {
    return Number(price) === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`;
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-[#f8f7fc]">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#090514] px-5 py-20 text-white sm:py-24">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet-700/30 blur-[120px]" />
        <div className="absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm text-violet-200 backdrop-blur">
            <FaTicketAlt className="text-fuchsia-400" />
            Discover. Experience. Celebrate.
          </span>

          <h1 className="mt-7 text-4xl font-extrabold leading-tight sm:text-6xl">
            Explore Events.
            <br />
            <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">Create Memories.</span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-gray-300 sm:text-lg">
            Find concerts, workshops, conferences and experiences worth remembering. Your next unforgettable moment starts here.
          </p>

          {/* SEARCH BAR */}
          <div className="mx-auto mt-10 flex max-w-3xl items-center gap-3 rounded-2xl bg-white p-2 shadow-2xl sm:rounded-full">
            <FaSearch className="ml-4 shrink-0 text-lg text-violet-500" />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by event name, category or location..."
              className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm text-gray-800 outline-none placeholder:text-gray-400 sm:text-base"
            />

            <button
              onClick={() =>
                window.scrollTo({
                  top: 650,
                  behavior: "smooth",
                })
              }
              className="rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 px-6 py-3 font-semibold text-white transition hover:opacity-90 sm:rounded-full"
            >
              Search
            </button>
          </div>
        </div>
      </section>

      {/* EVENTS SECTION */}
      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        {/* Heading */}
        <div className="mb-9 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[3px] text-violet-600">Find Your Experience</p>

            <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Explore All Events</h2>

            <p className="mt-3 text-gray-500">Discover something exciting happening around you.</p>
          </div>

          <p className="font-semibold text-gray-500">{filteredEvents.length} events found</p>
        </div>

        {/* FILTERS */}
        <div className="mb-9 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2 font-bold text-gray-800">
            <FaSlidersH className="text-violet-600" />
            Filter Events
          </div>

          {/* Category buttons */}
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                onClick={() => setCategory(item)}
                className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
                  category === item
                    ? "bg-gradient-to-r from-violet-600 to-fuchsia-500 text-white shadow-md"
                    : "bg-gray-100 text-gray-600 hover:bg-violet-50 hover:text-violet-700"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          {/* Sorting */}
          <div className="mt-5 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">Showing {filteredEvents.length} matching events</p>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-violet-500"
            >
              <option value="date">Sort by: Upcoming</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
              <option value="title">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div key={item} className="h-96 animate-pulse rounded-3xl bg-gray-200" />
            ))}
          </div>
        )}

        {/* ERROR STATE */}
        {!loading && error && (
          <div className="rounded-2xl bg-red-50 p-10 text-center">
            <FaExclamationCircle className="mx-auto text-4xl text-red-500" />

            <p className="mt-4 font-semibold text-red-700">{error}</p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 rounded-full bg-red-600 px-6 py-2 font-semibold text-white hover:bg-red-700"
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredEvents.length === 0 && (
          <div className="rounded-3xl border border-gray-100 bg-white px-5 py-16 text-center">
            <FaSearch className="mx-auto text-5xl text-violet-300" />

            <h3 className="mt-5 text-2xl font-bold text-gray-800">No Events Found</h3>

            <p className="mt-3 text-gray-500">Try changing your search or selecting another category.</p>

            <button
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-6 rounded-full bg-violet-600 px-7 py-3 font-semibold text-white hover:bg-violet-700"
            >
              Clear Filters
            </button>
          </div>
        )}

        {/* EVENT CARDS */}
        {!loading && !error && filteredEvents.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEvents.map((event) => {
              const soldOut = Number(event.availableSeats) <= 0;

              const seatPercentage = event.totalSeats > 0 ? Math.min(100, Math.max(0, (event.availableSeats / event.totalSeats) * 100)) : 0;

              return (
                <article
                  key={event._id}
                  className="group overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  {/* Image */}
                  <div className="relative h-56 overflow-hidden bg-gradient-to-br from-violet-200 to-fuchsia-200">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-5xl font-extrabold text-violet-500/50">
                        <FaTicketAlt />
                      </div>
                    )}

                    <div className="absolute left-4 top-4 rounded-full bg-white/95 px-4 py-2 text-xs font-bold text-violet-700 shadow">
                      {event.category}
                    </div>

                    <div className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-gray-900 shadow">
                      {formatPrice(event.ticketPrice)}
                    </div>

                    {soldOut && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <span className="rounded-full bg-white px-5 py-2 font-bold text-red-600">SOLD OUT</span>
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="line-clamp-1 text-xl font-extrabold text-gray-900 transition group-hover:text-violet-700">{event.title}</h3>

                    <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">{event.description}</p>

                    <div className="mt-5 space-y-3 text-sm text-gray-600">
                      <div className="flex items-center gap-3">
                        <FaCalendarAlt className="shrink-0 text-violet-500" />
                        <span>{formatDate(event.date)}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <FaMapMarkerAlt className="shrink-0 text-violet-500" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                    </div>

                    {/* Seat Availability */}
                    <div className="mt-6">
                      <div className="mb-2 flex justify-between text-xs font-semibold">
                        <span className="text-gray-500">Seat Availability</span>

                        <span className={soldOut ? "text-red-500" : "text-violet-600"}>
                          {event.availableSeats} / {event.totalSeats} left
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500"
                          style={{ width: `${seatPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Details Button */}
                    <Link
                      to={`/events/${event._id}`}
                      className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-50 py-3 font-bold text-violet-700 transition hover:bg-gradient-to-r hover:from-violet-600 hover:to-fuchsia-500 hover:text-white"
                    >
                      View Details
                      <FaArrowRight />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* BOTTOM CTA */}
      <section className="px-5 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto max-w-7xl rounded-3xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-8 py-12 text-center text-white">
          <h2 className="text-3xl font-extrabold">Ready to Make Memories?</h2>

          <p className="mx-auto mt-3 max-w-xl text-violet-100">Discover your next experience and be part of something unforgettable.</p>

          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-3 rounded-full bg-white px-7 py-3 font-bold text-violet-700 transition hover:-translate-y-1 hover:shadow-lg"
          >
            Back to Home
            <FaArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Events;
