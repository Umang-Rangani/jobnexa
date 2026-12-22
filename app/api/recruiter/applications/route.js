import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import User from "@/models/User";
import Company from "@/models/Company";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Recruiter's Applications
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

    // 2. Check Recruiter Role
    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Connect Database
    await connectDB();

    // 4. Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    }).select("_id");

    const jobIds = recruiterJobs.map((job) => job._id);

    // 5. Find Applications for Recruiter's Jobs
    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .populate("candidate", "name email profileImage")
      .populate({
        path: "job",
        select: "title location employmentType workMode company",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 });

    // 6. Return Applications
    return Response.json(
      {
        success: true,
        count: applications.length,
        applications,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Recruiter Applications Error:", error);

    return Response.json(
      { message: "Failed to load applications." },
      { status: 500 },
    );
  }
}
