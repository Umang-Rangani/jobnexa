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
        { message: auth.message },
        { status: auth.status },
      );
    }

    await connectDB();

    // 2. Get OTP
    const { otp } = await request.json();

    if (!/^\d{6}$/.test(otp || "")) {
      return NextResponse.json(
        { message: "Please enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    // 3. Find User
    const user = await User.findById(auth.user.id).select(
      "+emailChangeOTPHash +emailChangeOTPExpires +emailChangeOTPAttempts",
    );

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    // 4. Check OTP Exists
    if (!user.emailChangeOTPHash || !user.emailChangeOTPExpires) {
      return NextResponse.json(
        { message: "Please request a new OTP first." },
        { status: 400 },
      );
    }

    // 5. Check Expiry
    if (user.emailChangeOTPExpires.getTime() < Date.now()) {
      user.emailChangeOTPHash = null;
      user.emailChangeOTPExpires = null;
      user.emailChangeOTPAttempts = 0;

      await user.save();

      return NextResponse.json(
        { message: "OTP has expired. Please request a new OTP." },
        { status: 400 },
      );
    }

    // 6. Maximum Attempts
    if (user.emailChangeOTPAttempts >= 5) {
      user.emailChangeOTPHash = null;
      user.emailChangeOTPExpires = null;
      user.emailChangeOTPAttempts = 0;
      user.emailChangeOldEmailVerified = false;

      await user.save();

      return NextResponse.json(
        { message: "Maximum OTP attempts reached. Please request a new OTP." },
        { status: 429 },
      );
    }

    // 7. Hash Entered OTP
    const enteredHash = crypto.createHash("sha256").update(otp).digest("hex");

    const storedHash = Buffer.from(user.emailChangeOTPHash, "hex");
    const enteredBuffer = Buffer.from(enteredHash, "hex");

    const isValid =
      storedHash.length === enteredBuffer.length &&
      crypto.timingSafeEqual(storedHash, enteredBuffer);

    // 8. Wrong OTP
    if (!isValid) {
      user.emailChangeOTPAttempts += 1;
      await user.save();

      return NextResponse.json(
        {
          message: "Invalid OTP.",
          attemptsRemaining: Math.max(0, 5 - user.emailChangeOTPAttempts),
        },
        { status: 400 },
      );
    }

    // 9. Successful Verification
    user.emailChangeOldEmailVerified = true;

    user.emailChangeOTPHash = null;
    user.emailChangeOTPExpires = null;
    user.emailChangeOTPAttempts = 0;
    user.emailChangeOTPLastSentAt = null;

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Current email verified successfully.",
    });
  } catch (error) {
    console.error("Verify Old Email OTP Error:", error);

    return NextResponse.json(
      { message: "Unable to verify OTP. Please try again." },
      { status: 500 },
    );
  }
}
