import React, { useEffect, useState } from "react";
import { FaCalendarAlt, FaTicketAlt, FaClock, FaCheckCircle, FaPlus, FaTrash, FaMapMarkerAlt } from "react-icons/fa";

import { Link } from "react-router-dom";
import api from "../utils/axios";

const AdminDashboard = () => {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const fetchDashboardData = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);
      setError("");

      const [eventsResponse, bookingsResponse] = await Promise.all([api.get("/events"), api.get("/bookings/all")]);

      setEvents(Array.isArray(eventsResponse.data) ? eventsResponse.data : eventsResponse.data.events || []);

      setBookings(Array.isArray(bookingsResponse.data) ? bookingsResponse.data : bookingsResponse.data.bookings || []);
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Approve booking as paid or unpaid
  const handleApprove = async (bookingId, paymentStatus) => {
    const message = paymentStatus === "paid" ? "Approve this booking as PAID?" : "Reserve a seat without payment confirmation?";

    if (!window.confirm(message)) return;

    try {
      setActionLoading(bookingId);

      await api.put(`/bookings/${bookingId}/confirm`, {
        paymentStatus,
      });

      await fetchDashboardData(false);

      alert(paymentStatus === "paid" ? "Booking approved as paid!" : "Booking approved and seat reserved!");
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || "Unable to approve booking.");
    } finally {
      setActionLoading("");
    }
  };

  // Reject booking
  const handleReject = async (bookingId) => {
    if (!window.confirm("Are you sure you want to reject this booking?")) {
      return;
    }

    try {
      setActionLoading(bookingId);

      await api.delete(`/bookings/${bookingId}`);

      await fetchDashboardData(false);

      alert("Booking rejected successfully!");
    } catch (err) {
      alert(err.response?.data?.error || err.response?.data?.message || "Unable to reject booking.");
    } finally {
      setActionLoading("");
    }
  };

  // Delete event
  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setActionLoading(eventId);

      await api.delete(`/events/${eventId}`);

      await fetchDashboardData(false);
    } catch (err) {
      alert(err.response?.data?.error || "Unable to delete event.");
    } finally {
      setActionLoading("");
    }
  };

  const pending = bookings.filter((booking) => booking.status === "pending").length;

  const confirmed = bookings.filter((booking) => booking.status === "confirmed").length;

  const stats = [
    {
      title: "Total Events",
      value: events.length,
      icon: <FaCalendarAlt />,
      color: "bg-violet-100 text-violet-600",
    },
    {
      title: "Total Bookings",
      value: bookings.length,
      icon: <FaTicketAlt />,
      color: "bg-blue-100 text-blue-600",
    },
    {
      title: "Pending Requests",
      value: pending,
      icon: <FaClock />,
      color: "bg-amber-100 text-amber-600",
    },
    {
      title: "Confirmed Bookings",
      value: confirmed,
      icon: <FaCheckCircle />,
      color: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-semibold text-violet-600">ADMIN CONTROL PANEL</p>

            <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Dashboard Overview</h1>

            <p className="mt-2 text-gray-500">Manage events and monitor booking activity.</p>
          </div>

          <Link
            to="/admin/events/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700"
          >
            <FaPlus /> Create Event
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
            <button onClick={() => fetchDashboardData()} className="ml-3 font-bold underline">
              Retry
            </button>
          </div>
        )}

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

        {/* Booking Requests */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900">Booking Requests</h2>

            <p className="mt-1 text-sm text-gray-500">Approve paid or unpaid bookings, or reject requests.</p>
          </div>

          {loading ? (
            <p className="p-10 text-center text-gray-500">Loading bookings...</p>
          ) : bookings.length === 0 ? (
            <p className="p-10 text-center text-gray-500">No booking requests found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Event</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Booking Status</th>
                    <th className="px-6 py-4">Payment</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {bookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="px-6 py-5">
                        <p className="font-semibold text-gray-900">{booking.userId?.name || "Unknown User"}</p>

                        <p className="text-xs text-gray-500">{booking.userId?.email || "—"}</p>
                      </td>

                      <td className="px-6 py-5 font-medium text-gray-800">{booking.eventId?.title || "Event unavailable"}</td>

                      <td className="px-6 py-5 text-gray-700">₹{booking.amount}</td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                            booking.status === "confirmed"
                              ? "bg-green-100 text-green-700"
                              : booking.status === "pending"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-red-100 text-red-700"
                          }`}
                        >
                          {booking.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            booking.paymentStatus === "paid" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {booking.paymentStatus === "paid" ? "PAID" : "NOT PAID"}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {booking.status === "pending" ? (
                          <div className="flex min-w-[190px] flex-col gap-2">
                            <button
                              onClick={() => handleApprove(booking._id, "paid")}
                              disabled={actionLoading === booking._id}
                              className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {actionLoading === booking._id ? "Processing..." : "✓ Approve as Paid"}
                            </button>

                            <button
                              onClick={() => handleApprove(booking._id, "non_paid")}
                              disabled={actionLoading === booking._id}
                              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                            >
                              ✓ Approve as Reserved
                            </button>

                            <button
                              onClick={() => handleReject(booking._id)}
                              disabled={actionLoading === booking._id}
                              className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              ✕ Reject
                            </button>
                          </div>
                        ) : (
                          <span className="text-gray-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Event Management */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-6 sm:p-8">
            <h2 className="text-2xl font-bold text-gray-900">Manage Events</h2>

            <p className="mt-1 text-sm text-gray-500">View and manage published events.</p>
          </div>

          {loading ? (
            <p className="p-10 text-center text-gray-500">Loading events...</p>
          ) : events.length === 0 ? (
            <p className="p-10 text-center text-gray-500">No events available.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {events.map((event) => (
                <div key={event._id} className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
                  <div className="h-20 w-full overflow-hidden rounded-xl bg-violet-100 sm:w-28">
                    {event.imageUrl && <img src={event.imageUrl} alt={event.title} className="h-full w-full object-cover" />}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900">{event.title}</h3>

                    <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                      <FaMapMarkerAlt className="text-violet-500" />
                      {event.location}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {event.availableSeats} / {event.totalSeats} seats available
                    </p>
                  </div>

                  <button
                    onClick={() => handleDeleteEvent(event._id)}
                    disabled={actionLoading === event._id}
                    className="flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    <FaTrash />
                    {actionLoading === event._id ? "Deleting..." : "Delete"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
