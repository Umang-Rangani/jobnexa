import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

import { getAuthUser } from "@/lib/auth";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    // 1. Authenticate User
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Please login first.",
        },
        { status: 401 },
      );
    }

    // 2. Check JWT Secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }

    // 3. Get Latest User Data
    await connectDB();

    const dbUser = await User.findById(user.id).select("tokenVersion isActive");

    if (!dbUser || !dbUser.isActive) {
      return NextResponse.json(
        {
          success: false,
          message: "User account is unavailable.",
        },
        { status: 401 },
      );
    }

    // 4. Generate Short-Lived Socket Token
    const socketToken = jwt.sign(
      {
        userId: user.id,
        role: user.role,
        tokenVersion: dbUser.tokenVersion,
        purpose: "socket",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "5m",
      },
    );

    // 5. Return Token
    return NextResponse.json(
      {
        success: true,
        socketToken,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Socket Token Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate socket token.",
      },
      { status: 500 },
    );
  }
}
