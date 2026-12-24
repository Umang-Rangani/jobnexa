import mongoose from "mongoose";

const savedJobSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      required: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "JobJobnexa",
      required: true,
    },
  },
  { timestamps: true },
);

// One candidate can save a job only once.
savedJobSchema.index({ candidate: 1, job: 1 }, { unique: true });

const SavedJob =
  mongoose.models.SavedJobJobnexa ||
  mongoose.model("SavedJobJobnexa", savedJobSchema);

export default SavedJob;
