import { NextResponse } from "next/server";
import { Readable } from "stream";

import cloudinary from "@/lib/cloudinary";
import { getAuthUser } from "@/lib/auth";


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
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    // 3. Get image from FormData
    const formData = await request.formData();
    const file = formData.get("logo");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Please select a logo." },
        { status: 400 },
      );
    }

    // 4. Validate image type
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        {
          success: false,
          message: "Only JPG, PNG and WEBP images are allowed.",
        },
        { status: 400 },
      );
    }

    // 5. Validate image size (2 MB)
    if (file.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        {
          success: false,
          message: "Logo size must be less than 2 MB.",
        },
        { status: 400 },
      );
    }

    // 6. Convert file into Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 7. Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "jobnexa/company-logos",
          public_id: `recruiter-${user.id}`,
          overwrite: true,
          invalidate: true,
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        },
      );


      

      Readable.from(buffer).pipe(stream);
    });


    console.log("uploadResult.secure_url", uploadResult.secure_url)

    // 8. Return uploaded image URL
    return NextResponse.json({
      success: true,
      message: "Company logo uploaded successfully.",
      logo: uploadResult.secure_url,
    });
  } catch (error) {
    console.error("Company Logo Upload Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload company logo.",
      },
      { status: 500 },
    );
  }
}
