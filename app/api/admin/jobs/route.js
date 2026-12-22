import connectDB from "@/lib/db";
import Job from "@/models/Job";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch All Pending Jobs for Admin
export async function GET() {
  try {
    // 1. Check Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Check Admin Role
    if (!["admin", "superadmin"].includes(user.role)) {
      return Response.json(
        { message: "Access denied. Admin only." },
        { status: 403 },
      );
    }

    // 3. Connect Database
    await connectDB();

    // 4. Fetch Pending Jobs
    const jobs = await Job.find({ status: "pending" })
      .populate("recruiter", "name email")
      .populate("company", "companyName logo")
      .sort({ createdAt: -1 });

    // 5. Return Response
    return Response.json(
      {
        success: true,
        count: jobs.length,
        jobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Admin Fetch Jobs Error:", error);

    return Response.json(
      { message: "Failed to fetch pending jobs." },
      { status: 500 },
    );
  }
}
