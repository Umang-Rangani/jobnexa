import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import SavedJob from "@/models/SavedJob";
import Job from "@/models/Job";
import Company from "@/models/Company";

// GET - Fetch Candidate Saved Jobs
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return NextResponse.json(
        { message: "Only candidates can view saved jobs." },
        { status: 403 },
      );
    }

    await connectDB();

    const savedJobs = await SavedJob.find({
      candidate: user.id,
    })
      .populate({
        path: "job",
        select:
          "title location employmentType workMode experience salaryMin salaryMax status isActive",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        success: true,
        count: savedJobs.length,
        savedJobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Saved Jobs Error:", error);

    return NextResponse.json(
      { message: "Failed to fetch saved jobs." },
      { status: 500 },
    );
  }
}

// POST - Save a Job
export async function POST(request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return NextResponse.json(
        { message: "Only candidates can save jobs." },
        { status: 403 },
      );
    }

    const { jobId } = await request.json();

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ message: "Invalid job ID." }, { status: 400 });
    }

    await connectDB();

    const job = await Job.findOne({
      _id: jobId,
      isActive: true,
      status: "approved",
    });

    if (!job) {
      return NextResponse.json(
        { message: "Job not found or unavailable." },
        { status: 404 },
      );
    }

    const existingSavedJob = await SavedJob.findOne({
      candidate: user.id,
      job: jobId,
    });

    if (existingSavedJob) {
      return NextResponse.json(
        { message: "Job is already saved." },
        { status: 409 },
      );
    }

    const savedJob = await SavedJob.create({
      candidate: user.id,
      job: jobId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Job saved successfully.",
        savedJob,
      },
      { status: 201 },
    );
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        { message: "Job is already saved." },
        { status: 409 },
      );
    }

    console.error("Save Job Error:", error);

    return NextResponse.json(
      { message: "Failed to save job." },
      { status: 500 },
    );
  }
}

// DELETE - Remove a Saved Job
export async function DELETE(request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return NextResponse.json(
        { message: "Only candidates can remove saved jobs." },
        { status: 403 },
      );
    }

    const { jobId } = await request.json();

    if (!jobId || !mongoose.Types.ObjectId.isValid(jobId)) {
      return NextResponse.json({ message: "Invalid job ID." }, { status: 400 });
    }

    await connectDB();

    const savedJob = await SavedJob.findOneAndDelete({
      candidate: user.id,
      job: jobId,
    });

    if (!savedJob) {
      return NextResponse.json(
        { message: "Saved job not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Job removed from saved jobs.",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Remove Saved Job Error:", error);

    return NextResponse.json(
      { message: "Failed to remove saved job." },
      { status: 500 },
    );
  }
}
