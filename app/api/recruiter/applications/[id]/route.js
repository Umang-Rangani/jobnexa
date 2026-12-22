import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Single Application Details
export async function GET(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Recruiter Role
    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Get Application ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "Invalid Application ID." },
        { status: 400 },
      );
    }

    // 4. Connect Database
    await connectDB();

    // 5. Find Application
    const application = await Application.findById(id)
      .populate("candidate", "name email profileImage")
      .populate({
        path: "job",
        select:
          "title description location employmentType workMode recruiter company",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      });

    if (!application || !application.job) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    // 6. Verify Job Ownership
    if (application.job.recruiter.toString() !== user.id) {
      return Response.json(
        { message: "You are not authorized to view this application." },
        { status: 403 },
      );
    }

    // 7. Return Application
    return Response.json(
      {
        success: true,
        application,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Application Details Error:", error);

    return Response.json(
      { message: "Failed to load application details." },
      { status: 500 },
    );
  }
}
