import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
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

    password: {
      type: String,
      required: [true, "Password is required"],
      select: false,
    },

    role: {
      type: String,
      enum: ["candidate", "recruiter", "companyOwner", "superadmin"],
      default: "candidate",
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    tokenVersion: {
      type: Number,
      default: 0,
    },

    isEmailVerified: {
      type: Boolean,
      default: false,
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

    profileImage: {
      type: String,
      default: "",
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
      emailNotifications: {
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
  },
  {
    timestamps: true,
  },
);

const User =
  mongoose.models.UserJobnexa || mongoose.model("UserJobnexa", userSchema);

export default User;
