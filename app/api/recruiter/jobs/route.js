import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Company from "@/models/Company";
import Job from "@/models/Job";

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

    const jobs = await Job.find({
      recruiter: user.id,
    })
      .populate("company", "companyName logo")
      .sort({ createdAt: -1 });

    return Response.json(
      {
        success: true,
        count: jobs.length,
        jobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Recruiter Jobs Error:", error);

    return Response.json({ message: "Failed to fetch jobs." }, { status: 500 });
  }
}

// POST - Create New Job
export async function POST(request) {
  try {
    // 1. Check logged-in user
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    // 2. Check recruiter role
    if (user.role !== "recruiter") {
      return NextResponse.json(
        { success: false, message: "Only recruiters can post jobs." },
        { status: 403 },
      );
    }

    // 3. Get request body
    const body = await request.json();

    const {
      title,
      description,
      responsibilities,
      requirements,
      skills,
      category,
      employmentType,
      workMode,
      experience,
      salaryMin,
      salaryMax,
      location,
      vacancies,
      applicationDeadline,
    } = body;

    // 4. Validate required fields
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !employmentType ||
      !workMode ||
      !experience ||
      !location?.trim() ||
      !applicationDeadline
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields." },
        { status: 400 },
      );
    }

    // 5. Connect Database
    await connectDB();

    // 6. Check recruiter company profile
    const company = await Company.findOne({
      recruiter: user.id,
    });

    if (!company) {
      return NextResponse.json(
        {
          success: false,
          message: "Please complete your company profile first.",
        },
        { status: 400 },
      );
    }

    // 7. Prepare Job Data
    const job = await Job.create({
      recruiter: user.id,
      company: company._id,
      title,
      description,
      responsibilities: responsibilities || [],
      requirements: requirements || [],
      skills: skills || [],
      category,
      employmentType,
      workMode,
      experience,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      location,
      vacancies: vacancies ? Number(vacancies) : 1,
      applicationDeadline: new Date(applicationDeadline),
    });

    // 8. Success Response
    return NextResponse.json(
      {
        success: true,
        message: "Job posted successfully. Waiting for admin approval.",
        job,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Create Job Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to post job.",
      },
      { status: 500 },
    );
  }
}
