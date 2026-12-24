import connectDB from "@/lib/db";
import Job from "@/models/Job";
import Application from "@/models/Application";
import mongoose from "mongoose";
import Company from "@/models/Company";

// GET - Fetch Single Approved Job Details
export async function GET(request, { params }) {
  try {
    const { id } = await params;

    // Validate Job ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        {
          success: false,
          message: "Invalid Job ID.",
        },
        { status: 400 },
      );
    }

    // Connect Database
    await connectDB();

    // Fetch Approved and Active Job
    const job = await Job.findOne({
      _id: id,
      status: "approved",
      isActive: true,
    })
      .populate("company", "companyName logo")
      .lean();

    if (!job) {
      return Response.json(
        {
          success: false,
          message: "Job not found.",
        },
        { status: 404 },
      );
    }

    // Count Applications
    const applicantsCount = await Application.countDocuments({
      job: job._id,
    });

    return Response.json(
      {
        success: true,
        job: {
          ...job,
          applicantsCount,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Job Details Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch job details.",
      },
      { status: 500 },
    );
  }
}
