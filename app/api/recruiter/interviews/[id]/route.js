import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Notification from "@/models/Notification";
import axios from "axios";

import Interview from "@/models/Interview";
import User from "@/models/User";
import Job from "@/models/Job";
import Company from "@/models/Company";
import Application from "@/models/Application";

// GET - Fetch Recruiter Interview Details
export async function GET(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return NextResponse.json(
        {
          success: false,
          message: "Only recruiters can access interview details.",
        },
        { status: 403 },
      );
    }

    await connectDB();

    // 2. Get Interview ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview ID." },
        { status: 400 },
      );
    }

    // 3. Find Interview with Related Information
    const interview = await Interview.findOne({
      _id: id,
      recruiter: user.id,
    })
      .populate("candidate", "name email profileImage")
      .populate({
        path: "job",
        select: "title location employmentType workMode",
        populate: {
          path: "company",
          select: "companyName logo",
        },
      })
      .populate("application", "status createdAt candidateName")
      .lean();

    // 4. Check Interview Exists
    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview not found." },
        { status: 404 },
      );
    }

    // 5. Handle Deleted Candidate
    const formattedInterview = {
      ...interview,
      candidate: interview.candidate || {
        name:
          interview.candidateName ||
          interview.application?.candidateName ||
          "Deleted Candidate",
        email: "",
        profileImage: "",
      },
    };

    // 6. Success Response
    return NextResponse.json(
      {
        success: true,
        interview: formattedInterview,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Interview Details Fetch Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch interview details." },
      { status: 500 },
    );
  }
}

// Helper - Create and Send Candidate Notification
async function sendInterviewNotification({
  interview,
  userId,
  type,
  title,
  message,
}) {
  const candidate = await User.findById(interview.candidate).select(
    "notificationPreferences",
  );

  if (candidate?.notificationPreferences?.interviewUpdates === false) {
    return;
  }

  const notification = await Notification.create({
    recipient: interview.candidate,
    sender: userId,
    type,
    title,
    message,
    link: "/candidate/interviews",
    relatedId: interview._id,
    relatedModel: "InterviewJobnexa",
  });

  // Send Real-Time Notification
  try {
    const response = await axios.post(
      `${process.env.SOCKET_SERVER_INTERNAL_URL}/emit`,
      {
        userId: interview.candidate.toString(),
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

// PATCH - Update Recruiter Interview
export async function PATCH(request, { params }) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return NextResponse.json(
        {
          success: false,
          message: "Only recruiters can update interviews.",
        },
        { status: 403 },
      );
    }

    await connectDB();

    // 2. Get Interview ID
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview ID." },
        { status: 400 },
      );
    }

    // 3. Find Recruiter's Interview
    const interview = await Interview.findOne({
      _id: id,
      recruiter: user.id,
    });

    if (!interview) {
      return NextResponse.json(
        { success: false, message: "Interview not found." },
        { status: 404 },
      );
    }

    // 4. Get Request Body
    const body = await request.json();

    // 5. Cancel Interview
    if (body.action === "cancel") {
      if (!["scheduled", "rescheduled"].includes(interview.status)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only scheduled interviews can be cancelled.",
          },
          { status: 400 },
        );
      }

      interview.status = "cancelled";

      await interview.save();

      // Send Cancellation Notification
      await sendInterviewNotification({
        interview,
        userId: user.id,
        type: "interview_cancelled",
        title: "Interview Cancelled",
        message: `Your interview for ${interview.title} has been cancelled.`,
      });

      return NextResponse.json(
        {
          success: true,
          message: "Interview cancelled successfully.",
          interview,
        },
        { status: 200 },
      );
    }

    // 6. Reactivate Interview
    if (body.action === "reactivate") {
      // Check interview status
      if (interview.status !== "cancelled") {
        return NextResponse.json(
          {
            success: false,
            message: "Only cancelled interviews can be reactivated.",
          },
          { status: 400 },
        );
      }

      // Check interview date
      if (
        !interview.interviewDate ||
        new Date(interview.interviewDate) <= new Date()
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This interview date has passed. Please schedule a new interview instead.",
          },
          { status: 400 },
        );
      }

      // Update status
      interview.status = "scheduled";

      await interview.save();

      // Send Reactivation Notification
      await sendInterviewNotification({
        interview,
        userId: user.id,
        type: "interview_rescheduled",
        title: "Interview Reactivated",
        message: `Your interview for ${interview.title} has been reactivated.`,
      });

      return NextResponse.json(
        {
          success: true,
          message: "Interview reactivated successfully.",
          interview,
        },
        { status: 200 },
      );
    }

    // 6. Check Edit Status
    if (["completed", "cancelled"].includes(interview.status)) {
      return NextResponse.json(
        {
          success: false,
          message: "Completed or cancelled interviews cannot be edited.",
        },
        { status: 400 },
      );
    }

    // 5. Get Request Body
    const {
      title,
      interviewDate,
      duration,
      interviewMode,
      meetingLink,
      location,
      notes,
    } = body;

    // 6. Validation
    if (!title?.trim() || !interviewDate || !duration || !interviewMode) {
      return NextResponse.json(
        {
          success: false,
          message: "Please provide all required interview details.",
        },
        { status: 400 },
      );
    }

    const updatedDate = new Date(interviewDate);
    const updatedDuration = Number(duration);

    if (Number.isNaN(updatedDate.getTime()) || updatedDate <= new Date()) {
      return NextResponse.json(
        {
          success: false,
          message: "Interview date must be in the future.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(updatedDuration) ||
      updatedDuration < 1 ||
      updatedDuration > 480
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Duration must be between 1 and 480 minutes.",
        },
        { status: 400 },
      );
    }

    if (!["Online", "Offline"].includes(interviewMode)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid interview mode.",
        },
        { status: 400 },
      );
    }

    if (interviewMode === "Online" && !meetingLink?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Meeting link is required for online interviews.",
        },
        { status: 400 },
      );
    }

    if (interviewMode === "Offline" && !location?.trim()) {
      return NextResponse.json(
        {
          success: false,
          message: "Location is required for offline interviews.",
        },
        { status: 400 },
      );
    }

    // 7. Update Interview
    interview.title = title.trim();
    interview.interviewDate = updatedDate;
    interview.duration = updatedDuration;
    interview.interviewMode = interviewMode;
    interview.meetingLink =
      interviewMode === "Online" ? meetingLink.trim() : "";
    interview.location = interviewMode === "Offline" ? location.trim() : "";
    interview.notes = notes?.trim() || "";

    await interview.save();

    
    // Send Reschedule Notification
    await sendInterviewNotification({
      interview,
      userId: user.id,
      type: "interview_rescheduled",
      title: "Interview Rescheduled",
      message: `Your interview for ${interview.title} has been rescheduled. New date: ${updatedDate.toLocaleString("en-IN")}.`,
    });

    // 8. Success Response
    return NextResponse.json(
      {
        success: true,
        message: "Interview updated successfully.",
        interview,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Interview Update Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update interview." },
      { status: 500 },
    );
  }
}
