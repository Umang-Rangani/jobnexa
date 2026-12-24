import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import Company from "@/models/Company";
import { getAuthUser } from "@/lib/auth";

// GET - Candidate Dashboard Data
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return Response.json(
        { message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    await connectDB();

    // Total Applications
    const totalApplications = await Application.countDocuments({
      candidate: user.id,
    });

    // Application Status Counts
    const pending = await Application.countDocuments({
      candidate: user.id,
      status: "pending",
    });

    const shortlisted = await Application.countDocuments({
      candidate: user.id,
      status: "shortlisted",
    });

    const rejected = await Application.countDocuments({
      candidate: user.id,
      status: "rejected",
    });

    // Recent 5 Applications
    const recentApplications = await Application.find({
      candidate: user.id,
    })
      .populate({
        path: "job",
        model: Job,
        select: "title location employmentType company",
        populate: {
          path: "company",
          model: Company,
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    return Response.json(
      {
        success: true,
        user: {
          name: user.name,
        },
        stats: {
          totalApplications,
          pending,
          shortlisted,
          rejected,
        },
        recentApplications,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Dashboard Error:", error);

    return Response.json(
      { message: "Failed to load dashboard data." },
      { status: 500 },
    );
  }
}
