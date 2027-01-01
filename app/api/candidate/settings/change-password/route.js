import { NextResponse } from "next/server";
import crypto from "crypto";
import bcrypt from "bcryptjs";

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

    // 2. Request Body
    const { newPassword, confirmPassword, verificationToken } =
      await request.json();

    if (!newPassword || !confirmPassword || !verificationToken) {
      return NextResponse.json(
        { message: "All fields are required." },
        { status: 400 },
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters long." },
        { status: 400 },
      );
    }

    if (newPassword !== confirmPassword) {
      return NextResponse.json(
        { message: "Passwords do not match." },
        { status: 400 },
      );
    }

    if (!/^[a-f0-9]{64}$/i.test(verificationToken)) {
      return NextResponse.json(
        { message: "Invalid verification token. Verify OTP again." },
        { status: 400 },
      );
    }

    await connectDB();

    // 3. Hash Verification Token
    const tokenHash = crypto
      .createHash("sha256")
      .update(verificationToken)
      .digest("hex");

    // 4. Find User
    const user = await User.findOne({
      _id: auth.user.id,
      passwordResetVerifiedTokenHash: tokenHash,
      passwordResetVerifiedTokenExpires: { $gt: new Date() },
    }).select(
      "+passwordResetVerifiedTokenHash +passwordResetVerifiedTokenExpires",
    );

    if (!user) {
      return NextResponse.json(
        {
          message: "Verification expired or invalid. Please verify OTP again.",
        },
        { status: 400 },
      );
    }

    // 5. Hash New Password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // 6. Update Password and Consume Token Atomically
    const result = await User.updateOne(
      {
        _id: user._id,
        passwordResetVerifiedTokenHash: tokenHash,
        passwordResetVerifiedTokenExpires: { $gt: new Date() },
      },
      {
        $set: {
          password: hashedPassword,
          passwordResetVerifiedTokenHash: null,
          passwordResetVerifiedTokenExpires: null,
          passwordResetOTPHash: null,
          passwordResetOTPExpires: null,
          passwordResetOTPAttempts: 0,
          passwordResetOTPLastSentAt: null,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
    );

    if (result.modifiedCount !== 1) {
      return NextResponse.json(
        { message: "Verification expired or already used." },
        { status: 400 },
      );
    }

    return NextResponse.json({
      success: true,
      message: "Password changed successfully.",
    });
  } catch (error) {
    console.error("Change Password Error:", error);

    return NextResponse.json(
      { message: "Unable to change password. Please try again." },
      { status: 500 },
    );
  }
}
