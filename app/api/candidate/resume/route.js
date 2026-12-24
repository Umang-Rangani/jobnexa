import { NextResponse } from "next/server";
import { Readable } from "stream";
import { randomUUID } from "crypto";

import cloudinary from "@/lib/cloudinary";
import { getAuthUser } from "@/lib/auth";

export async function POST(request) {
  try {
    // 1. Check authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    console.log("Resume Upload Auth User:", user);

    // 2. Check candidate role
    if (user.role !== "candidate") {
      return NextResponse.json(
        { success: false, message: "Only candidates can upload resumes." },
        { status: 403 },
      );
    }

    // 3. Get PDF from FormData
    const formData = await request.formData();
    const file = formData.get("resume");

    if (!file || typeof file === "string" || file.size === 0) {
      return NextResponse.json(
        { success: false, message: "Please select a PDF resume." },
        { status: 400 },
      );
    }

    // 4. Validate file type
    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { success: false, message: "Only PDF files are allowed." },
        { status: 400 },
      );
    }

    // 5. Validate file size (5 MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { success: false, message: "Resume size must be less than 5 MB." },
        { status: 400 },
      );
    }

    // 6. Convert file into Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 7. Upload PDF to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "jobnexa/candidate-resumes",
          public_id: `candidate-${user.id}-${randomUUID()}`,
          resource_type: "raw",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );

      Readable.from(buffer).pipe(stream);
    });

    // 8. Return uploaded resume URL
    return NextResponse.json({
      success: true,
      message: "Resume uploaded successfully.",
      resume: uploadResult.secure_url,
    });
  } catch (error) {
    console.error("Candidate Resume Upload Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload resume.",
      },
      { status: 500 },
    );
  }
}
