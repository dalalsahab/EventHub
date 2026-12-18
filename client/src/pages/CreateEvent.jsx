import { useState } from "react";
import { FaArrowLeft, FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/axios";

const initialForm = {
  title: "",
  description: "",
  category: "",
  date: "",
  location: "",
  ticketPrice: "0",
  totalSeats: "",
  imageUrl: "",
};

const getLocalDateTime = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 16);
};

const CreateEvent = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((currentForm) => ({ ...currentForm, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await api.post("/events", {
        ...form,
        date: new Date(form.date).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        totalSeats: Number(form.totalSeats),
      });

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.error || "Unable to create event. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClassName =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-10 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-4xl">
        <Link to="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-violet-700">
          <FaArrowLeft />
          Back to dashboard
        </Link>

        <header className="mb-8 mt-6">
          <p className="font-semibold uppercase tracking-wide text-violet-600">Admin control panel</p>
          <h1 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">Create a new event</h1>
          <p className="mt-2 text-gray-500">Add the event details and ticket information to publish it.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <FaCalendarAlt />
              </span>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Event details</h2>
                <p className="text-sm text-gray-500">Tell attendees what the event is about.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                Event name <span className="text-red-500">*</span>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  maxLength={120}
                  placeholder="e.g. Summer Music Festival"
                  className={inputClassName}
                />
              </label>

              <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                Description <span className="text-red-500">*</span>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  rows={5}
                  placeholder="Share what attendees can expect..."
                  className={`${inputClassName} resize-y`}
                />
              </label>

              <label className="text-sm font-semibold text-gray-700">
                Category <span className="text-red-500">*</span>
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  placeholder="e.g. Music"
                  className={inputClassName}
                />
              </label>

              <label className="text-sm font-semibold text-gray-700">
                Event date and time <span className="text-red-500">*</span>
                <input
                  type="datetime-local"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  min={getLocalDateTime()}
                  required
                  className={inputClassName}
                />
              </label>

              <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                <span className="inline-flex items-center gap-2">
                  <FaMapMarkerAlt className="text-violet-500" />
                  Location <span className="text-red-500">*</span>
                </span>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  placeholder="Venue, city or online"
                  className={inputClassName}
                />
              </label>

              <label className="text-sm font-semibold text-gray-700 sm:col-span-2">
                Event image URL <span className="font-normal text-gray-400">(optional)</span>
                <input
                  type="url"
                  name="imageUrl"
                  value={form.imageUrl}
                  onChange={handleChange}
                  placeholder="https://example.com/event-image.jpg"
                  className={inputClassName}
                />
              </label>
            </div>
          </section>

          <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="rounded-xl bg-violet-100 p-3 text-violet-600">
                <FaTicketAlt />
              </span>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Tickets and capacity</h2>
                <p className="text-sm text-gray-500">Set the ticket price and the number of seats available.</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-semibold text-gray-700">
                Ticket price (₹) <span className="text-red-500">*</span>
                <input
                  type="number"
                  name="ticketPrice"
                  value={form.ticketPrice}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                  className={inputClassName}
                />
                <span className="mt-1 block text-xs font-normal text-gray-400">Enter 0 for a free event.</span>
              </label>

              <label className="text-sm font-semibold text-gray-700">
                Total seats <span className="text-red-500">*</span>
                <input
                  type="number"
                  name="totalSeats"
                  value={form.totalSeats}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  required
                  placeholder="e.g. 150"
                  className={inputClassName}
                />
              </label>
            </div>
          </section>

          {error && (
            <div role="alert" className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Link
              to="/admin"
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-center font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-violet-600 px-7 py-3 font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Creating event..." : "Create event"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
};

export default CreateEvent;
