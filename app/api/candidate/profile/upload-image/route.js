import { NextResponse } from "next/server";
import { Readable } from "stream";

import connectDB from "@/lib/db";
import cloudinary from "@/lib/cloudinary";
import { getAuthUser } from "@/lib/auth";
import User from "@/models/User";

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

    // 2. Check candidate role
    if (user.role !== "candidate") {
      return NextResponse.json(
        { success: false, message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    // 3. Get image from FormData
    const formData = await request.formData();
    const file = formData.get("image");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Please select a profile image." },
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
          message: "Image size must be less than 2 MB.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    // 6. Check candidate account
    const existingUser = await User.findById(user.id).select("profileImage");

    if (!existingUser) {
      return NextResponse.json(
        { success: false, message: "Candidate account not found." },
        { status: 404 },
      );
    }

    // 7. Convert file into Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 8. Upload image to Cloudinary
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "jobnexa/candidate-profiles",
          public_id: `candidate-${user.id}`,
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

    // 9. Save image URL in User model
    existingUser.profileImage = uploadResult.secure_url;
    await existingUser.save();

    // 10. Return uploaded image
    return NextResponse.json({
      success: true,
      message: "Profile image uploaded successfully.",
      profileImage: uploadResult.secure_url,
    });
  } catch (error) {
    console.error("Candidate Profile Image Upload Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to upload profile image.",
      },
      { status: 500 },
    );
  }
}
