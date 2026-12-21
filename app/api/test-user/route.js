import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import User from "@/models/User";

export async function GET() {
  try {
    await connectDB();

    const userCount = await User.countDocuments();

    return NextResponse.json({
      success: true,
      message: "User Model Working Successfully!",
      totalUsers: userCount,
    });
  } catch (error) {
    console.error("User Model Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "User Model Test Failed!",
      },
      { status: 500 },
    );
  }
}
