import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Company from "@/models/Company";
import Job from "@/models/Job";

// GET - Fetch Single Company with Active Approved Jobs
export async function GET(request, { params }) {
  try {
    await connectDB();

    const { id } = await params;

    // Validate Company ID
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid company ID.",
        },
        { status: 400 },
      );
    }

    // Find Company
    const company = await Company.findById(id).lean();

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Company not found.",
        },
        { status: 404 },
      );
    }

    // Find Company's Active Approved Jobs
    const jobs = await Job.find({
      company: company._id,
      status: "approved",
      isActive: true,
    })
      .select(
        "title description category employmentType workMode experience salaryMin salaryMax location vacancies applicationDeadline createdAt",
      )
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        company: {
          ...company,
          jobsCount: jobs.length,
        },
        jobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Company Details Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch company details.",
      },
      { status: 500 },
    );
  }
}
