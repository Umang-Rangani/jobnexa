import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Job from "@/models/Job";
import { getAuthUser } from "@/lib/auth";

// PATCH - Approve or Reject Job
export async function PATCH(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Admin Authorization
    if (!["admin", "superadmin"].includes(user.role)) {
      return Response.json(
        { message: "Access denied. Admin only." },
        { status: 403 },
      );
    }

    // 3. Get Job ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid Job ID." }, { status: 400 });
    }

    // 4. Get Request Body
    const { status } = await request.json();

    if (!["approved", "rejected"].includes(status)) {
      return Response.json(
        { message: "Status must be approved or rejected." },
        { status: 400 },
      );
    }

    // 5. Database Connection
    await connectDB();

    // 6. Find Job
    const job = await Job.findById(id);

    if (!job) {
      return Response.json({ message: "Job not found." }, { status: 404 });
    }

    if (job.status !== "pending") {
      return Response.json(
        { message: "This job has already been reviewed." },
        { status: 400 },
      );
    }

    // 7. Update Job Status
    job.status = status;
    await job.save();

    // 8. Response
    return Response.json(
      {
        success: true,
        message: `Job ${status} successfully.`,
        job,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Admin Job Approval Error:", error);

    return Response.json(
      { message: "Failed to update job status." },
      { status: 500 },
    );
  }
}
