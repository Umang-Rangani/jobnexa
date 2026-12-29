import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Notification from "@/models/Notification";

export async function PATCH() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    await connectDB();

    const result = await Notification.updateMany(
      {
        recipient: user.id,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
          readAt: new Date(),
        },
      },
    );

    return NextResponse.json(
      {
        success: true,
        message: "All notifications marked as read.",
        updatedCount: result.modifiedCount,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Mark All Notifications Read Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update notifications.",
      },
      { status: 500 },
    );
  }
}
