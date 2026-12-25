import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Interview from "@/models/Interview";
import Job from "@/models/Job";
import Application from "@/models/Application";
import Company from "@/models/Company";

export async function GET() {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return NextResponse.json(
        { success: false, message: "Only candidates can access interviews." },
        { status: 403 },
      );
    }

    await connectDB();

    // 2. Fetch candidate interviews
    const interviews = await Interview.find({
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
      })
      .sort({ interviewDate: 1 });

    return NextResponse.json({
      success: true,
      count: interviews.length,
      interviews,
    });
  } catch (error) {
    console.error("Candidate Interviews Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
