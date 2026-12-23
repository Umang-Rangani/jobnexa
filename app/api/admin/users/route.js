import connectDB from "@/lib/db";
import User from "@/models/User";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch All Candidates and Recruiters
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user || !["admin", "superadmin"].includes(user.role)) {
      return Response.json(
        { success: false, message: "Access denied. Admin only." },
        { status: 403 },
      );
    }

    await connectDB();

    const users = await User.find({
      role: { $in: ["candidate", "recruiter"] },
    })
      .select("name email role isActive isEmailVerified profileImage createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return Response.json(
      {
        success: true,
        count: users.length,
        users,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Admin Fetch Users Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch users.",
      },
      { status: 500 },
    );
  }
}
