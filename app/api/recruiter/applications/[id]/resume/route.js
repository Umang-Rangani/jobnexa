import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import { getAuthUser } from "@/lib/auth";

export async function GET(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Recruiter Role
    if (user.role !== "recruiter") {
      
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Application ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "Invalid Application ID." },
        { status: 400 },
      );
    }

    // 4. Connect Database
    await connectDB();

    // 5. Find Application
    const application = await Application.findById(id).populate({
      path: "job",
      select: "recruiter",
    });

    if (!application || !application.job) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    // 6. Verify Recruiter Ownership
    if (application.job.recruiter.toString() !== user.id) {
      return Response.json(
        { message: "You are not authorized to download this resume." },
        { status: 403 },
      );
    }

    // 7. Check Resume
    if (!application.resume) {
      return Response.json({ message: "Resume not found." }, { status: 404 });
    }

    // 8. Validate Cloudinary URL
    const resumeUrl = new URL(application.resume);

    if (
      resumeUrl.hostname !== "res.cloudinary.com" ||
      !resumeUrl.pathname.includes("/raw/upload/")
    ) {
      return Response.json({ message: "Invalid resume URL." }, { status: 400 });
    }

    // 9. Fetch Original PDF from Cloudinary
    const pdfResponse = await fetch(resumeUrl.toString());

    if (!pdfResponse.ok) {
      throw new Error("Unable to fetch resume from Cloudinary.");
    }

    // 10. Check View or Download
    const isDownload =
      new URL(request.url).searchParams.get("download") === "1";

    // 11. Return PDF
    return new Response(pdfResponse.body, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `${
          isDownload ? "attachment" : "inline"
        }; filename="Candidate-Resume.pdf"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("Download Candidate Resume Error:", error);

    return Response.json(
      { message: "Failed to download candidate resume." },
      { status: 500 },
    );
  }
}
