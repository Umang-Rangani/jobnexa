"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LockKeyhole,
  Mail,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  RefreshCw,
  UserRound,
  Settings,
  MapPin,
  BriefcaseBusiness,
  CalendarDays,
  Pencil,
  CircleUserRound,
  Bell,
  Eye as EyeIcon,
  FileText,
  UserCheck,
  LogOut,
  UserX,
  Trash2,
  AlertTriangle,
  X,
} from "lucide-react";

import { toast } from "sonner";
import axiosInstance from "@/lib/axios";

import CandidateHeader from "@/components/layout/CandidateHeader";
import Breadcrumb from "@/components/common/Breadcrumb";
import Image from "next/image";
import DeleteConfirmModal from "@/components/common/DeleteConfirmModal";

export default function CandidateSettingsPage() {
  const router = useRouter();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [verificationToken, setVerificationToken] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const [resendCooldown, setResendCooldown] = useState(0);

  const [notifications, setNotifications] = useState({
    applicationUpdates: true,
    interviewAlerts: true,
    jobRecommendations: true,
    emailNotifications: true,
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: true,
    resumeVisibility: true,
    recruiterContact: true,
  });

  const [isLoadingPreferences, setIsLoadingPreferences] = useState(true);
  const [savingPreference, setSavingPreference] = useState("");

  const [confirmation, setConfirmation] = useState("");

  const [deletePassword, setDeletePassword] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  const [user, setUser] = useState({
    name: "",
    email: "",
    role: "Job Seeker",
    status: "Active",
    location: "Not added yet",
    professionalTitle: "Not added yet",
    memberSince: "Candidate Account",
    profileImage: "",
  });

  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // FETCH USER INFORMATION
  useEffect(() => {
    const fetchUserInformation = async () => {
      try {
        setIsLoadingUser(true);

        const response = await axiosInstance.get("/candidate/profile");

        const userData = response.data.user || {};
        const profileData = response.data.profile || {};

        setUser({
          name: userData.name || "",
          email: userData.email || "",
          role: "Job Seeker",
          status: userData.isActive === false ? "Inactive" : "Active",
          location: profileData.location || "Not added yet",
          professionalTitle: profileData.professionalTitle || "Not added yet",
          memberSince: userData.createdAt
            ? new Date(userData.createdAt).toLocaleDateString("en-IN", {
                month: "short",
                year: "numeric",
              })
            : "Candidate Account",
          profileImage: userData.profileImage || "",
        });
      } catch (error) {
        console.error("User Information Error:", error);
        toast.error("Unable to load account information.");
      } finally {
        setIsLoadingUser(false);
      }
    };

    fetchUserInformation();
  }, []);

  // FETCH NOTIFICATION & PRIVACY PREFERENCES
  useEffect(() => {
    const fetchPreferences = async () => {
      try {
        setIsLoadingPreferences(true);

        const response = await axiosInstance.get(
          "/candidate/settings/preferences",
        );

        setNotifications((prev) => ({
          ...prev,
          ...(response.data.notificationPreferences || {}),
        }));

        setPrivacy((prev) => ({
          ...prev,
          ...(response.data.privacySettings || {}),
        }));
      } catch (error) {
        console.error("Fetch Preferences Error:", error);
        toast.error(
          error.response?.data?.message ||
            "Unable to load notification preferences.",
        );
      } finally {
        setIsLoadingPreferences(false);
      }
    };

    fetchPreferences();
  }, []);

  // OTP RESEND COUNTDOWN
  useEffect(() => {
    if (resendCooldown <= 0) return;

    const timer = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // SEND OTP API
  const handleSendOTP = async () => {
    try {
      setIsSending(true);

      const response = await axiosInstance.post("/candidate/settings/send-otp");

      toast.success(response.data.message || "OTP sent successfully.");

      setOtp("");
      setVerificationToken("");
      setStep(2);
      setResendCooldown(60);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to send OTP.");
    } finally {
      setIsSending(false);
    }
  };

  // VERIFY OTP API
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setIsVerifying(true);

      const response = await axiosInstance.post(
        "/candidate/settings/verify-otp",
        { otp },
      );

      if (!response.data.verificationToken) {
        toast.error("Verification token not received.");
        return;
      }

      setVerificationToken(response.data.verificationToken);

      toast.success(response.data.message || "OTP verified successfully.");

      setStep(3);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to verify OTP.");
    } finally {
      setIsVerifying(false);
    }
  };

  // CHANGE PASSWORD API
  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    if (!verificationToken) {
      toast.error("Please verify your OTP again.");
      setStep(1);
      return;
    }

    try {
      setIsUpdating(true);

      const response = await axiosInstance.post(
        "/candidate/settings/change-password",
        {
          newPassword,
          confirmPassword,
          verificationToken,
        },
      );

      toast.success(response.data.message || "Password changed successfully.");

      setVerificationToken("");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");

      setStep(4);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to change password.",
      );
    } finally {
      setIsUpdating(false);
    }
  };

  // UPDATE NOTIFICATION PREFERENCE
  const toggleNotification = async (key) => {
    if (isLoadingPreferences || savingPreference) return;

    const previousValue = notifications[key];
    const updatedValue = !previousValue;

    setNotifications((prev) => ({
      ...prev,
      [key]: updatedValue,
    }));

    setSavingPreference(key);

    try {
      const response = await axiosInstance.patch(
        "/candidate/settings/preferences",
        {
          notificationPreferences: {
            [key]: updatedValue,
          },
        },
      );

      setNotifications((prev) => ({
        ...prev,
        ...response.data.notificationPreferences,
      }));

      toast.success("Notification preference updated.");
    } catch (error) {
      setNotifications((prev) => ({
        ...prev,
        [key]: previousValue,
      }));

      toast.error(
        error.response?.data?.message ||
          "Unable to update notification preference.",
      );
    } finally {
      setSavingPreference("");
    }
  };

  // UPDATE PRIVACY SETTING
  const togglePrivacy = async (key) => {
    if (isLoadingPreferences || savingPreference) return;

    const previousValue = privacy[key];
    const updatedValue = !previousValue;

    setPrivacy((prev) => ({
      ...prev,
      [key]: updatedValue,
    }));

    setSavingPreference(key);

    try {
      const response = await axiosInstance.patch(
        "/candidate/settings/preferences",
        {
          privacySettings: {
            [key]: updatedValue,
          },
        },
      );

      setPrivacy((prev) => ({
        ...prev,
        ...response.data.privacySettings,
      }));

      toast.success("Privacy setting updated.");
    } catch (error) {
      setPrivacy((prev) => ({
        ...prev,
        [key]: previousValue,
      }));

      toast.error(
        error.response?.data?.message || "Unable to update privacy setting.",
      );
    } finally {
      setSavingPreference("");
    }
  };

  // NORMAL LOGOUT API
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);

      const response = await axiosInstance.post("/auth/logout");

      toast.success(response.data.message || "Logout successful.");

      setConfirmation("");

      router.replace("/login");
    } catch (error) {
      console.error("Logout Error:", error);

      toast.error(error.response?.data?.message || "Unable to logout.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  // LOGOUT FROM ALL DEVICES API
  const handleLogoutAllDevices = async () => {
    try {
      setIsLoggingOut(true);

      const response = await axiosInstance.post("/auth/logout", {
        logoutAllDevices: true,
      });

      toast.success(
        response.data.message || "Logged out from all devices successfully.",
      );

      setConfirmation("");

      router.replace("/login");
    } catch (error) {
      console.error("Logout All Devices Error:", error);

      toast.error(
        error.response?.data?.message || "Unable to logout from all devices.",
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  // DELETE CANDIDATE ACCOUNT API
  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) {
      toast.error("Please enter your current password.");
      return;
    }

    try {
      setIsDeletingAccount(true);

      const response = await axiosInstance.delete(
        "/candidate/settings/delete-account",
        {
          data: {
            password: deletePassword,
          },
        },
      );

      toast.success(response.data.message || "Your account has been deleted.");

      setConfirmation("");
      setDeletePassword("");

      router.replace("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to delete your account.",
      );
    } finally {
      setIsDeletingAccount(false);
    }
  };

  const notificationItems = [
    {
      key: "applicationUpdates",
      title: "Application Updates",
      description: "Get notified when your application status changes.",
      icon: BriefcaseBusiness,
    },
    {
      key: "interviewAlerts",
      title: "Interview Notifications",
      description: "Receive reminders about scheduled interviews.",
      icon: CalendarDays,
    },
    {
      key: "jobRecommendations",
      title: "Job Recommendations",
      description: "Receive relevant job opportunities based on your profile.",
      icon: Bell,
    },
    {
      key: "emailNotifications",
      title: "Email Notifications",
      description: "Allow JobNexa to send account-related email updates.",
      icon: Mail,
    },
  ];

  const privacyItems = [
    {
      key: "profileVisibility",
      title: "Profile Visibility",
      description: "Allow recruiters to discover your candidate profile.",
      icon: EyeIcon,
    },
    {
      key: "resumeVisibility",
      title: "Resume Visibility",
      description: "Allow recruiters to view your uploaded resume.",
      icon: FileText,
    },
    {
      key: "recruiterContact",
      title: "Recruiter Contact Permission",
      description: "Allow recruiters to contact you about job opportunities.",
      icon: UserCheck,
    },
  ];

  // CONFIRMATION MODAL CONFIGURATION
  const confirmationConfig = {
    "normal-logout": {
      title: "Logout?",
      message:
        "You will be signed out from this device only. Other devices will remain logged in.",
      confirmText: "Logout",
      loadingText: "Logging out...",
      confirmColor: "orange",
      onConfirm: handleLogout,
    },

    logout: {
      title: "Logout from All Devices?",
      message:
        "You will be signed out from all devices where your account is currently logged in.",
      confirmText: "Logout All",
      loadingText: "Logging out...",
      confirmColor: "red",
      onConfirm: handleLogoutAllDevices,
    },

    delete: {
      title: "Delete Account?",
      message:
        "Your account and associated information will be permanently deleted. This action cannot be undone.",
      confirmText: "Delete Account",
      loadingText: "Deleting Account...",
      confirmColor: "darkRed",
      onConfirm: handleDeleteAccount,
    },
  };

  return (
    <>
      <CandidateHeader userName="Candidate" />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* PAGE HEADING */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-text">Account Settings</h1>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-primary">
              <Settings size={20} />
            </div>
          </div>

          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Settings" },
            ]}
          />

          {/* MAIN LAYOUT */}
          <div className="mt-4 grid grid-cols-1 items-start gap-4 lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[450px_minmax(0,1fr)]">
            {/* LEFT SIDE */}
            <aside className="min-w-0 space-y-4">
              {/* USER INFORMATION */}
              <section className="overflow-hidden rounded-xl border border-border bg-surface">
                <div className="border-b border-border bg-background px-5 py-4">
                  <div className="flex items-center gap-2">
                    <CircleUserRound size={18} className="text-primary" />
                    <h2 className="text-sm font-bold text-text">
                      User Information
                    </h2>
                  </div>

                  <p className="mt-1 text-xs text-text-muted">
                    Your registered account details.
                  </p>
                </div>

                <div className="p-5">
                  <div className="flex flex-col items-center border-b border-border pb-5 text-center">
                    {user.profileImage ? (
                      <Image
                        src={user.profileImage}
                        alt="Profile"
                        width={80}
                        height={80}
                        className="h-20 w-20 rounded-full border-4 border-primary-light object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border-4 border-primary-light bg-primary-light text-primary">
                        <UserRound size={36} />
                      </div>
                    )}

                    <h3 className="mt-3 text-base font-bold text-text">
                      {isLoadingUser
                        ? "Loading..."
                        : user.name || "Name not available"}
                    </h3>

                    <p className="mt-1 text-xs text-text-muted">{user.role}</p>

                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-[10px] font-semibold text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                      {user.status} Account
                    </span>
                  </div>

                  <div className="space-y-4 py-5">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                        <Mail size={16} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-text-muted">
                          Email Address
                        </p>
                        <p className="mt-1 break-all text-xs font-semibold text-text">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                        <BriefcaseBusiness size={16} />
                      </div>

                      <div>
                        <p className="text-[11px] font-medium text-text-muted">
                          Professional Title
                        </p>
                        <p className="mt-1 text-xs font-semibold text-text">
                          {user.professionalTitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                        <MapPin size={16} />
                      </div>

                      <div>
                        <p className="text-[11px] font-medium text-text-muted">
                          Location
                        </p>
                        <p className="mt-1 text-xs font-semibold text-text">
                          {user.location}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                        <CalendarDays size={16} />
                      </div>

                      <div>
                        <p className="text-[11px] font-medium text-text-muted">
                          Account
                        </p>
                        <p className="mt-1 text-xs font-semibold text-text">
                          {user.memberSince}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Link
                    href="/candidate/profile"
                    className="flex w-full items-center justify-center gap-2 rounded-lg border border-primary bg-primary-light px-4 py-3 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                  >
                    <Pencil size={15} />
                    Manage Profile
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </section>

              {/* NORMAL LOGOUT */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
                      <LogOut size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-text">Logout</h3>

                      <p className="mt-1 text-xs text-text-muted">
                        Sign out from this device only.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmation("normal-logout")}
                    disabled={isLoggingOut}
                    className="w-full rounded-lg border border-border px-4 py-2 text-xs font-semibold text-text transition hover:border-primary hover:text-primary disabled:opacity-50 sm:w-auto"
                  >
                    Logout
                  </button>
                </div>
              </section>

              {/* LOGOUT FROM ALL DEVICES */}
              <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                      <LogOut size={19} />
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-text">
                        Logout from All Devices
                      </h3>
                      <p className="mt-1 text-xs text-text-muted">
                        Sign out from all devices where your account is logged
                        in.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmation("logout")}
                    className="w-full rounded-lg border border-border px-4 py-2 text-xs font-semibold text-text transition hover:border-primary hover:text-primary sm:w-auto"
                  >
                    Logout All
                  </button>
                </div>
              </section>

              {/* ACCOUNT MANAGEMENT */}
              <section
                id="account-management"
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <UserRound size={20} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-text">
                      Account Management
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      Manage your JobNexa account.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 p-4">
                  <div className="rounded-lg border border-red-200 bg-red-50/40 p-3">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                        <Trash2 size={17} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-xs font-semibold text-red-700">
                          Delete Account
                        </h3>

                        <p className="mt-1 text-[11px] leading-5 text-text-muted">
                          Permanently delete your account and associated
                          information. This action cannot be undone.
                        </p>

                        <button
                          type="button"
                          onClick={() => setConfirmation("delete")}
                          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-700"
                        >
                          Delete Account
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </aside>

            {/* RIGHT SIDE */}
            <div className="min-w-0 space-y-4">
              {/* PASSWORD & SECURITY */}
              <section
                id="password-security"
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                      <ShieldCheck size={21} />
                    </div>

                    <div>
                      <h2 className="text-sm font-bold text-text">
                        Password & Security
                      </h2>
                      <p className="mt-1 text-xs text-text-muted">
                        Securely manage your account password.
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-[10px] font-semibold text-green-700">
                    <ShieldCheck size={13} />
                    Secure Verification
                  </span>
                </div>

                <div className="p-4 sm:p-6">
                  {/* PROGRESS */}
                  <div className="mb-6 grid grid-cols-3 gap-3">
                    {[
                      { number: 1, label: "Send OTP", icon: Mail },
                      { number: 2, label: "Verify OTP", icon: KeyRound },
                      {
                        number: 3,
                        label: "New Password",
                        icon: LockKeyhole,
                      },
                    ].map((item) => {
                      const Icon = item.icon;

                      return (
                        <div key={item.number}>
                          <div
                            className={`mb-2 h-1.5 rounded-full ${
                              step >= item.number
                                ? "bg-primary"
                                : "bg-background"
                            }`}
                          />

                          <div className="flex items-center gap-1.5 sm:gap-2">
                            <div
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                                step >= item.number
                                  ? "bg-primary-light text-primary"
                                  : "bg-background text-text-muted"
                              }`}
                            >
                              {step > item.number ? (
                                <CheckCircle2 size={15} />
                              ) : (
                                <Icon size={14} />
                              )}
                            </div>

                            <span
                              className={`text-[10px] font-semibold sm:text-xs ${
                                step >= item.number
                                  ? "text-primary"
                                  : "text-text-muted"
                              }`}
                            >
                              {item.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* STEP 1 - SEND OTP */}
                  {step === 1 && (
                    <div className="py-2">
                      <h3 className="text-base font-bold text-text">
                        Verify Your Email Address
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        Verify your identity before changing your password. We
                        will send a 6-digit OTP to your registered email.
                      </p>

                      <div className="mt-5 rounded-xl border border-border bg-background p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                              <Mail size={18} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-[11px] text-text-muted">
                                Registered Email
                              </p>
                              <p className="mt-1 break-all text-xs font-semibold text-text">
                                {isLoadingUser
                                  ? "Loading..."
                                  : user.email || "Email not available"}
                              </p>
                            </div>
                          </div>

                          <span className="rounded-full bg-green-50 px-3 py-1 text-[10px] font-semibold text-green-700">
                            Registered
                          </span>
                        </div>
                      </div>

                      <div className="mt-5 flex justify-end">
                        <button
                          type="button"
                          onClick={handleSendOTP}
                          disabled={isSending}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                          {isSending ? (
                            <>
                              <RefreshCw size={15} className="animate-spin" />
                              Sending OTP...
                            </>
                          ) : (
                            <>
                              Send Verification OTP
                              <ArrowRight size={15} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 2 - VERIFY OTP */}

                  {/* STEP 2 - VERIFY OTP */}
                  {step === 2 && (
                    <div className="py-3">
                      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {/* LEFT SIDE - EMAIL INFORMATION */}
                        <div className="flex flex-col justify-center rounded-xl border border-border bg-background p-5 sm:p-6">
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-light text-primary">
                            <Mail size={23} />
                          </div>

                          <h3 className="mt-5 text-lg font-bold text-text">
                            Verify Your Email
                          </h3>

                          <p className="mt-2 text-xs leading-6 text-text-muted">
                            We&apos;ve sent a 6-digit verification code to your
                            registered email address.
                          </p>

                          <div className="mt-5 flex items-center gap-3 rounded-lg border border-border bg-surface p-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
                              <Mail size={18} />
                            </div>

                            <div className="min-w-0">
                              <p className="text-[10px] font-medium text-text-muted">
                                Registered Email
                              </p>

                              <p className="mt-1 break-all text-sm font-bold text-text">
                                {user.email}
                              </p>
                            </div>
                          </div>

                          <div className="mt-5 flex items-center gap-2 text-xs font-medium text-green-600">
                            <CheckCircle2 size={16} />
                            Verification code sent successfully
                          </div>
                        </div>

                        {/* RIGHT SIDE - OTP INPUT */}
                        <div className="flex flex-col justify-center rounded-xl border border-border bg-background p-5 sm:p-6">
                          <h3 className="text-base font-bold text-text">
                            Enter Verification Code
                          </h3>

                          <p className="mt-2 text-xs leading-5 text-text-muted">
                            Enter the 6-digit OTP received in your email inbox.
                          </p>

                          <div className="mt-6 flex justify-start gap-2 sm:gap-3">
                            {Array.from({ length: 6 }).map((_, index) => (
                              <input
                                key={index}
                                id={`otp-${index}`}
                                type="text"
                                inputMode="numeric"
                                autoComplete={
                                  index === 0 ? "one-time-code" : "off"
                                }
                                maxLength={1}
                                value={otp[index] || ""}
                                onChange={(e) => {
                                  const value = e.target.value.replace(
                                    /\D/g,
                                    "",
                                  );

                                  if (!value) {
                                    const updatedOtp = otp.split("");
                                    updatedOtp[index] = "";
                                    setOtp(updatedOtp.join(""));
                                    return;
                                  }

                                  const updatedOtp = otp
                                    .padEnd(6, " ")
                                    .split("");
                                  updatedOtp[index] = value.slice(-1);
                                  setOtp(updatedOtp.join("").replace(/ /g, ""));

                                  if (index < 5) {
                                    document
                                      .getElementById(`otp-${index + 1}`)
                                      ?.focus();
                                  }
                                }}
                                onKeyDown={(e) => {
                                  if (
                                    e.key === "Backspace" &&
                                    !otp[index] &&
                                    index > 0
                                  ) {
                                    document
                                      .getElementById(`otp-${index - 1}`)
                                      ?.focus();
                                  }

                                  if (e.key === "ArrowLeft" && index > 0) {
                                    document
                                      .getElementById(`otp-${index - 1}`)
                                      ?.focus();
                                  }

                                  if (e.key === "ArrowRight" && index < 5) {
                                    document
                                      .getElementById(`otp-${index + 1}`)
                                      ?.focus();
                                  }
                                }}
                                onPaste={(e) => {
                                  e.preventDefault();

                                  const pastedOtp = e.clipboardData
                                    .getData("text")
                                    .replace(/\D/g, "")
                                    .slice(0, 6);

                                  setOtp(pastedOtp);

                                  const nextIndex = Math.min(
                                    pastedOtp.length,
                                    5,
                                  );
                                  document
                                    .getElementById(`otp-${nextIndex}`)
                                    ?.focus();
                                }}
                                className="h-12 w-10 rounded-lg border border-border bg-surface text-center text-xl font-bold text-text outline-none transition-all focus:border-primary focus:bg-primary-light focus:ring-2 focus:ring-primary/20 sm:h-14 sm:w-12"
                              />
                            ))}
                          </div>

                          <p className="mt-3 text-[11px] text-text-muted">
                            Please enter all 6 digits.
                          </p>

                          <button
                            type="button"
                            onClick={handleVerifyOTP}
                            disabled={otp.length !== 6 || isVerifying}
                            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-xs font-bold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isVerifying ? (
                              <>
                                <RefreshCw size={15} className="animate-spin" />
                                Verifying...
                              </>
                            ) : (
                              <>
                                Verify OTP
                                <ArrowRight size={15} />
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* BOTTOM ACTIONS */}
                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setStep(1);
                            setOtp("");
                          }}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-background"
                        >
                          <ArrowLeft size={15} />
                          Back
                        </button>

                        <button
                          type="button"
                          onClick={handleSendOTP}
                          disabled={isSending || resendCooldown > 0}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition hover:underline disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <RefreshCw
                            size={14}
                            className={isSending ? "animate-spin" : ""}
                          />

                          {isSending
                            ? "Sending..."
                            : resendCooldown > 0
                              ? `Resend in ${resendCooldown}s`
                              : "Resend OTP"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 3 - NEW PASSWORD */}
                  {step === 3 && (
                    <div className="py-2">
                      <h3 className="text-base font-bold text-text">
                        Create New Password
                      </h3>

                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        Choose a strong password to protect your JobNexa
                        account.
                      </p>

                      <div className="mt-5 grid gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-2 block text-xs font-semibold text-text">
                            New Password
                          </label>

                          <div className="relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Enter new password"
                              className="w-full rounded-lg border border-border bg-background px-3 py-3 pr-11 text-sm text-text outline-none transition focus:border-primary"
                            />

                            <button
                              type="button"
                              onClick={() => setShowPassword((prev) => !prev)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
                            >
                              {showPassword ? (
                                <EyeOff size={17} />
                              ) : (
                                <Eye size={17} />
                              )}
                            </button>
                          </div>

                          <p className="mt-2 text-[11px] text-text-muted">
                            Minimum 8 characters.
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-semibold text-text">
                            Confirm New Password
                          </label>

                          <div className="relative">
                            <input
                              type={showConfirmPassword ? "text" : "password"}
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Confirm new password"
                              className="w-full rounded-lg border border-border bg-background px-3 py-3 pr-11 text-sm text-text outline-none transition focus:border-primary"
                            />

                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
                            >
                              {showConfirmPassword ? (
                                <EyeOff size={17} />
                              ) : (
                                <Eye size={17} />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {confirmPassword && newPassword !== confirmPassword && (
                        <p className="mt-3 text-xs font-medium text-red-600">
                          Passwords do not match.
                        </p>
                      )}

                      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-xs font-semibold text-text transition hover:bg-background"
                        >
                          <ArrowLeft size={15} />
                          Back
                        </button>

                        <button
                          type="button"
                          onClick={handleChangePassword}
                          disabled={
                            newPassword.length < 8 ||
                            newPassword !== confirmPassword ||
                            isUpdating
                          }
                          className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {isUpdating ? (
                            <>
                              <RefreshCw size={14} className="animate-spin" />
                              Updating...
                            </>
                          ) : (
                            <>
                              Update Password
                              <ArrowRight size={15} />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* STEP 4 - SUCCESS */}
                  {step === 4 && (
                    <div className="py-8 text-center">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-600">
                        <CheckCircle2 size={36} />
                      </div>

                      <h3 className="mt-4 text-lg font-bold text-text">
                        Password Updated Successfully!
                      </h3>

                      <p className="mx-auto mt-2 max-w-md text-xs text-text-muted">
                        Your account password has been updated successfully.
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          setStep(1);
                          setOtp("");
                          setVerificationToken("");
                          setNewPassword("");
                          setConfirmPassword("");
                          setResendCooldown(0);
                        }}
                        className="mt-5 inline-flex items-center gap-2 rounded-lg border border-primary bg-primary-light px-5 py-2.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                      >
                        <RefreshCw size={14} />
                        Back to Security Settings
                      </button>
                    </div>
                  )}

                  {/* SECURITY MESSAGE */}
                  <div className="mt-5 flex items-start gap-3 rounded-lg border border-border bg-background p-3">
                    <ShieldCheck
                      size={17}
                      className="mt-0.5 shrink-0 text-primary"
                    />

                    <p className="text-[11px] leading-5 text-text-muted">
                      Never share your OTP or password with anyone. JobNexa will
                      never ask you to disclose your password through email.
                    </p>
                  </div>
                </div>
              </section>

              {/* NOTIFICATION PREFERENCES */}
              <section
                id="notification-preferences"
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <Bell size={20} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-text">
                      Notification Preferences
                    </h2>

                    <p className="mt-1 text-xs text-text-muted">
                      Choose which updates you want to receive.
                    </p>

                    {isLoadingPreferences && (
                      <p className="px-4 py-2 text-xs text-primary sm:px-6">
                        Loading preferences...
                      </p>
                    )}
                  </div>
                </div>

                <div className="divide-y divide-border px-4 sm:px-6">
                  {notificationItems.map((item) => {
                    const Icon = item.icon;
                    const enabled = notifications[item.key];

                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
                            <Icon size={17} />
                          </div>

                          <div>
                            <h3 className="text-xs font-semibold text-text">
                              {item.title}
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-text-muted">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          onClick={() => toggleNotification(item.key)}
                          disabled={
                            isLoadingPreferences || savingPreference !== ""
                          }
                          className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
                            enabled ? "bg-primary" : "bg-border"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                              enabled ? "left-6" : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* PRIVACY SETTINGS */}
              <section
                id="privacy-settings"
                className="overflow-hidden rounded-xl border border-border bg-surface"
              >
                <div className="flex items-center gap-3 border-b border-border px-4 py-4 sm:px-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light text-primary">
                    <EyeIcon size={20} />
                  </div>

                  <div>
                    <h2 className="text-sm font-bold text-text">
                      Privacy Settings
                    </h2>
                    <p className="mt-1 text-xs text-text-muted">
                      Control how recruiters can view and contact you.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-border px-4 sm:px-6">
                  {privacyItems.map((item) => {
                    const Icon = item.icon;
                    const enabled = privacy[item.key];

                    return (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-3 py-4"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary">
                            <Icon size={17} />
                          </div>

                          <div>
                            <h3 className="text-xs font-semibold text-text">
                              {item.title}
                            </h3>

                            <p className="mt-1 text-[11px] leading-5 text-text-muted">
                              {item.description}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          onClick={() => togglePrivacy(item.key)}
                          disabled={
                            isLoadingPreferences || savingPreference !== ""
                          }
                          className={`relative h-6 w-11 shrink-0 rounded-full transition disabled:opacity-50 ${
                            enabled ? "bg-primary" : "bg-border"
                          }`}
                        >
                          <span
                            className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
                              enabled ? "left-6" : "left-1"
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>

              {/* SECURITY FOOTER */}
              <div className="flex items-start gap-3 rounded-xl border border-border bg-surface p-4">
                <ShieldCheck
                  size={19}
                  className="mt-0.5 shrink-0 text-primary"
                />

                <div>
                  <h3 className="text-xs font-bold text-text">
                    Your Account, Your Control
                  </h3>

                  <p className="mt-1 text-xs leading-5 text-text-muted">
                    Keep your account information secure. Review your privacy
                    and notification preferences regularly.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* COMMON CONFIRMATION MODAL */}
      <DeleteConfirmModal
        isOpen={Boolean(confirmation)}
        onClose={() => {
          setConfirmation("");
          setDeletePassword("");
        }}
        onConfirm={confirmationConfig[confirmation]?.onConfirm}
        loading={confirmation === "delete" ? isDeletingAccount : isLoggingOut}
        title={confirmationConfig[confirmation]?.title}
        message={confirmationConfig[confirmation]?.message}
        confirmText={confirmationConfig[confirmation]?.confirmText}
        loadingText={confirmationConfig[confirmation]?.loadingText}
        confirmColor={confirmationConfig[confirmation]?.confirmColor}
        confirmDisabled={confirmation === "delete" && !deletePassword.trim()}
      >
        {confirmation === "delete" && (
          <div>
            <label
              htmlFor="delete-account-password"
              className="mb-2 block text-xs font-semibold text-text"
            >
              Current Password
            </label>

            <input
              id="delete-account-password"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter your current password"
              autoComplete="current-password"
              disabled={isDeletingAccount}
              className="w-full rounded-lg border border-border bg-background px-3 py-3 text-sm text-text outline-none focus:border-primary disabled:opacity-50"
            />
          </div>
        )}
      </DeleteConfirmModal>
    </>
  );
}
