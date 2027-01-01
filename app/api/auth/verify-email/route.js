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

    if (!otp || !/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    // 3. Find User
    const user = await User.findById(auth.user.id).select(
      "+emailVerificationOTPHash +emailVerificationOTPExpires +emailVerificationOTPAttempts",
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 },
      );
    }

    if (user.isEmailVerified) {
      return NextResponse.json(
        { success: true, message: "Email is already verified." },
        { status: 200 },
      );
    }

    const rawUser = await User.collection.findOne(
      { _id: user._id },
      {
        projection: {
          emailVerificationOTPHash: 1,
          emailVerificationOTPExpires: 1,
          emailVerificationOTPAttempts: 1,
        },
      },
    );

    console.log("OTP DATABASE CHECK:", {
      userId: user._id,
      mongooseHash: !!user.emailVerificationOTPHash,
      mongooseExpiry: !!user.emailVerificationOTPExpires,
      databaseHash: !!rawUser?.emailVerificationOTPHash,
      databaseExpiry: !!rawUser?.emailVerificationOTPExpires,
      databaseAttempts: rawUser?.emailVerificationOTPAttempts,
    });

    // 4. Check OTP Exists
    if (!user.emailVerificationOTPHash || !user.emailVerificationOTPExpires) {
      return NextResponse.json(
        { success: false, message: "Please request a new OTP." },
        { status: 400 },
      );
    }

    // 5. Check Expiry
    if (user.emailVerificationOTPExpires < new Date()) {
      user.emailVerificationOTPHash = null;
      user.emailVerificationOTPExpires = null;
      user.emailVerificationOTPAttempts = 0;
      await user.save();

      return NextResponse.json(
        {
          success: false,
          message: "OTP has expired. Please request a new OTP.",
        },
        { status: 400 },
      );
    }

    // 6. Maximum 5 Attempts
    if (user.emailVerificationOTPAttempts >= 5) {
      return NextResponse.json(
        {
          success: false,
          message: "Maximum OTP attempts reached. Please request a new OTP.",
        },
        { status: 429 },
      );
    }

    // 7. Compare OTP Hash
    const submittedHash = crypto.createHash("sha256").update(otp).digest("hex");

    const isValid = crypto.timingSafeEqual(
      Buffer.from(submittedHash, "hex"),
      Buffer.from(user.emailVerificationOTPHash, "hex"),
    );

    if (!isValid) {
      user.emailVerificationOTPAttempts += 1;
      await user.save();

      return NextResponse.json(
        {
          success: false,
          message: `Incorrect OTP. ${5 - user.emailVerificationOTPAttempts} attempts remaining.`,
        },
        { status: 400 },
      );
    }

    // 8. Verify Email
    user.isEmailVerified = true;
    user.emailVerificationOTPHash = null;
    user.emailVerificationOTPExpires = null;
    user.emailVerificationOTPAttempts = 0;
    user.emailVerificationOTPLastSentAt = null;

    await user.save();

    return NextResponse.json({
      success: true,
      message: "Email verified successfully.",
    });
  } catch (error) {
    console.error("Verify Email OTP Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to verify email. Please try again." },
      { status: 500 },
    );
  }
}
