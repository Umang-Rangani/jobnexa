import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      default: null,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
    },

    industry: {
      type: String,
      required: true,
      trim: true,
    },

    website: {
      type: String,
      trim: true,
      default: "",
    },

    companySize: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
      trim: true,
    },

    foundedYear: {
      type: Number,
      default: null,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    logo: {
      type: String,
      default: "",
    },
  },

  {
    timestamps: true,
  },
);

companySchema.index(
  { recruiter: 1 },
  {
    unique: true,
    partialFilterExpression: {
      recruiter: { $type: "objectId" },
    },
    name: "recruiter_unique",
  },
);

const Company =
  mongoose.models.CompanyJobnexa ||
  mongoose.model("CompanyJobnexa", companySchema);

export default Company;
