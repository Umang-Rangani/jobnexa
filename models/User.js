import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },

    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },

    // Admin Personal Email (Optional)
    personalEmail: {
      type: String,
      default: "",
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    // User Role
    role: {
      type: String,
      enum: ["candidate", "recruiter", "companyOwner", "superadmin"],
      default: "candidate",
      required: true,
    },

    // Account Status
    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },

    // Email Verification
    isEmailVerified: {
      type: Boolean,
      default: false,
    },

    // Admin Approval System
    approvalStatus: {
      type: String,
      enum: ["not_required", "pending", "approved", "rejected"],
      default: "not_required",
    },

    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserJobnexa",
      default: null,
    },

    approvedAt: {
      type: Date,
      default: null,
    },

    rejectedAt: {
      type: Date,
      default: null,
    },

    rejectionReason: {
      type: String,
      default: "",
      trim: true,
    },

    // Recruiter Company Assignment
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CompanyJobnexa",
      default: null,
    },

    // Recruiter Permissions (Controlled by Admin)
    permissions: {
      viewDashboard: {
        type: Boolean,
        default: false,
      },

      viewCompany: {
        type: Boolean,
        default: false,
      },

      editCompany: {
        type: Boolean,
        default: false,
      },

      postJob: {
        type: Boolean,
        default: false,
      },

      editJob: {
        type: Boolean,
        default: false,
      },

      manageJobs: {
        type: Boolean,
        default: false,
      },

      viewApplications: {
        type: Boolean,
        default: false,
      },

      updateApplications: {
        type: Boolean,
        default: false,
      },

      viewCandidates: {
        type: Boolean,
        default: false,
      },

      viewResumes: {
        type: Boolean,
        default: false,
      },

      scheduleInterviews: {
        type: Boolean,
        default: false,
      },

      manageInterviews: {
        type: Boolean,
        default: false,
      },

      viewAnalytics: {
        type: Boolean,
        default: false,
      },

      canChangePassword: {
        type: Boolean,
        default: false,
      },
    },

    profileImage: {
      type: String,
      default: "",
    },

    // Email Change OTP
    emailChangeOTPHash: {
      type: String,
      default: null,
      select: false,
    },

    emailChangeOldEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailChangeNewEmailVerified: {
      type: Boolean,
      default: false,
    },

    emailChangeOTPExpires: {
      type: Date,
      default: null,
      select: false,
    },

    emailChangeOTPAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    emailChangeOTPLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    pendingEmail: {
      type: String,
      default: null,
      lowercase: true,
      trim: true,
    },

    // Email Verification OTP
    emailVerificationOTPHash: {
      type: String,
      default: null,
      select: false,
    },

    emailVerificationOTPExpires: {
      type: Date,
      default: null,
      select: false,
    },

    emailVerificationOTPAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    emailVerificationOTPLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    // Password Reset OTP
    passwordResetOTPHash: {
      type: String,
      default: null,
      select: false,
    },

    passwordResetOTPExpires: {
      type: Date,
      default: null,
      select: false,
    },

    passwordResetOTPAttempts: {
      type: Number,
      default: 0,
      select: false,
    },

    passwordResetOTPLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },

    passwordResetVerifiedTokenHash: {
      type: String,
      default: null,
      select: false,
    },

    passwordResetVerifiedTokenExpires: {
      type: Date,
      default: null,
      select: false,
    },

    // Notification Preferences
    notificationPreferences: {
      applicationUpdates: {
        type: Boolean,
        default: true,
      },

      interviewAlerts: {
        type: Boolean,
        default: true,
      },

      jobRecommendations: {
        type: Boolean,
        default: true,
      },
    },

    // Privacy Settings
    privacySettings: {
      profileVisibility: {
        type: Boolean,
        default: true,
      },

      resumeVisibility: {
        type: Boolean,
        default: true,
      },

      recruiterContact: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  },
);

const User =
  mongoose.models.UserJobnexa || mongoose.model("UserJobnexa", userSchema);

export default User;
