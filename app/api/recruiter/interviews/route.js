import mongoose from "mongoose";
import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";

import Application from "@/models/Application";
import Interview from "@/models/Interview";
import Job from "@/models/Job";
import Notification from "@/models/Notification";
import User from "@/models/User";
import axios from "axios";

// GET - Fetch Recruiter's Interviews
export async function GET() {
  try {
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
          message: "Only recruiters can access interviews.",
        },
        { status: 403 },
      );
    }

    await connectDB();

    const interviews = await Interview.find({
      recruiter: user.id,
    })
      .populate("candidate", "name email")
      .populate("job", "title location")
      .populate("application", "status candidateName")
      .sort({ createdAt: -1 })
      .lean();

    const formattedInterviews = interviews.map((interview) => ({
      ...interview,
      candidate: interview.candidate || {
        name:
          interview.candidateName ||
          interview.application?.candidateName ||
          "Deleted Candidate",
        email: "",
      },
    }));

    return NextResponse.json({
      success: true,
      count: formattedInterviews.length,
      interviews: formattedInterviews,
    });
  } catch (error) {
    console.error("Recruiter Interviews Fetch Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}

// POST - Schedule Interview
export async function POST(request) {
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
          message: "Only recruiters can schedule interviews.",
        },
        { status: 403 },
      );
    }

    await connectDB();

    // 2. Request Body
    const body = await request.json();

    const {
      applicationId,
      title,
      interviewDate,
      duration,
      interviewMode,
      meetingLink,
      location,
      notes,
    } = body;

    // 3. Validate Application ID
    if (!applicationId || !mongoose.Types.ObjectId.isValid(applicationId)) {
      return NextResponse.json(
        { success: false, message: "Valid application ID is required." },
        { status: 400 },
      );
    }

    // 4. Required Fields Validation
    if (!title?.trim() || !interviewDate || !interviewMode) {
      return NextResponse.json(
        { success: false, message: "Please provide all required fields." },
        { status: 400 },
      );
    }

    if (!["Online", "Offline"].includes(interviewMode)) {
      return NextResponse.json(
        { success: false, message: "Invalid interview mode." },
        { status: 400 },
      );
    }

    // 5. Date Validation
    const parsedDate = new Date(interviewDate);

    if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
      return NextResponse.json(
        { success: false, message: "Interview date must be in the future." },
        { status: 400 },
      );
    }

    // 6. Duration Validation
    const parsedDuration = Number(duration ?? 30);

    if (
      !Number.isInteger(parsedDuration) ||
      parsedDuration < 1 ||
      parsedDuration > 480
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Duration must be between 1 and 480 minutes.",
        },
        { status: 400 },
      );
    }

    // 7. Mode Validation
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

    // 8. Find Application
    const application = await Application.findById(applicationId)
      .populate("job", "title recruiter")
      .populate("candidate", "name");

    if (!application || !application.job) {
      return NextResponse.json(
        { success: false, message: "Application not found." },
        { status: 404 },
      );
    }

    // 9. Check Job Ownership
    if (application.job.recruiter.toString() !== user.id) {
      return NextResponse.json(
        {
          success: false,
          message: "You cannot schedule an interview for this application.",
        },
        { status: 403 },
      );
    }

    // 10. Check Candidate Availability
    if (!application.candidate) {
      return NextResponse.json(
        {
          success: false,
          message: "Cannot schedule an interview for a deleted candidate.",
        },
        { status: 400 },
      );
    }

    // 11. Create Interview
    const interview = await Interview.create({
      application: application._id,
      candidate: application.candidate._id,
      candidateName:
        application.candidateName ||
        application.candidate.name ||
        "Deleted Candidate",
      recruiter: user.id,
      job: application.job._id,
      title: title.trim(),
      interviewDate: parsedDate,
      duration: parsedDuration,
      interviewMode,
      meetingLink: meetingLink?.trim() || "",
      location: location?.trim() || "",
      notes: notes?.trim() || "",
    });

    // 12. Create Candidate Notification
    const candidate = await User.findById(application.candidate._id).select(
      "notificationPreferences",
    );

    if (candidate?.notificationPreferences?.interviewUpdates !== false) {
      const notification = await Notification.create({
        recipient: application.candidate._id,
        sender: user.id,
        type: "interview_scheduled",
        title: "Interview Scheduled",
        message: `Your interview for ${application.job.title} has been scheduled.`,
        link: `/candidate/interviews/${interview._id}`,
        relatedId: interview._id,
        relatedModel: "InterviewJobnexa",
      });

      // Send Real-Time Notification
      try {
        const response = await axios.post(
          `${process.env.SOCKET_SERVER_INTERNAL_URL}/emit`,
          {
            userId: application.candidate._id.toString(),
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

    return NextResponse.json(
      {
        success: true,
        message: "Interview scheduled successfully.",
        interview,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Schedule Interview Error:", error);

    return NextResponse.json(
      { success: false, message: "Something went wrong." },
      { status: 500 },
    );
  }
}
