import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";

export async function POST() {
  try {
    await connectDB();

    // Check Candidate Authentication
    const auth = await requireRole(["candidate"]);

    if (!auth.authorized) {
      return NextResponse.json(
        {
          success: false,
          message: auth.message,
        },
        { status: auth.status },
      );
    }

    // Deactivate Account and Invalidate All Sessions
    const updatedUser = await User.findOneAndUpdate(
      {
        _id: auth.user.id,
        role: "candidate",
        isActive: true,
      },
      {
        $set: {
          isActive: false,
        },
        $inc: {
          tokenVersion: 1,
        },
      },
      { new: true },
    );

    if (!updatedUser) {
      return NextResponse.json(
        {
          success: false,
          message: "Account is already deactivated.",
        },
        { status: 400 },
      );
    }

    // Clear Current Device Cookie
    const response = NextResponse.json(
      {
        success: true,
        message: "Your account has been deactivated successfully.",
      },
      { status: 200 },
    );

    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Deactivate Account Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to deactivate account. Please try again.",
      },
      { status: 500 },
    );
  }
}
