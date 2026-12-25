import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Job from "@/models/Job";
import Application from "@/models/Application";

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
        { success: false, message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Database Connection
    await connectDB();

    // 4. Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    })
      .select("_id title")
      .lean();

    const jobIds = recruiterJobs.map((job) => job._id);

    // 5. Overall Statistics
    const [
      totalJobs,
      activeJobs,
      totalApplications,
      totalCandidates,
      statusCounts,
      monthlyApplications,
      topJobs,
    ] = await Promise.all([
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

      // Application Status Breakdown
      Application.aggregate([
        {
          $match: {
            job: { $in: jobIds },
          },
        },
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
          },
        },
      ]),

      // Monthly Applications - Last 6 Months
      Application.aggregate([
        {
          $match: {
            job: { $in: jobIds },
            createdAt: {
              $gte: new Date(
                new Date().getFullYear(),
                new Date().getMonth() - 5,
                1,
              ),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]),

      // Top 5 Jobs
      Application.aggregate([
        {
          $match: {
            job: { $in: jobIds },
          },
        },
        {
          $group: {
            _id: "$job",
            applicationCount: { $sum: 1 },
          },
        },
        {
          $sort: {
            applicationCount: -1,
          },
        },
        {
          $limit: 5,
        },
        {
          $lookup: {
            from: "jobjobnexas",
            localField: "_id",
            foreignField: "_id",
            as: "job",
          },
        },
        {
          $unwind: "$job",
        },
        {
          $project: {
            _id: 1,
            title: "$job.title",
            location: "$job.location",
            applicationCount: 1,
          },
        },
      ]),
    ]);

    // 6. Format Status Counts
    const statusMap = {
      pending: 0,
      reviewed: 0,
      shortlisted: 0,
      rejected: 0,
    };

    statusCounts.forEach((item) => {
      statusMap[item._id] = item.count;
    });

    // 7. Format Monthly Applications
    const monthlyData = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const year = date.getFullYear();
      const month = date.getMonth() + 1;

      const existing = monthlyApplications.find(
        (item) => item._id.year === year && item._id.month === month,
      );

      monthlyData.push({
        month: date.toLocaleString("en-IN", { month: "short" }),
        year,
        count: existing?.count || 0,
      });
    }

    // 8. Response
    return Response.json(
      {
        success: true,
        stats: {
          totalJobs,
          activeJobs,
          totalApplications,
          totalCandidates: totalCandidates.length,
        },
        statusCounts: statusMap,
        monthlyApplications: monthlyData,
        topJobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Recruiter Analytics API Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch recruiter analytics.",
      },
      { status: 500 },
    );
  }
}
