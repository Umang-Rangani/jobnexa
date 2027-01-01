import { NextResponse } from "next/server";
import crypto from "crypto";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function POST(request) {
  try {
    // 1. Authentication
    const auth = await requireRole(["candidate"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }

    await connectDB();

    // 2. Get new email
    const { newEmail } = await request.json();

    if (!newEmail || typeof newEmail !== "string") {
      return NextResponse.json(
        { success: false, message: "New email is required." },
        { status: 400 },
      );
    }

    const normalizedEmail = newEmail.trim().toLowerCase();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address." },
        { status: 400 },
      );
    }

    // 3. Find candidate
    const user = await User.findById(auth.user.id).select(
      "+emailChangeOTPLastSentAt",
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 },
      );
    }

    // 4. Old email verification check
    if (!user.emailChangeOldEmailVerified) {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify your current email first.",
        },
        { status: 403 },
      );
    }

    // 5. Prevent same email
    if (normalizedEmail === user.email.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          message: "New email must be different from your current email.",
        },
        { status: 400 },
      );
    }

    // 6. Check whether email already exists
    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: user._id },
    });

    if (existingUser) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already registered.",
        },
        { status: 409 },
      );
    }

    // 7. Resend cooldown: 60 seconds
    if (user.emailChangeOTPLastSentAt) {
      const elapsed =
        Date.now() - new Date(user.emailChangeOTPLastSentAt).getTime();

      if (elapsed < 60 * 1000) {
        const remaining = Math.ceil((60 * 1000 - elapsed) / 1000);

        return NextResponse.json(
          {
            success: false,
            message: `Please wait ${remaining} seconds before requesting another OTP.`,
          },
          { status: 429 },
        );
      }
    }

    // 8. Generate OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    user.pendingEmail = normalizedEmail;
    user.emailChangeOTPHash = otpHash;
    user.emailChangeOTPExpires = new Date(Date.now() + 5 * 60 * 1000);
    user.emailChangeOTPAttempts = 0;
    user.emailChangeOTPLastSentAt = new Date();
    user.emailChangeNewEmailVerified = false;

    await user.save();

    // 9. Send OTP to new email
    try {
      await sendEmail({
        to: normalizedEmail,
        subject: "Verify Your New Email - JobNexa",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: auto;">
            <h2>Verify Your New Email</h2>
            <p>You requested to change your email address on JobNexa.</p>
            <p>Your verification OTP is:</p>
            <h1 style="letter-spacing: 8px;">${otp}</h1>
            <p>This OTP will expire in 5 minutes.</p>
            <p>If you did not request this change, please ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      user.pendingEmail = null;
      user.emailChangeOTPHash = null;
      user.emailChangeOTPExpires = null;
      user.emailChangeOTPAttempts = 0;
      user.emailChangeOTPLastSentAt = null;
      user.emailChangeNewEmailVerified = false;

      await user.save();

      throw emailError;
    }

    // 10. Success response
    return NextResponse.json(
      {
        success: true,
        message: "OTP sent successfully to your new email address.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Send new email OTP error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to send OTP. Please try again.",
      },
      { status: 500 },
    );
  }
}
