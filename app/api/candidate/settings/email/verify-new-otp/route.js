import { NextResponse } from "next/server";
import crypto from "crypto";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";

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

    // 2. Get OTP
    const { otp } = await request.json();

    if (!otp || !/^\d{6}$/.test(String(otp))) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    // 3. Find user
    const user = await User.findById(auth.user.id).select(
      "+emailChangeOTPHash +emailChangeOTPExpires +emailChangeOTPAttempts",
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 },
      );
    }

    // 4. Check old email verification
    if (!user.emailChangeOldEmailVerified || !user.pendingEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete the previous email verification steps.",
        },
        { status: 403 },
      );
    }

    // 5. Check OTP availability
    if (!user.emailChangeOTPHash || !user.emailChangeOTPExpires) {
      return NextResponse.json(
        { success: false, message: "OTP not found. Please request a new OTP." },
        { status: 400 },
      );
    }

    // 6. Check expiry
    if (user.emailChangeOTPExpires < new Date()) {
      user.emailChangeOTPHash = null;
      user.emailChangeOTPExpires = null;
      user.emailChangeOTPAttempts = 0;
      await user.save();

      return NextResponse.json(
        {
          success: false,
          message: "OTP has expired. Please request a new OTP.",
        },
        { status: 400 },
      );
    }

    // 7. Maximum attempts
    if (user.emailChangeOTPAttempts >= 5) {
      user.emailChangeOTPHash = null;
      user.emailChangeOTPExpires = null;
      user.emailChangeOTPAttempts = 0;
      user.emailChangeNewEmailVerified = false;
      await user.save();

      return NextResponse.json(
        {
          success: false,
          message: "Maximum OTP attempts exceeded. Please request a new OTP.",
        },
        { status: 429 },
      );
    }

    // 8. Compare OTP hash
    const submittedHash = crypto
      .createHash("sha256")
      .update(String(otp))
      .digest("hex");

    const isValid = crypto.timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(user.emailChangeOTPHash, "hex"),
    );

    if (!isValid) {
      user.emailChangeOTPAttempts += 1;
      await user.save();

      return NextResponse.json(
        {
          success: false,
          message: "Incorrect OTP.",
          attemptsRemaining: Math.max(0, 5 - user.emailChangeOTPAttempts),
        },
        { status: 400 },
      );
    }

    // 9. Verify new email
    user.emailChangeNewEmailVerified = true;
    user.emailChangeOTPHash = null;
    user.emailChangeOTPExpires = null;
    user.emailChangeOTPAttempts = 0;
    user.emailChangeOTPLastSentAt = null;

    await user.save();

    // 10. Success response
    return NextResponse.json(
      {
        success: true,
        message: "New email address verified successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Verify new email OTP error:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message || "Unable to verify OTP. Please try again.",
      },
      { status: 500 },
    );
  }
}
