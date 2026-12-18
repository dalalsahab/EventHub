const mongoose = require("mongoose");
const Booking = require("../models/Bookings");
const Event = require("../models/Event");
const OTP = require("../models/OTP");
const { sendOtpEmail, sendBookingEmail } = require("../utils/email");
const { randomInt } = require("crypto");


const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// 1. Send Booking OTP
exports.sendBookingOtp = async (req, res) => {
  try {
    const email = req.user.email;
    const otp = randomInt(100000, 1000000).toString();

    // Remove previous booking OTPs
    await OTP.deleteMany({
      email,
      action: "event_booking",
    });

    await OTP.create({
      email,
      otp,
      action: "event_booking",
    });

    await sendOtpEmail(email, otp, "event_booking");

    return res.status(200).json({
      message: "Booking OTP sent successfully",
    });
  } catch (error) {
    console.error("Send Booking OTP Error:", error);

    return res.status(500).json({
      error: "Unable to send OTP. Please try again.",
    });
  }
};

// 2. Verify OTP and Create Booking Request
exports.bookEvent = async (req, res) => {
  try {
    const { eventId, otp } = req.body;
    const userId = req.user._id;
    const email = req.user.email;

    if (!eventId || !otp) {
      return res.status(400).json({
        message: "Event ID and OTP are required",
      });
    }

    if (!mongoose.isValidObjectId(eventId)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    // Verify OTP and expiry (5 minutes)
    const otpRecord = await OTP.findOne({
      email,
      otp,
      action: "event_booking",
      createdAt: {
        $gt: new Date(Date.now() - 5 * 60 * 1000),
      },
    });

    if (!otpRecord) {
      return res.status(400).json({
        message: "Invalid or expired OTP",
      });
    }

    // Prevent duplicate bookings
    const existingBooking = await Booking.findOne({
      userId,
      eventId,
      status: { $ne: "cancelled" },
    });

    if (existingBooking) {
      return res.status(400).json({
        message: "You have already booked this event",
      });
    }

    const event = await Event.findById(eventId);

    if (!event) {
      return res.status(404).json({
        message: "Event not found",
      });
    }

    // Pending bookings do not reserve seats.
    // Availability is checked again when admin confirms.
    if (event.availableSeats <= 0) {
      return res.status(400).json({
        message: "No seats available",
      });
    }

    const booking = await Booking.create({
      userId,
      eventId: event._id,
      status: "pending",
      paymentStatus: "non_paid",
      amount: event.ticketPrice,
    });

    // Consume OTP after successful booking creation
    await OTP.deleteMany({
      email,
      action: "event_booking",
    });

    return res.status(201).json({
      message: "Booking requested successfully. Awaiting admin confirmation.",
      booking,
    });
  } catch (error) {
    console.error("Book Event Error:", error);

    return res.status(500).json({
      error: error.message || "Unable to create booking",
    });
  }
};

// 3. Confirm Booking (Admin Only)
exports.confirmBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { paymentStatus } = req.body;

    if (!["paid", "non_paid"].includes(paymentStatus)) {
      return res.status(400).json({
        error: "Invalid payment status",
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: "Invalid booking ID",
      });
    }

    let confirmedBooking;

    // Seat deduction and booking confirmation happen together
    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);

      if (!booking) {
        throw createError("Booking not found", 404);
      }

      if (booking.status === "confirmed") {
        throw createError("Booking is already confirmed", 400);
      }

      if (booking.status === "cancelled") {
        throw createError("Cannot confirm a cancelled booking", 400);
      }

      if (booking.status !== "pending") {
        throw createError("Only pending bookings can be confirmed", 400);
      }

      // Atomically deduct one available seat
      const event = await Event.findOneAndUpdate(
        {
          _id: booking.eventId,
          availableSeats: { $gt: 0 },
        },
        {
          $inc: { availableSeats: -1 },
        },
        {
          new: true,
          session,
        },
      );

      if (!event) {
        throw createError("No seats available", 400);
      }

      booking.status = "confirmed";
      booking.paymentStatus = paymentStatus;

      await booking.save({ session });

      confirmedBooking = booking;
    });

    // Transaction has committed successfully.
    // Fetch populated details for the response and confirmation email.
    let bookingDetails = confirmedBooking;

    try {
      const populatedBooking = await Booking.findById(confirmedBooking._id)
        .populate("eventId")
        .populate("userId");

      if (populatedBooking) {
        bookingDetails = populatedBooking;
      }
    } catch (populateError) {
      console.error("Booking Details Populate Error:", populateError);
    }

    // Email failure must not undo a confirmed booking.
    let emailSent = true;

    try {
      if (!bookingDetails.userId || !bookingDetails.eventId) {
        throw new Error("Booking user or event details are unavailable");
      }

      await sendBookingEmail(
        bookingDetails.userId.email,
        bookingDetails.userId.name,
        bookingDetails.eventId.title,
        bookingDetails._id
      );
    } catch (emailError) {
      emailSent = false;
      console.error("Booking Confirmation Email Error:", emailError);
    }

    return res.status(200).json({
      message: emailSent ? "Booking confirmed successfully" : "Booking confirmed, but confirmation email could not be sent",
      booking: bookingDetails,
      emailSent,
    });
  } catch (error) {
    console.error("Confirm Booking Error:", error);

    return res.status(error.statusCode || 500).json({
      error: error.message || "Unable to confirm booking",
    });
  } finally {
    await session.endSession();
  }
};

// 4. Get My Bookings
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      userId: req.user._id,
    })
      .populate("eventId")
      .sort({ createdAt: -1 });

    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Get My Bookings Error:", error);

    return res.status(500).json({
      error: error.message,
    });
  }
};

// 5. Cancel Booking
exports.cancelBooking = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid booking ID",
      });
    }

    let cancelledBooking;

    await session.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id).session(session);

      if (!booking) {
        throw createError("Booking not found", 404);
      }

      const isOwner = booking.userId.toString() === req.user._id.toString();
      const isAdmin = req.user.role === "admin";

      if (!isOwner && !isAdmin) {
        throw createError("Not authorized to cancel this booking", 403);
      }

      if (booking.status === "cancelled") {
        throw createError("Booking is already cancelled", 400);
      }

      // Restore seat ONLY if booking was confirmed
      if (booking.status === "confirmed") {
        const event = await Event.findOneAndUpdate(
          {
            _id: booking.eventId,
            $expr: {
              $lt: ["$availableSeats", "$totalSeats"],
            },
          },
          {
            $inc: { availableSeats: 1 },
          },
          {
            new: true,
            session,
          },
        );

        if (!event) {
          throw createError("Unable to restore event seat", 400);
        }
      }

      // Pending bookings are cancelled without changing seats
      booking.status = "cancelled";

      await booking.save({ session });

      cancelledBooking = booking;
    });

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking: cancelledBooking,
    });
  } catch (error) {
    console.error("Cancel Booking Error:", error);

    return res.status(error.statusCode || 500).json({
      error: error.message || "Unable to cancel booking",
    });
  } finally {
    await session.endSession();
  }
};


// 6. Get All Bookings (Admin Only)
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("userId", "name email")
      .populate("eventId", "title date location ticketPrice")
      .sort({ createdAt: -1 });

    return res.status(200).json(bookings);
  } catch (error) {
    console.error("Get All Bookings Error:", error);

    return res.status(500).json({
      error: error.message,
    });
  }
};
