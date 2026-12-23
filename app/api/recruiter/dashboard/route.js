import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Job from "@/models/Job";
import Application from "@/models/Application";
import Company from "@/models/Company";

export async function GET() {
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
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    // 3. Database Connection
    await connectDB();

    // 4. Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    })
      .select("_id")
      .lean();

    const jobIds = recruiterJobs.map((job) => job._id);

    // 5. Fetch Dashboard Data
    const [totalJobs, activeJobs, totalApplications, candidateIds, recentJobs] =
      await Promise.all([
        Job.countDocuments({
          recruiter: user.id,
        }),

        Job.countDocuments({
          recruiter: user.id,
          status: "approved",
          isActive: true,
        }),

        Application.countDocuments({
          job: { $in: jobIds },
        }),

        Application.distinct("candidate", {
          job: { $in: jobIds },
        }),

        Job.find({
          recruiter: user.id,
        })
          .populate("company", "companyName logo")
          .sort({ createdAt: -1 })
          .limit(5)
          .lean(),
      ]);

    // 6. Application Counts for Recent Jobs
    const recentJobIds = recentJobs.map((job) => job._id);

    const applicationCounts = await Application.aggregate([
      {
        $match: {
          job: { $in: recentJobIds },
        },
      },
      {
        $group: {
          _id: "$job",
          count: { $sum: 1 },
        },
      },
    ]);

    const applicationCountMap = new Map(
      applicationCounts.map((item) => [item._id.toString(), item.count]),
    );

    // 7. Format Recent Jobs
    const formattedJobs = recentJobs.map((job) => ({
      _id: job._id.toString(),
      title: job.title,
      location: job.location,
      status: job.status,
      applicationCount: applicationCountMap.get(job._id.toString()) || 0,
    }));

    // 8. Response
    return Response.json(
      {
        success: true,
        stats: {
          totalJobs,
          activeJobs,
          totalApplications,
          totalCandidates: candidateIds.length,
        },
        recentJobs: formattedJobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Recruiter Dashboard API Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch recruiter dashboard data.",
      },
      { status: 500 },
    );
  }
}
