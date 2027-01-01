import mongoose from "mongoose";

const interviewSchema = new mongoose.Schema(
  {
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ApplicationJobnexa",
      required: true,
    },

    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      default: null,
    },

    candidateName: {
      type: String,
      trim: true,
      default: "",
    },

    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      required: true,
    },

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobJobnexa",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    interviewDate: {
      type: Date,
      required: true,
    },

    duration: {
      type: Number,
      default: 30,
    },

    interviewMode: {
      type: String,
      enum: ["Online", "Offline"],
      required: true,
    },

    meetingLink: {
      type: String,
      trim: true,
      default: "",
    },

    location: {
      type: String,
      trim: true,
      default: "",
    },

    notes: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["scheduled", "completed", "cancelled", "rescheduled"],
      default: "scheduled",
    },
  },
  { timestamps: true },
);

const Interview =
  mongoose.models.InterviewJobnexa ||
  mongoose.model("InterviewJobnexa", interviewSchema);

export default Interview;
