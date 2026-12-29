import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import Company from "@/models/Company";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Candidate Applications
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
        { message: "Only candidates can view applications." },
        { status: 403 },
      );
    }

    await connectDB();

    const applications = await Application.find({
      candidate: user.id,
    })
      .populate({
        path: "job",
        select:
          "title location employmentType workMode salaryMin salaryMax status",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 });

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
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Candidate Role
    if (user.role !== "candidate") {
      return Response.json(
        { message: "Only candidates can apply for jobs." },
        { status: 403 },
      );
    }

    // 3. Request Body
    const { jobId, coverLetter, resume } = await request.json();

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return Response.json(
        { message: "Valid Job ID is required." },
        { status: 400 },
      );
    }

    // 4. Database Connection
    await connectDB();

    // 5. Fetch Candidate Details
    const candidate = await User.findById(user.id).select("name email");

    const profile = await CandidateProfile.findOne({
      user: user.id,
    });

    // 6. Profile Completion Validation
    const missingFields = [];

    if (!candidate?.name?.trim()) {
      missingFields.push("Full Name");
    }

    if (!candidate?.email?.trim()) {
      missingFields.push("Email");
    }

    if (!profile?.phone?.trim()) {
      missingFields.push("Phone");
    }

    if (!profile?.location?.trim()) {
      missingFields.push("Location");
    }

    if (
      !profile?.dateOfBirth ||
      isNaN(new Date(profile.dateOfBirth).getTime())
    ) {
      missingFields.push("Date of Birth");
    } else if (new Date(profile.dateOfBirth) > new Date()) {
      missingFields.push("Valid Date of Birth");
    }

    if (!profile?.gender) {
      missingFields.push("Gender");
    }

    if (!profile?.professionalTitle?.trim()) {
      missingFields.push("Professional Title");
    }

    if (!profile?.experience?.trim()) {
      missingFields.push("Experience");
    }

    if (!profile?.skills?.length) {
      missingFields.push("Skills");
    }

    if (!profile?.summary?.trim()) {
      missingFields.push("Summary");
    }

    // Existing profile resume or newly uploaded resume
    const finalResume = resume || profile?.resume;

    if (!finalResume) {
      missingFields.push("Resume");
    }

    if (missingFields.length > 0) {
      return Response.json(
        {
          success: false,
          profileIncomplete: true,
          message: "Please complete your profile before applying for a job.",
          missingFields,
        },
        { status: 400 },
      );
    }

    // 7. Validate Resume URL
    try {
      const resumeUrl = new URL(finalResume);

      const isCloudinary =
        resumeUrl.protocol === "https:" &&
        (resumeUrl.hostname === "cloudinary.com" ||
          resumeUrl.hostname.endsWith(".cloudinary.com"));

      if (!isCloudinary) {
        return Response.json(
          { message: "Please upload a valid resume." },
          { status: 400 },
        );
      }
    } catch {
      return Response.json(
        { message: "Please upload a valid resume." },
        { status: 400 },
      );
    }

    // 8. Find Job
    const job = await Job.findById(jobId);

    if (!job || !job.isActive || job.status !== "approved") {
      return Response.json(
        { message: "This job is not available for applications." },
        { status: 404 },
      );
    }

    // 9. Check Application Deadline
    if (
      job.applicationDeadline &&
      new Date(job.applicationDeadline) < new Date()
    ) {
      return Response.json(
        { message: "Application deadline has passed." },
        { status: 400 },
      );
    }

    // 10. Prevent Applying to Own Job
    if (job.recruiter?.toString() === user.id) {
      return Response.json(
        { message: "You cannot apply for your own job." },
        { status: 403 },
      );
    }

    // 11. Duplicate Application Check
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

    // 12. Save Newly Uploaded Resume to Profile
    if (resume && resume !== profile?.resume) {
      await CandidateProfile.findOneAndUpdate(
        { user: user.id },
        { $set: { resume: finalResume } },
        { new: true, upsert: true },
      );
    }

    
    const application = await Application.create({
      candidate: user.id,
      candidateName: candidate.name.trim(),
      job: jobId,
      coverLetter: coverLetter?.trim() || "",
      resume: finalResume,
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
