import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import User from "@/models/User";
import { requireRole } from "@/lib/auth";

export async function POST(request) {
  try {
    // Check whether this is Logout All Devices
    const body = await request.json().catch(() => ({}));
    const logoutAllDevices = body.logoutAllDevices === true;

    // Logout from all devices
    if (logoutAllDevices) {
      await connectDB();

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

      // Invalidate all existing JWT tokens
      await User.findByIdAndUpdate(auth.user.id, {
        $inc: { tokenVersion: 1 },
      });
    }

    // Clear current device JWT cookie
    const response = NextResponse.json(
      {
        success: true,
        message: logoutAllDevices
          ? "Logged out from all devices successfully."
          : "Logout successful.",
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
    console.error("Logout Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Logout failed. Please try again.",
      },
      { status: 500 },
    );
  }
}
