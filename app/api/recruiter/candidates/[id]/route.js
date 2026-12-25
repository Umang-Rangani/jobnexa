import mongoose from "mongoose";
import connectDB from "@/lib/db";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import Application from "@/models/Application";
import Job from "@/models/Job";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Recruiter Candidate Details
export async function GET(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Recruiter Role Check
    if (user.role !== "recruiter") {
      return Response.json(
        { success: false, message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Candidate ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, message: "Invalid Candidate ID." },
        { status: 400 },
      );
    }

    // 4. Database Connection
    await connectDB();

    // 5. Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    })
      .select("_id")
      .lean();

    const jobIds = recruiterJobs.map((job) => job._id);

    // 6. Find Candidate's Applications for Recruiter's Jobs
    const applications = await Application.find({
      candidate: id,
      job: { $in: jobIds },
    })
      .populate({
        path: "job",
        select:
          "title location employmentType workMode status company recruiter",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 })
      .lean();

    // Candidate must have applied to recruiter's job
    if (applications.length === 0) {
      return Response.json(
        {
          success: false,
          message: "Candidate not found in your applications.",
        },
        { status: 404 },
      );
    }

    // 7. Verify Candidate Account
    const candidate = await User.findOne({
      _id: id,
      role: "candidate",
    })
      .select("name email profileImage createdAt isEmailVerified")
      .lean();

    if (!candidate) {
      return Response.json(
        { success: false, message: "Candidate account not found." },
        { status: 404 },
      );
    }

    // 8. Find Candidate Professional Profile
    const profile = await CandidateProfile.findOne({
      user: id,
    }).lean();

    // 9. Response
    return Response.json(
      {
        success: true,
        candidate: {
          ...candidate,
          profile: profile || null,
          applicationCount: applications.length,
          applications,
          latestApplicationDate: applications[0].createdAt,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Recruiter Candidate Details Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to load candidate details.",
      },
      { status: 500 },
    );
  }
}
