import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Company from "@/models/Company";
import Job from "@/models/Job";

// GET - Fetch Top Companies with Active Approved Jobs
export async function GET() {
  try {
    await connectDB();

    const companies = await Company.aggregate([
      {
        $lookup: {
          from: Job.collection.name,
          let: { companyId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$company", "$$companyId"],
                },
                status: "approved",
                isActive: true,
              },
            },
            {
              $count: "total",
            },
          ],
          as: "jobStats",
        },
      },
      {
        $addFields: {
          jobsCount: {
            $ifNull: [{ $arrayElemAt: ["$jobStats.total", 0] }, 0],
          },
        },
      },
      {
        $match: {
          jobsCount: { $gt: 0 },
        },
      },
      {
        $project: {
          companyName: 1,
          industry: 1,
          location: 1,
          logo: 1,
          jobsCount: 1,
        },
      },
      {
        $sort: {
          jobsCount: -1,
        },
      },
      {
        $limit: 6,
      },
    ]);

    return NextResponse.json({
      success: true,
      count: companies.length,
      companies,
    });
  } catch (error) {
    console.error("Get Top Companies Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch companies.",
      },
      { status: 500 },
    );
  }
}
