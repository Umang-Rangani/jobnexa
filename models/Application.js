import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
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

    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobJobnexa",
      required: true,
    },

    coverLetter: {
      type: String,
      trim: true,
      default: "",
    },

    resume: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "reviewed", "shortlisted", "rejected"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

// Prevent duplicate applications for the same job
// Only for candidates whose reference is not null
applicationSchema.index(
  { candidate: 1, job: 1 },
  {
    unique: true,
    partialFilterExpression: {
      candidate: { $type: "objectId" },
    },
  },
);

const Application =
  mongoose.models.ApplicationJobnexa ||
  mongoose.model("ApplicationJobnexa", applicationSchema);

export default Application;
