import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTicketAlt,
  FaArrowLeft,
  FaArrowRight,
  FaUsers,
  FaShieldAlt,
  FaCheckCircle,
  FaExclamationCircle,
  FaRegClock,
} from "react-icons/fa";

import api from "../utils/axios";
import { useAuth } from "../context/AuthContext";

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [otp, setOtp] = useState("");
  const [showOTP, setShowOTP] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [bookingSubmitted, setBookingSubmitted] = useState(false);

  // Fetch selected event
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError("");

        const { data } = await api.get(`/events/${id}`);

        setEvent(data.event || data);
      } catch (err) {
        console.error("Error fetching event:", err);

        setError(err.response?.data?.message || err.response?.data?.error || "Unable to load event details.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  // Format date
  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Format price
  const formatPrice = (price) => {
    return Number(price) === 0 ? "Free" : `₹${Number(price).toLocaleString("en-IN")}`;
  };

  // Handle booking navigation

  const handleBooking = async () => {
    if (!user) {
      navigate("/login", {
        state: { from: `/events/${id}` },
      });
      return;
    }

    setBookingLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      if (!showOTP) {
        // Step 1: Request OTP
        await api.post("/bookings/send-otp");

        setShowOTP(true);
        setSuccessMsg("OTP sent to your registered email. Please verify to continue.");
      } else {
        // Step 2: Verify OTP and create booking
        const { data } = await api.post("/bookings", {
          eventId: event._id,
          otp,
        });

        setSuccessMsg(data.message || "Booking requested! Awaiting admin confirmation.");

        setShowOTP(false);
        setOtp("");
        setBookingSubmitted(true);
      }
    } catch (err) {
      console.error("Booking error:", err);

      setError(err.response?.data?.error || err.response?.data?.message || "Something went wrong. Please try again.");
    } finally {
      setBookingLoading(false);
    }
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 px-5 py-16">
        <div className="mx-auto max-w-7xl animate-pulse">
          <div className="h-8 w-32 rounded bg-gray-200" />
          <div className="mt-8 grid gap-10 lg:grid-cols-3">
            <div className="h-96 rounded-3xl bg-gray-200 lg:col-span-2" />
            <div className="h-96 rounded-3xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  // Error / Not Found State
  if (error || !event) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-5">
        <div className="max-w-md text-center">
          <FaExclamationCircle className="mx-auto text-5xl text-violet-500" />

          <h2 className="mt-5 text-2xl font-bold text-gray-900">Event Not Found</h2>

          <p className="mt-3 text-gray-500">{error || "The event you are looking for does not exist."}</p>

          <Link
            to="/events"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-violet-600 px-7 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            <FaArrowLeft />
            Explore Events
          </Link>
        </div>
      </div>
    );
  }

  const isSoldOut = Number(event.availableSeats) <= 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ================= EVENT HERO ================= */}

      <section className="relative overflow-hidden bg-gray-950">
        <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-violet-700/30 blur-[120px]" />
        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-fuchsia-600/20 blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-10 sm:px-8 lg:px-10">
          <Link to="/events" className="inline-flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-white">
            <FaArrowLeft />
            Back to Events
          </Link>

          <div className="mt-8 grid items-center gap-10 lg:grid-cols-2">
            {/* Event Image */}
            <div className="relative h-72 overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-500 shadow-2xl sm:h-96">
              {event.imageUrl ? (
                <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-white">
                  <FaTicketAlt className="text-8xl opacity-40" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

              <span className="absolute bottom-6 left-6 rounded-full bg-white/95 px-5 py-2 text-sm font-bold text-violet-700">{event.category}</span>
            </div>

            {/* Event Information */}
            <div className="text-white">
              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-violet-200">
                Discover Something Amazing
              </span>

              <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-5xl">{event.title}</h1>

              <p className="mt-6 line-clamp-4 text-base leading-8 text-gray-300">{event.description}</p>

              <div className="mt-8 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-xl text-violet-300">
                    <FaCalendarAlt />
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Event Date</p>
                    <p className="font-semibold">{formatDate(event.date)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-xl text-violet-300">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Event Location</p>
                    <p className="font-semibold">{event.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-xl text-violet-300">
                    <FaTicketAlt />
                  </div>

                  <div>
                    <p className="text-sm text-gray-400">Ticket Price</p>
                    <p className="font-semibold">{formatPrice(event.ticketPrice)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= EVENT DETAILS ================= */}

      <section className="px-5 py-16 sm:px-8 lg:px-10">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-3">
          {/* Left Content */}
          <div className="space-y-10 lg:col-span-2">
            {/* About Event */}
            <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
              <span className="text-sm font-bold uppercase tracking-[3px] text-violet-600">About The Event</span>

              <h2 className="mt-3 text-3xl font-extrabold text-gray-900">Everything You Need to Know</h2>

              <p className="mt-6 whitespace-pre-line text-base leading-8 text-gray-600">{event.description}</p>
            </div>

            {/* Event Highlights */}
            <div className="rounded-3xl border border-gray-100 bg-white p-7 shadow-sm sm:p-9">
              <h2 className="text-2xl font-extrabold text-gray-900">Event Information</h2>

              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-violet-100 p-3 text-xl text-violet-600">
                    <FaCalendarAlt />
                  </div>

                  <div>
                    <p className="font-bold text-gray-800">Date</p>
                    <p className="mt-1 text-sm text-gray-500">{formatDate(event.date)}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-violet-100 p-3 text-xl text-violet-600">
                    <FaMapMarkerAlt />
                  </div>

                  <div>
                    <p className="font-bold text-gray-800">Location</p>
                    <p className="mt-1 text-sm text-gray-500">{event.location}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-violet-100 p-3 text-xl text-violet-600">
                    <FaTicketAlt />
                  </div>

                  <div>
                    <p className="font-bold text-gray-800">Category</p>
                    <p className="mt-1 text-sm text-gray-500">{event.category}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="rounded-xl bg-violet-100 p-3 text-xl text-violet-600">
                    <FaUsers />
                  </div>

                  <div>
                    <p className="font-bold text-gray-800">Available Seats</p>
                    <p className="mt-1 text-sm text-gray-500">
                      {event.availableSeats} / {event.totalSeats}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Card */}
          <aside>
            <div className="sticky top-28 rounded-3xl border border-gray-100 bg-white p-7 shadow-lg">
              <span className="text-sm font-semibold text-gray-500">Ticket Price</span>

              <h2 className="mt-2 text-4xl font-extrabold text-gray-900">{formatPrice(event.ticketPrice)}</h2>

              <p className="mt-2 text-sm text-gray-500">
                {isSoldOut ? "This event is sold out." : `${event.availableSeats} seats currently available`}
              </p>

              <div className="my-7 h-px bg-gray-100" />

              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <FaCalendarAlt className="text-lg text-violet-500" />
                  <div>
                    <p className="text-xs text-gray-400">Date</p>
                    <p className="text-sm font-semibold text-gray-800">{formatDate(event.date)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FaMapMarkerAlt className="text-lg text-violet-500" />
                  <div>
                    <p className="text-xs text-gray-400">Venue</p>
                    <p className="text-sm font-semibold text-gray-800">{event.location}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FaRegClock className="text-lg text-violet-500" />
                  <div>
                    <p className="text-xs text-gray-400">Booking</p>
                    <p className="text-sm font-semibold text-gray-800">Subject to availability</p>
                  </div>
                </div>
              </div>

              {showOTP && (
                <div className="mt-6">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">Enter Email Verification OTP</label>

                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Enter 6-digit OTP"
                    maxLength={6}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-center text-lg font-bold tracking-[8px] outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
                  />

                  <p className="mt-2 text-xs text-gray-500">Check your registered email for the OTP.</p>
                </div>
              )}

              <button
                onClick={handleBooking}
                disabled={isSoldOut || bookingLoading || bookingSubmitted || (showOTP && otp.length !== 6)}
                className="mt-8 flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-4 font-bold text-white shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-50"
              >
                {bookingSubmitted
                  ? "Booking Requested"
                  : bookingLoading
                    ? "Processing..."
                    : showOTP
                      ? "Verify OTP & Book"
                      : isSoldOut
                        ? "Sold Out"
                        : "Book Tickets"}

                {!bookingLoading && !bookingSubmitted && <FaArrowRight />}
              </button>

              {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-center text-sm text-red-600">{error}</p>}

              {successMsg && <p className="mt-4 rounded-xl bg-green-50 p-3 text-center text-sm text-green-700">{successMsg}</p>}

              {!user && !isSoldOut && <p className="mt-3 text-center text-xs text-gray-400">Login required to book this event.</p>}

              <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-500">
                <FaShieldAlt className="text-green-500" />
                Secure booking experience
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* ================= BOTTOM CTA ================= */}

      <section className="px-5 pb-16 sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 rounded-3xl bg-gradient-to-r from-violet-700 to-fuchsia-600 px-8 py-10 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="text-2xl font-extrabold text-white">Looking for more experiences?</h2>

            <p className="mt-2 text-violet-100">Explore more events and find your next favourite.</p>
          </div>

          <Link
            to="/events"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-white px-7 py-3 font-bold text-violet-700 transition hover:-translate-y-1 hover:shadow-lg"
          >
            Explore Events
            <FaArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default EventDetails;
