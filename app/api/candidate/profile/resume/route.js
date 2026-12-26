import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import CandidateProfile from "@/models/CandidateProfile";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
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

    // 3. Connect Database
    await connectDB();

    // 4. Find Candidate Profile
    const profile = await CandidateProfile.findOne({
      user: user.id,
    }).select("resume");

    if (!profile || !profile.resume) {
      return NextResponse.json(
        { message: "Resume not found." },
        { status: 404 },
      );
    }

    // 5. Validate Cloudinary URL
    const resumeUrl = new URL(profile.resume);

    if (
      resumeUrl.protocol !== "https:" ||
      resumeUrl.hostname !== "res.cloudinary.com"
    ) {
      return NextResponse.json(
        { message: "Invalid resume URL." },
        { status: 400 },
      );
    }

    // 6. Fetch Resume from Cloudinary
    const resumeResponse = await fetch(resumeUrl);

    if (!resumeResponse.ok || !resumeResponse.body) {
      return NextResponse.json(
        { message: "Failed to load resume." },
        { status: 502 },
      );
    }

    // 7. Return PDF Inline
    return new Response(resumeResponse.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'inline; filename="candidate-resume.pdf"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Candidate Profile Resume Error:", error);

    return NextResponse.json(
      { message: "Failed to load resume." },
      { status: 500 },
    );
  }
}
