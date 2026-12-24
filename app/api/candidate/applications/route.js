import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import Company from "@/models/Company";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Candidate Applications
export async function GET() {
  try {
    // 1. Check Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Check Candidate Role
    if (user.role !== "candidate") {
      return Response.json(
        { message: "Only candidates can view applications." },
        { status: 403 },
      );
    }

    // 3. Connect Database
    await connectDB();

    // 4. Fetch Candidate Applications
    const applications = await Application.find({
      candidate: user.id,
    })
      .populate({
        path: "job",
        select: "title location employmentType workMode salaryMin salaryMax status",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 });

    // 5. Send Response
    return Response.json(
      {
        success: true,
        count: applications.length,
        applications,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Candidate Applications Error:", error);

    return Response.json(
      { message: "Failed to fetch applications." },
      { status: 500 },
    );
  }
}

// POST - Apply for Job
export async function POST(request) {
  try {
    // 1. Check Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Check Candidate Role
    if (user.role !== "candidate") {
      return Response.json(
        { message: "Only candidates can apply for jobs." },
        { status: 403 },
      );
    }

    // 3. Get Request Body
    const { jobId, coverLetter, resume } = await request.json();

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return Response.json(
        { message: "Valid Job ID is required." },
        { status: 400 },
      );
    }

    // 4. Connect Database
    await connectDB();

    // 5. Find Job
    const job = await Job.findById(jobId);

    if (!job || !job.isActive || job.status !== "approved") {
      return Response.json(
        { message: "This job is not available for applications." },
        { status: 404 },
      );
    }

    // 6. Check Application Deadline
    if (new Date(job.applicationDeadline) < new Date()) {
      return Response.json(
        { message: "Application deadline has passed." },
        { status: 400 },
      );
    }

    // 7. Prevent Recruiter from Applying to Own Job
    if (job.recruiter.toString() === user.id) {
      return Response.json(
        { message: "You cannot apply for your own job." },
        { status: 403 },
      );
    }

    // 8. Check Duplicate Application
    const existingApplication = await Application.findOne({
      candidate: user.id,
      job: jobId,
    });

    if (existingApplication) {
      return Response.json(
        { message: "You have already applied for this job." },
        { status: 409 },
      );
    }

    // 9. Create Application
    const application = await Application.create({
      candidate: user.id,
      job: jobId,
      coverLetter: coverLetter || "",
      resume: resume || "",
    });

    return Response.json(
      {
        success: true,
        message: "Job application submitted successfully!",
        application,
      },
      { status: 201 },
    );
  } catch (error) {
    // Handle Duplicate Key Error
    if (error.code === 11000) {
      return Response.json(
        { message: "You have already applied for this job." },
        { status: 409 },
      );
    }

    console.error("Apply Job Error:", error);

    return Response.json(
      { message: "Failed to submit job application." },
      { status: 500 },
    );
  }
}
