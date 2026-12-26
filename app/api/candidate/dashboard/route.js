import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import Company from "@/models/Company";
import { getAuthUser } from "@/lib/auth";

// GET - Candidate Dashboard Data
export async function GET() {
  try {
    // 1. Check Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          message: "Unauthorized. Please login.",
        },
        { status: 401 },
      );
    }

    // 2. Check Candidate Role
    if (user.role !== "candidate") {
      return Response.json(
        {
          success: false,
          message: "Access denied. Candidate only.",
        },
        { status: 403 },
      );
    }

    await connectDB();

    // 3. Total Applications
    const totalApplications = await Application.countDocuments({
      candidate: user.id,
    });

    // 4. Application Status Counts
    const pending = await Application.countDocuments({
      candidate: user.id,
      status: "pending",
    });

    const reviewed = await Application.countDocuments({
      candidate: user.id,
      status: "reviewed",
    });

    const shortlisted = await Application.countDocuments({
      candidate: user.id,
      status: "shortlisted",
    });

    const rejected = await Application.countDocuments({
      candidate: user.id,
      status: "rejected",
    });

    // 5. Recent 5 Applications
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

    // 6. Response
    return Response.json(
      {
        success: true,

        user: {
          name: user.name,
        },

        stats: {
          totalApplications,
          pending,
          reviewed,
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
      {
        success: false,
        message: "Failed to load dashboard data.",
      },
      { status: 500 },
    );
  }
}
