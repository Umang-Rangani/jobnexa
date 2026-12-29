import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      required: true,
      index: true,
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      default: null,
    },

    type: {
      type: String,
      enum: [
        "application_update",
        "interview_scheduled",
        "interview_rescheduled",
        "interview_cancelled",
        "interview_reminder",
        "job_recommendation",
        "system",
      ],
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    link: {
      type: String,
      default: null,
    },

    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },

    relatedModel: {
      type: String,
      enum: ["ApplicationJobnexa", "InterviewJobnexa", "JobJobnexa", null],
      default: null,
    },

    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },

    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Notification listing optimization
notificationSchema.index({
  recipient: 1,
  createdAt: -1,
});

// Unread notifications optimization
notificationSchema.index({
  recipient: 1,
  isRead: 1,
});

const Notification =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);

export default Notification;
