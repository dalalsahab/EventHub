import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTicketAlt, FaClock, FaCheckCircle, FaTimesCircle, FaCalendarAlt, FaMapMarkerAlt, FaRupeeSign, FaArrowRight } from "react-icons/fa";

import api from "../utils/axios";
import { useAuth } from "../context/AuthContext";

const UserDashboard = () => {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const currentUser = user?.user || user;

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const { data } = await api.get("/bookings/my");
      setBookings(Array.isArray(data) ? data : data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Unable to load your bookings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    const confirmed = window.confirm("Are you sure you want to cancel this booking?");

    if (!confirmed) return;

    try {
      setActionLoading(bookingId);

      await api.delete(`/bookings/${bookingId}`);

      await fetchBookings();
    } catch (err) {
      alert(err.response?.data?.message || err.response?.data?.error || "Unable to cancel booking.");
    } finally {
      setActionLoading("");
    }
  };

  const pending = bookings.filter((booking) => booking.status === "pending").length;

  const confirmed = bookings.filter((booking) => booking.status === "confirmed").length;

  const cancelled = bookings.filter((booking) => booking.status === "cancelled").length;

  const stats = [
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: <FaTicketAlt />,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Pending",
      value: pending,
      icon: <FaClock />,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Confirmed",
      value: confirmed,
      icon: <FaCheckCircle />,
      color: "bg-green-100 text-green-600",
    },
    {
      title: "Cancelled",
      value: cancelled,
      icon: <FaTimesCircle />,
      color: "bg-red-100 text-red-600",
    },
  ];

  const statusStyle = {
    pending: "bg-amber-100 text-amber-700",
    confirmed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-violet-600">MY ACCOUNT</p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Welcome, {currentUser?.name || "User"}!</h1>

            <p className="mt-2 text-gray-500">Manage your bookings and discover new experiences.</p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            Explore Events <FaArrowRight />
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{stat.title}</p>
                  <h2 className="mt-2 text-3xl font-extrabold text-gray-900">{loading ? "—" : stat.value}</h2>
                </div>

                <div className={`rounded-xl p-4 text-xl ${stat.color}`}>{stat.icon}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Booking History */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
            <p className="mt-1 text-sm text-gray-500">Track and manage all your event bookings.</p>
          </div>

          {loading ? (
            <div className="p-10 text-center text-gray-500">Loading your bookings...</div>
          ) : error ? (
            <div className="p-10 text-center text-red-600">
              {error}
              <button onClick={fetchBookings} className="ml-3 font-semibold text-violet-600">
                Retry
              </button>
            </div>
          ) : bookings.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <FaTicketAlt className="mx-auto text-5xl text-violet-300" />

              <h3 className="mt-5 text-xl font-bold text-gray-900">No bookings yet</h3>

              <p className="mt-2 text-gray-500">Your next great experience is waiting for you.</p>

              <Link to="/events" className="mt-6 inline-block rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-700">
                Explore Events
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {bookings.map((booking) => {
                const event = booking.eventId;

                return (
                  <div key={booking._id} className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-violet-100 sm:w-32">
                      {event?.imageUrl ? (
                        <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-3xl text-violet-500">
                          <FaTicketAlt />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-lg font-bold text-gray-900">{event?.title || "Event unavailable"}</h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                            statusStyle[booking.status] || "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-gray-500">
                        <span className="flex items-center gap-2">
                          <FaCalendarAlt className="text-violet-500" />
                          {event?.date ? new Date(event.date).toLocaleDateString("en-IN") : "Date unavailable"}
                        </span>

                        <span className="flex items-center gap-2">
                          <FaMapMarkerAlt className="text-violet-500" />
                          {event?.location || "Location unavailable"}
                        </span>

                        <span className="flex items-center gap-2">
                          <FaRupeeSign className="text-violet-500" />
                          {booking.amount}
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-gray-400">Booking ID: {booking._id}</p>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-3">
                      {event?._id && (
                        <Link
                          to={`/events/${event._id}`}
                          className="rounded-xl border border-violet-200 px-4 py-2 text-sm font-semibold text-violet-600 hover:bg-violet-50"
                        >
                          View Event
                        </Link>
                      )}

                      {booking.status !== "cancelled" && (
                        <button
                          onClick={() => handleCancel(booking._id)}
                          disabled={actionLoading === booking._id}
                          className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {actionLoading === booking._id ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
