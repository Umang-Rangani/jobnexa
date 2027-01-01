import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";

export async function POST() {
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

    // 2. Find user
    const user = await User.findById(auth.user.id);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 },
      );
    }

    // 3. Verify both email OTPs
    if (
      !user.emailChangeOldEmailVerified ||
      !user.emailChangeNewEmailVerified ||
      !user.pendingEmail
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Please verify both your current and new email addresses.",
        },
        { status: 403 },
      );
    }

    const newEmail = user.pendingEmail.toLowerCase().trim();

    // 4. Prevent same email
    if (newEmail === user.email.toLowerCase()) {
      return NextResponse.json(
        {
          success: false,
          message: "New email must be different from your current email.",
        },
        { status: 400 },
      );
    }

    // 5. Check email availability again
    const existingUser = await User.findOne({
      email: newEmail,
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

    // 6. Update email
    user.email = newEmail;
    user.isEmailVerified = true;

    // 7. Clear email change verification data
    user.pendingEmail = null;
    user.emailChangeOTPHash = null;
    user.emailChangeOTPExpires = null;
    user.emailChangeOTPAttempts = 0;
    user.emailChangeOTPLastSentAt = null;
    user.emailChangeOldEmailVerified = false;
    user.emailChangeNewEmailVerified = false;

    // 8. Invalidate existing login sessions
    user.tokenVersion = (user.tokenVersion || 0) + 1;

    await user.save();

    // 9. Success response
    return NextResponse.json(
      {
        success: true,
        message:
          "Email address changed successfully. Please login again with your new email.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Change email error:", error);

    if (error.code === 11000) {
      return NextResponse.json(
        {
          success: false,
          message: "This email address is already registered.",
        },
        { status: 409 },
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to change email. Please try again.",
      },
      { status: 500 },
    );
  }
}
