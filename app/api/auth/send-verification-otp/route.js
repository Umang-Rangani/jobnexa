import { NextResponse } from "next/server";
import crypto from "crypto";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";
import { sendEmail } from "@/lib/email";

export async function POST() {
  try {
    await connectDB();

    const auth = await requireRole(["candidate"]);

    if (!auth.authorized) {
      return NextResponse.json(
        { success: false, message: auth.message },
        { status: auth.status },
      );
    }

    const user = await User.findById(auth.user.id).select(
      "+emailVerificationOTPHash +emailVerificationOTPExpires +emailVerificationOTPAttempts +emailVerificationOTPLastSentAt",
    );

    if (!user) {
      return NextResponse.json(
        { success: false, message: "User not found." },
        { status: 404 },
      );
    }

    if (user.isEmailVerified) {
      return NextResponse.json(
        { success: false, message: "Email is already verified." },
        { status: 400 },
      );
    }

    // 3. Resend Cooldown
    if (user.emailVerificationOTPLastSentAt) {
      const elapsed =
        Date.now() - user.emailVerificationOTPLastSentAt.getTime();

      if (elapsed < 60000) {
        return NextResponse.json(
          {
            success: false,
            message: `Please wait ${Math.ceil((60000 - elapsed) / 1000)} seconds.`,
          },
          { status: 429 },
        );
      }
    }

    // 4. Generate OTP
    const otp = crypto.randomInt(100000, 1000000).toString();

    user.emailVerificationOTPHash = crypto
      .createHash("sha256")
      .update(otp)
      .digest("hex");

    user.emailVerificationOTPExpires = new Date(Date.now() + 5 * 60 * 1000);
    user.emailVerificationOTPAttempts = 0;
    user.emailVerificationOTPLastSentAt = new Date();

    await user.save();

    console.log("OTP SAVED:", {
      userId: user._id,
      hashExists: !!user.emailVerificationOTPHash,
      expiryExists: !!user.emailVerificationOTPExpires,
    });

    // 5. Send OTP
    try {
      await sendEmail({
        to: user.email,
        subject: "JobNexa - Verify Your Email",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:500px;margin:auto;padding:25px;border:1px solid #e5e7eb;border-radius:12px;">
            <h2 style="color:#2563eb;">JobNexa</h2>
            <h3>Email Verification</h3>
            <p>Hello ${user.name},</p>
            <p>Your email verification OTP is:</p>
            <h1 style="letter-spacing:8px;color:#2563eb;">${otp}</h1>
            <p>This OTP expires in <strong>5 minutes</strong>.</p>
            <p>Do not share this OTP with anyone.</p>
          </div>
        `,
      });
    } catch (emailError) {
      user.emailVerificationOTPHash = null;
      user.emailVerificationOTPExpires = null;
      user.emailVerificationOTPAttempts = 0;
      user.emailVerificationOTPLastSentAt = null;
      await user.save();
      throw emailError;
    }

    return NextResponse.json({
      success: true,
      message: "Verification OTP sent to your email.",
    });
  } catch (error) {
    console.error("Send Email Verification OTP Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to send verification OTP." },
      { status: 500 },
    );
  }
}
