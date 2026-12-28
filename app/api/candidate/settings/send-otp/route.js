import { NextResponse } from "next/server";
import crypto from "crypto";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function POST() {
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

    // 2. Find User
    const user = await User.findById(auth.user.id).select(
      "+passwordResetOTPLastSentAt",
    );

    if (!user) {
      return NextResponse.json({ message: "User not found." }, { status: 404 });
    }

    // 3. Resend Cooldown (60 seconds)
    if (user.passwordResetOTPLastSentAt) {
      const elapsed = Date.now() - user.passwordResetOTPLastSentAt.getTime();

      if (elapsed < 60 * 1000) {
        const remaining = Math.ceil((60000 - elapsed) / 1000);

        return NextResponse.json(
          {
            message: `Please wait ${remaining} seconds before requesting another OTP.`,
          },
          { status: 429 },
        );
      }
    }

    // 4. Generate 6 Digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    // 5. Hash OTP
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

    // 6. Save OTP
    user.passwordResetOTPHash = otpHash;
    user.passwordResetOTPExpires = new Date(Date.now() + 5 * 60 * 1000);
    user.passwordResetOTPAttempts = 0;
    user.passwordResetOTPLastSentAt = new Date();

    await user.save();

    // 7. Send OTP Email
    try {
      await sendEmail({
        to: user.email,
        subject: "JobNexa - Password Reset OTP",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;border:1px solid #e5e7eb;border-radius:12px;">
            <h2 style="color:#2563eb;">JobNexa</h2>
            <h3>Password Reset Verification</h3>
            <p>Hello ${user.name},</p>
            <p>Your password reset OTP is:</p>
            <h1 style="letter-spacing:8px;color:#2563eb;">${otp}</h1>
            <p>This OTP expires in <strong>5 minutes</strong>.</p>
            <p>Do not share this OTP with anyone.</p>
            <p style="color:#6b7280;font-size:12px;">If you did not request this, please ignore this email.</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Clear OTP if email fails
      user.passwordResetOTPHash = null;
      user.passwordResetOTPExpires = null;
      user.passwordResetOTPAttempts = 0;
      user.passwordResetOTPLastSentAt = null;

      await user.save();

      throw emailError;
    }

    return NextResponse.json({
      success: true,
      message: "OTP sent successfully to your registered email.",
    });
  } catch (error) {
    console.error("Send OTP Error:", error);

    return NextResponse.json(
      { message: "Unable to send OTP. Please try again." },
      { status: 500 },
    );
  }
}
