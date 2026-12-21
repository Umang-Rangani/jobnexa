import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    // 1. Connect Database
    await connectDB();

    // 2. Get Cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    // 3. Check Token
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 },
      );
    }

    // 4. Verify JWT Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 5. Find User in Database
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found or account inactive.",
        },
        { status: 401 },
      );
    }

    // 6. Return User Details
    return NextResponse.json(
      {
        success: true,
        message: "User profile fetched successfully.",
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          profileImage: user.profileImage,
          isEmailVerified: user.isEmailVerified,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Profile Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Invalid or expired session. Please login again.",
      },
      { status: 401 },
    );
  }
}
