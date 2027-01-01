import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Application from "@/models/Application";
import { getAuthUser } from "@/lib/auth";
import axios from "axios";

import Job from "@/models/Job";
import Company from "@/models/Company";
import Notification from "@/models/Notification";
import User from "@/models/User";

// GET - Fetch Single Application Details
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

    // 3. Get Application ID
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
    const application = await Application.findById(id)
      .populate("candidate", "name email profileImage")
      .populate({
        path: "job",
        select:
          "title description location employmentType workMode recruiter company",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      });

    if (!application || !application.job) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    // 6. Verify Job Ownership
    if (application.job.recruiter.toString() !== user.id) {
      return Response.json(
        { message: "You are not authorized to view this application." },
        { status: 403 },
      );
    }

    // 7. Return Application
    return Response.json(
      {
        success: true,
        application,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Application Details Error:", error);

    return Response.json(
      { message: "Failed to load application details." },
      { status: 500 },
    );
  }
}

// PATCH - Update Application Status
export async function PATCH(request, { params }) {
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

    // 3. Get Application ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { message: "Invalid Application ID." },
        { status: 400 },
      );
    }

    // 4. Get New Status
    const { status } = await request.json();

    const allowedStatuses = ["pending", "reviewed", "shortlisted", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return Response.json(
        { message: "Invalid application status." },
        { status: 400 },
      );
    }

    // 5. Connect Database
    await connectDB();

    // 6. Find Application
    const application = await Application.findById(id).populate(
      "job",
      "title recruiter",
    );

    if (!application || !application.job) {
      return Response.json(
        { message: "Application not found." },
        { status: 404 },
      );
    }

    // 7. Verify Job Ownership
    if (application.job.recruiter.toString() !== user.id) {
      return Response.json(
        { message: "You are not authorized to update this application." },
        { status: 403 },
      );
    }

    // 8. Check Whether Status Changed
    const oldStatus = application.status;

    if (oldStatus === status) {
      return Response.json(
        {
          success: true,
          message: "Application status is already up to date.",
          application,
        },
        { status: 200 },
      );
    }

    // 9. Update Application
    application.status = status;
    await application.save();

    // 10. Create Candidate Notification
    if (application.candidate) {
      const candidate = await User.findById(application.candidate).select(
        "notificationPreferences",
      );

      if (candidate?.notificationPreferences?.applicationUpdates !== false) {
        const notification = await Notification.create({
          recipient: application.candidate,
          sender: user.id,
          type: "application_update",
          title: "Application Status Updated",
          message: `Your application for ${application.job.title} is now ${status}.`,
          link: "/candidate/applications",
          relatedId: application._id,
          relatedModel: "ApplicationJobnexa",
        });

        // Send Real-Time Notification
        try {
          console.log("Notification Created:", notification._id);

          console.log(
            "Socket Server URL:",
            process.env.SOCKET_SERVER_INTERNAL_URL,
          );

          console.log("Sending Notification To Socket Server...");

          const response = await axios.post(
            `${process.env.SOCKET_SERVER_INTERNAL_URL}/emit`,
            {
              userId: application.candidate.toString(),
              notification: {
                _id: notification._id.toString(),
                type: notification.type,
                title: notification.title,
                message: notification.message,
                link: notification.link,
                isRead: notification.isRead,
                createdAt: notification.createdAt,
              },
            },
            {
              headers: {
                "x-socket-secret": process.env.SOCKET_SERVER_SECRET,
              },
              timeout: 5000,
            },
          );

          console.log("Socket Server Response:", response.data);
        } catch (socketError) {
          console.error(
            "Real-Time Notification Error:",
            socketError.response?.data || socketError.message,
          );
        }
      }
    }

    // 11. Return Updated Application
    return Response.json(
      {
        success: true,
        message: "Application status updated successfully.",
        application,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Application Status Error:", error);

    return Response.json(
      { message: "Failed to update application status." },
      { status: 500 },
    );
  }
}
