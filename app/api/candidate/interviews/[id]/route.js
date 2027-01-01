import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Interview from "@/models/Interview";

// GET - Fetch Single Candidate Interview Details
export async function GET(request, { params }) {
  try {
    // Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return NextResponse.json(
        {
          success: false,
          message: "Only candidates can access interview details.",
        },
        { status: 403 },
      );
    }

    // Get Interview ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview ID." },
        { status: 400 },
      );
    }

    await connectDB();

    // Fetch Interview Belonging To Logged-in Candidate
    const interview = await Interview.findOne({
      _id: id,
      candidate: user.id,
    })
      .populate("recruiter", "name email")
      .populate({
        path: "job",
        select: "title location employmentType workMode",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      });

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview not found." },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        user: {
          name: user.name,
        },
        interview,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Interview Details Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
