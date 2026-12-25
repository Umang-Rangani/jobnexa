// JobCategories.jsx file mate

import connectDB from "@/lib/db";
import Job from "@/models/Job";

// GET - Fetch Job Categories with Job Counts
export async function GET() {
  try {
    await connectDB();

    const categories = await Job.aggregate([
      {
        $match: {
          status: "approved",
          isActive: true,
        },
      },
      {
        $group: {
          _id: {
            $toLower: { $trim: { input: "$category" } },
          },
          name: { $first: { $trim: { input: "$category" } } },
          jobs: { $sum: 1 },
        },
      },
      {
        $sort: {
          jobs: -1,
        },
      },
    ]);

    return Response.json(
      {
        success: true,
        count: categories.length,
        categories,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Job Categories Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch job categories.",
      },
      { status: 500 },
    );
  }
}
