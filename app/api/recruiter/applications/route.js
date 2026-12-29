import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Recruiter's Applications
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    await connectDB();

    // Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    }).select("_id");

    const jobIds = recruiterJobs.map((job) => job._id);

    // Find Applications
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
      .sort({ createdAt: -1 })
      .lean();

    // Format deleted candidates
    const formattedApplications = applications.map((application) => ({
      ...application,
      candidate: application.candidate || {
        name: application.candidateName || "Deleted Candidate",
        email: "",
        profileImage: "",
      },
    }));

    return Response.json(
      {
        success: true,
        count: formattedApplications.length,
        applications: formattedApplications,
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
