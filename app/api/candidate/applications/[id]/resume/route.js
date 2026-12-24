import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import Application from "@/models/Application";
import { getAuthUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Candidate Role
    if (user.role !== "candidate") {
      return NextResponse.json(
        { message: "Only candidates can view resumes." },
        { status: 403 },
      );
    }

    // 3. Validate Application ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid application ID." },
        { status: 400 },
      );
    }

    // 4. Connect Database
    await connectDB();

    // 5. Find Candidate Application
    const application = await Application.findOne({
      _id: id,
      candidate: user.id,
    });

    if (!application || !application.resume) {
      return NextResponse.json(
        { message: "Resume not found." },
        { status: 404 },
      );
    }

    // 6. Validate Cloudinary URL
    const resumeUrl = new URL(application.resume);

    if (
      resumeUrl.protocol !== "https:" ||
      resumeUrl.hostname !== "res.cloudinary.com"
    ) {
      return NextResponse.json(
        { message: "Invalid resume URL." },
        { status: 400 },
      );
    }

    // 7. Fetch Resume
    const resumeResponse = await fetch(resumeUrl);

    if (!resumeResponse.ok) {
      return NextResponse.json(
        { message: "Failed to load resume." },
        { status: 502 },
      );
    }

    // 8. Return PDF
    const download = new URL(request.url).searchParams.get("download");

    return new Response(resumeResponse.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": download
          ? 'attachment; filename="candidate-resume.pdf"'
          : 'inline; filename="candidate-resume.pdf"',
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Candidate Resume Error:", error);

    return NextResponse.json(
      { message: "Failed to load resume." },
      { status: 500 },
    );
  }
}
