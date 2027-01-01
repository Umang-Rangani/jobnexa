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

    // 2. Get OTP
    const { otp } = await request.json();

    if (!/^\d{6}$/.test(otp || "")) {
      return NextResponse.json(
        { message: "Please enter a valid 6-digit OTP." },
        { status: 400 },
      );
    }

    await connectDB();

    // 3. Find User
    const user = await User.findById(auth.user.id).select(
      "+passwordResetOTPHash +passwordResetOTPExpires +passwordResetOTPAttempts",
    );

    if (!user || !user.passwordResetOTPHash) {
      return NextResponse.json(
        { message: "OTP not found. Please request a new OTP." },
        { status: 400 },
      );
    }

    // 4. Expiry Check
    if (
      !user.passwordResetOTPExpires ||
      user.passwordResetOTPExpires.getTime() < Date.now()
    ) {
      user.passwordResetOTPHash = null;
      user.passwordResetOTPExpires = null;
      user.passwordResetOTPAttempts = 0;
      await user.save();

      return NextResponse.json(
        { message: "OTP expired. Please request a new OTP." },
        { status: 400 },
      );
    }

    // 5. Maximum Attempts Check
    if (user.passwordResetOTPAttempts >= 5) {
      user.passwordResetOTPHash = null;
      user.passwordResetOTPExpires = null;
      user.passwordResetOTPAttempts = 0;
      user.passwordResetVerifiedTokenHash = null;
      user.passwordResetVerifiedTokenExpires = null;
      await user.save();

      return NextResponse.json(
        { message: "Maximum attempts reached. Please request a new OTP." },
        { status: 429 },
      );
    }

    // 6. Compare OTP Hash
    const enteredHash = crypto.createHash("sha256").update(otp).digest("hex");

    const storedHash = user.passwordResetOTPHash;

    const isValid =
      /^[a-f0-9]{64}$/i.test(storedHash) &&
      crypto.timingSafeEqual(
        Buffer.from(enteredHash, "hex"),
        Buffer.from(storedHash, "hex"),
      );

    if (!isValid) {
      user.passwordResetOTPAttempts += 1;
      await user.save();

      return NextResponse.json(
        {
          message: `Incorrect OTP. ${5 - user.passwordResetOTPAttempts} attempts remaining.`,
        },
        { status: 400 },
      );
    }

    // 7. Generate Secure Verification Token
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const verificationTokenHash = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    user.passwordResetVerifiedTokenHash = verificationTokenHash;
    user.passwordResetVerifiedTokenExpires = new Date(
      Date.now() + 10 * 60 * 1000,
    );

    // 8. Clear OTP
    user.passwordResetOTPHash = null;
    user.passwordResetOTPExpires = null;
    user.passwordResetOTPAttempts = 0;

    await user.save();

    return NextResponse.json({
      success: true,
      message: "OTP verified successfully.",
      verificationToken,
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return NextResponse.json(
      { message: "Unable to verify OTP. Please try again." },
      { status: 500 },
    );
  }
}
