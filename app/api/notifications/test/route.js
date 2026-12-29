import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Notification from "@/models/Notification";

export async function POST() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    await connectDB();

    const notification = await Notification.create({
      recipient: user.id,
      type: "system",
      title: "Test Notification",
      message: "Your JobNexa notification system is working successfully!",
      link: "/candidate/dashboard",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Test notification created successfully.",
        notification,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create Test Notification Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create test notification.",
      },
      { status: 500 },
    );
  }
}