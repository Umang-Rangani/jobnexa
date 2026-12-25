import connectDB from "@/lib/db";
import Job from "@/models/Job";
import Company from "@/models/Company";

// GET - Fetch All Approved and Active Jobs
export async function GET() {
  try {
    await connectDB();

    const jobs = await Job.find({
      status: "approved",
      isActive: true,
    })
      .populate("company", "companyName logo")
      .sort({ createdAt: -1 })
      .lean();

    return Response.json(
      {
        success: true,
        count: jobs.length,
        jobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Jobs Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch jobs.",
      },
      { status: 500 },
    );
  }
}
