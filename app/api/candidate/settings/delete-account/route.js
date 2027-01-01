import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import cloudinary from "@/lib/cloudinary";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import SavedJob from "@/models/SavedJob";
import Application from "@/models/Application";
import Interview from "@/models/Interview";
import Notification from "@/models/Notification";
import { getAuthUser } from "@/lib/auth";

export async function DELETE(request) {
  try {
    // 1. Authentication
    const authUser = await getAuthUser();

    if (!authUser) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    // 2. Candidate Role
    if (authUser.role !== "candidate") {
      return NextResponse.json(
        {
          success: false,
          message: "Only candidates can delete their accounts.",
        },
        { status: 403 },
      );
    }

    // 3. Request Body
    const body = await request.json();
    const password = body.password;

    if (!password || typeof password !== "string") {
      return NextResponse.json(
        { success: false, message: "Current password is required." },
        { status: 400 },
      );
    }

    await connectDB();

    // 4. Verify Current Password
    const user = await User.findById(authUser.id).select("+password");

    if (!user || !user.isActive) {
      return NextResponse.json(
        { success: false, message: "Account not found." },
        { status: 404 },
      );
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { success: false, message: "Current password is incorrect." },
        { status: 400 },
      );
    }

    // 5. Collect Cloudinary Assets
    const profileImagePublicId = `jobnexa/candidate-profiles/candidate-${authUser.id}`;

    const resumeFolders = [
      {
        resource_type: "raw",
        prefix: `jobnexa/candidate-resumes/candidate-${authUser.id}-`,
      },
      {
        resource_type: "image",
        prefix: `jobnexa/candidate-resumes/candidate-${authUser.id}-`,
      },
    ];

    const assetsToDelete = [
      {
        public_id: profileImagePublicId,
        resource_type: "image",
      },
    ];

    // Search all candidate resume uploads in both resource types
    for (const folder of resumeFolders) {
      let nextCursor;

      do {
        const result = await cloudinary.api.resources({
          type: "upload",
          resource_type: folder.resource_type,
          prefix: folder.prefix,
          max_results: 500,
          next_cursor: nextCursor,
        });

        for (const resource of result.resources || []) {
          assetsToDelete.push({
            public_id: resource.public_id,
            resource_type: folder.resource_type,
          });
        }

        nextCursor = result.next_cursor;
      } while (nextCursor);
    }

    // 7. Database Transaction
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        // Recheck user before deleting
        const currentUser = await User.findById(authUser.id)
          .select("+password")
          .session(session);

        if (!currentUser) {
          throw new Error("Account no longer exists.");
        }

        // Delete candidate profile and saved jobs
        await CandidateProfile.deleteMany({ user: authUser.id }, { session });

        await SavedJob.deleteMany({ candidate: authUser.id }, { session });

        // Preserve applications but anonymize candidate data
        await Application.updateMany(
          { candidate: authUser.id },
          {
            $set: {
              candidate: null,
              candidateName: "Deleted Candidate",
              resume: "",
            },
          },
          { session },
        );

        // Preserve interviews but anonymize candidate data
        await Interview.updateMany(
          { candidate: authUser.id },
          {
            $set: {
              candidate: null,
              candidateName: "Deleted Candidate",
            },
          },
          { session },
        );

        // Delete candidate's own notifications
        await Notification.deleteMany({ recipient: authUser.id }, { session });

        // Remove deleted candidate as notification sender
        await Notification.updateMany(
          { sender: authUser.id },
          { $set: { sender: null } },
          { session },
        );

        // Permanently delete candidate account
        await User.deleteOne({ _id: authUser.id }, { session });
      });
    } finally {
      await session.endSession();
    }

    // 8. Delete Cloudinary Assets After Database Commit
    for (const asset of assetsToDelete) {
      try {
        const result = await cloudinary.uploader.destroy(asset.public_id, {
          resource_type: asset.resource_type,
          invalidate: true,
        });

        if (result.result !== "ok" && result.result !== "not found") {
          console.error("Cloudinary Deletion Warning:", {
            public_id: asset.public_id,
            result: result.result,
          });
        }
      } catch (cloudinaryError) {
        console.error(
          "Cloudinary Asset Deletion Failed:",
          asset.public_id,
          cloudinaryError,
        );
      }
    }

    const response = NextResponse.json(
      {
        success: true,
        message: "Your account has been permanently deleted.",
      },
      { status: 200 },
    );

    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error("Delete Candidate Account Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete your account. Please try again.",
      },
      { status: 500 },
    );
  }
}
