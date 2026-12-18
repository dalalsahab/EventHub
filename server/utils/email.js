const nodemailer = require("nodemailer");
const dotenv = require("dotenv");

dotenv.config();

// Create email transporter
const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 587,
    secure: false,
    requireTLS: true,

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

// Send Booking Confirmation Email
const sendBookingEmail = async (userEmail, userName, eventTitle, bookingId) => {
    try {
        const mailOptions = {
            from: `"Eventora" <${process.env.EMAIL_USER}>`,
            to: userEmail,
            subject: `Booking Confirmed: ${eventTitle}`,

            text: `Hi ${userName}, your booking for ${eventTitle} is successfully confirmed. Thank you for choosing Eventora!`,

            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Booking Confirmed</title>
                </head>
                <body style="margin: 0; padding: 0; background-color: #f3f4f8; font-family: Arial, Helvetica, sans-serif;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f8; padding: 35px 10px;">
                        <tr>
                            <td align="center">
                                <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: #ffffff; border-radius: 14px; overflow: hidden;">

                                    <!-- Header -->
                                    <tr>
                                        <td align="center" style="background-color: #17152f; padding: 32px 20px;">
                                            <h1 style="margin: 0; color: #ffffff; font-size: 30px; letter-spacing: 1px;">
                                                Eventora<span style="color: #a78bfa;">.</span>
                                            </h1>
                                            <p style="color: #c4b5fd; font-size: 12px; margin: 8px 0 0; letter-spacing: 2px;">
                                                DISCOVER. BOOK. EXPERIENCE.
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- Main Content -->
                                    <tr>
                                        <td style="padding: 35px 30px; text-align: center;">
                                            <h2 style="color: #25233a; font-size: 24px; margin: 0 0 15px;">
                                                Booking Confirmed!
                                            </h2>

                                            <p style="color: #666579; font-size: 15px; line-height: 1.7;">
                                                Hi <strong>${userName}</strong>,
                                            </p>

                                            <p style="color: #666579; font-size: 15px; line-height: 1.7;">
                                                Great news! Your booking has been successfully confirmed. We're excited to have you join us!
                                            </p>

                                            <!-- Event Details -->
                                            <!-- Booking Reference -->
                                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 15px 0;">
                                                <tr>
                                                    <td align="center" style="background-color: #f8f7fc; border-radius: 8px; padding: 15px;">
                                                        <p style="color: #77718f; font-size: 11px; letter-spacing: 2px; margin: 0 0 8px;">
                                                            BOOKING REFERENCE
                                                        </p>
                                                        <p style="color: #5b43bd; font-size: 14px; font-weight: bold; margin: 0; word-break: break-all;">
                                                            ${bookingId}
                                                        </p>
                                                    </td>
                                                </tr>
                                            </table>

                                            <p style="color: #666579; font-size: 14px; line-height: 1.7;">
                                                Please keep this email for your reference. We look forward to seeing you at the event!
                                            </p>

                                            <p style="color: #777; font-size: 13px; margin-top: 25px;">
                                                Thank you for choosing Eventora.
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- Footer -->
                                    <tr>
                                        <td align="center" style="background-color: #f8f7fc; padding: 22px; border-top: 1px solid #eeeeF3;">
                                            <p style="color: #5b43bd; font-size: 14px; font-weight: bold; margin: 0 0 8px;">
                                                Making Every Event Memorable!
                                            </p>
                                            <p style="color: #999; font-size: 11px; margin: 0; line-height: 1.6;">
                                                © ${new Date().getFullYear()} Eventora. All rights reserved.
                                                <br>This is an automated email. Please do not reply.
                                            </p>
                                        </td>
                                    </tr>

                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `,
        };

        const info = await transporter.sendMail(mailOptions);

        console.log(`Booking confirmation email sent to ${userEmail}`);

        return info;
    } catch (error) {
        console.error("Error sending booking email:", error);
        throw error;
    }
};

// Send OTP Email
const sendOtpEmail = async (email, otp, type) => {
    try {
        // Customize email according to OTP type
        const isVerification = type === "account_verification";

        const title = isVerification ? "Verify Your Email Address" : "Confirm Your Event Booking";

        const message = isVerification
            ? "Use the verification code below to complete your Eventora account registration."
            : "Use the following OTP to verify and confirm your event booking.";

        const subject = isVerification ? "Verify Your Eventora Account" : "Eventora - Booking Verification OTP";

        const mailOptions = {
            from: `"Eventora" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: subject,
            text: `${title}\n\nYour OTP is ${otp}.\nThis code expires in 5 minutes.`,

            html: `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>${title}</title>
                </head>
                <body style="margin: 0; padding: 0; background-color: #f3f4f8; font-family: Arial, Helvetica, sans-serif;">
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f8; padding: 35px 10px;">
                        <tr>
                            <td align="center">
                                <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 520px; background-color: #ffffff; border-radius: 14px; overflow: hidden;">

                                    <!-- Header -->
                                    <tr>
                                        <td align="center" style="background-color: #17152f; padding: 32px 20px;">
                                            <h1 style="margin: 0; color: #ffffff; font-size: 30px; letter-spacing: 1px;">
                                                Eventora<span style="color: #a78bfa;">.</span>
                                            </h1>
                                            <p style="color: #c4b5fd; font-size: 12px; margin: 8px 0 0; letter-spacing: 2px;">
                                                DISCOVER. BOOK. EXPERIENCE.
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- Main Content -->
                                    <tr>
                                        <td style="padding: 35px 30px;">
                                            <h2 style="color: #25233a; font-size: 23px; margin: 0 0 15px; text-align: center;">
                                                ${title}
                                            </h2>

                                            <p style="color: #666579; font-size: 15px; line-height: 1.7; text-align: center; margin-bottom: 25px;">
                                                Hello!<br><br>${message}
                                            </p>

                                            <!-- OTP Box -->
                                            <table width="100%" cellpadding="0" cellspacing="0">
                                                <tr>
                                                    <td align="center" style="background-color: #f4f1ff; border: 1px dashed #9b87e8; border-radius: 10px; padding: 22px 10px;">
                                                        <p style="color: #77718f; font-size: 12px; letter-spacing: 2px; margin: 0 0 12px;">
                                                            YOUR VERIFICATION CODE
                                                        </p>
                                                        <h1 style="color: #5b43bd; font-size: 34px; letter-spacing: 9px; margin: 0;">
                                                            ${otp}
                                                        </h1>
                                                    </td>
                                                </tr>
                                            </table>

                                            <!-- Expiry Notice -->
                                            <p style="color: #e08b36; font-size: 13px; text-align: center; margin: 22px 0;">
                                                ⏱ This OTP will expire in 5 minutes.
                                            </p>

                                            <p style="color: #777; font-size: 13px; line-height: 1.7; text-align: center;">
                                                Please do not share this code with anyone. Eventora will never ask you to share your OTP.
                                            </p>

                                            <p style="color: #777; font-size: 13px; line-height: 1.7; text-align: center;">
                                                If you did not request this code, you can safely ignore this email.
                                            </p>
                                        </td>
                                    </tr>

                                    <!-- Footer -->
                                    <tr>
                                        <td align="center" style="background-color: #f8f7fc; padding: 22px; border-top: 1px solid #eeeeF3;">
                                            <p style="color: #5b43bd; font-size: 14px; font-weight: bold; margin: 0 0 8px;">
                                                Thank you for choosing Eventora!
                                            </p>
                                            <p style="color: #999; font-size: 11px; margin: 0; line-height: 1.6;">
                                                © ${new Date().getFullYear()} Eventora. All rights reserved.
                                                <br>This is an automated email. Please do not reply.
                                            </p>
                                        </td>
                                    </tr>

                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
            `,
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);
        console.log(`OTP email sent successfully to ${email}`);
        return info;
    } catch (error) {
        console.error("Error sending OTP email:", error);
        throw error;
    }
};

module.exports = {
    transporter,
    sendBookingEmail,
    sendOtpEmail,
};
