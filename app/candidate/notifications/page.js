"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  BriefcaseBusiness,
  CalendarDays,
  Info,
  Settings,
  RefreshCw,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { toast } from "sonner";

import Breadcrumb from "@/components/common/Breadcrumb";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import CandidateHeader from "@/components/layout/CandidateHeader";
import { useSocket } from "@/components/providers/SocketProvider";

export default function CandidateNotificationsPage() {
  const socket = useSocket();

  const [notifications, setNotifications] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [markingAll, setMarkingAll] = useState(false);

  const [refreshing, setRefreshing] = useState(false);

  // Fetch Notifications
  const fetchNotifications = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/notifications", {
        params: { page: 1, limit: 50 },
      });

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
      setUser(response.data.user || null);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to load notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const handleRefresh = async () => {
    try {
      setRefreshing(true);
      await fetchNotifications();
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-Time Notifications
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = () => {
      fetchNotifications();
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket, fetchNotifications]);

  // Format Date
  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  // Format Time
  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  // Notification Icon
  const getNotificationIcon = (type) => {
    switch (type) {
      case "interview_scheduled":
      case "interview_rescheduled":
      case "interview_cancelled":
      case "interview_reminder":
        return <CalendarDays size={18} />;

      case "application_update":
        return <BriefcaseBusiness size={18} />;

      case "system":
        return <Settings size={18} />;

      default:
        return <Info size={18} />;
    }
  };

  // Filter Notifications
  const filteredNotifications =
    selectedFilter === "unread"
      ? notifications.filter((item) => !item.isRead)
      : notifications;

  // Mark Single Notification as Read
  const handleMarkAsRead = async (id) => {
    const notification = notifications.find((item) => item._id === id);

    if (!notification || notification.isRead) return;
    try {
      await axiosInstance.patch(`/notifications/${id}`);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? { ...item, isRead: true, readAt: new Date() }
            : item,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to mark notification as read.",
      );
    }
  };

  // Mark All Notifications as Read
  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0) return;

    try {
      setMarkingAll(true);

      await axiosInstance.patch("/notifications/read-all");

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
          readAt: new Date(),
        })),
      );

      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to mark all as read.",
      );
    } finally {
      setMarkingAll(false);
    }
  };

  // Open Notification
  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await handleMarkAsRead(item._id);
    }
  };

  if (loading) {
    return (
      <>
        <CandidateHeader userName={user?.name || "Candidate"} />
        <LoadingSpinner message="Loading notifications..." />
      </>
    );
  }

  return (
    <>
      <CandidateHeader userName={user?.name || "Candidate"} />

      <main className="min-h-screen bg-background">
        <section className="w-full px-3 py-5 sm:px-6 lg:px-8">
          {/* Heading & Statistics */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-bold text-text">My Notifications</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Total</p>
                <p className="text-lg font-bold text-text">
                  {notifications.length}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2">
                <p className="text-[11px] text-text-muted">Unread</p>
                <p className="text-lg font-bold text-primary">{unreadCount}</p>
              </div>

              <button
                type="button"
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-1.5 rounded-lg border border-primary bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={refreshing ? "animate-spin" : ""}
                />
                {refreshing ? "Refres.." : "Refresh"}
              </button>
            </div>
          </div>

          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Candidate", href: "/candidate/dashboard" },
              { label: "Notifications" },
            ]}
          />

          {/* Filters & Actions */}
          <div className="my-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {[
                { label: "All", value: "all" },
                { label: "Unread", value: "unread" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setSelectedFilter(option.value)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedFilter === option.value
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-surface text-text hover:border-primary hover:text-primary"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || markingAll}
              className="flex items-center gap-1.5 rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <CheckCheck size={14} />
              {markingAll ? "Processing..." : "Mark All as Read"}
            </button>
          </div>

          {/* Empty State */}
          {filteredNotifications.length === 0 ? (
            <div className="rounded-xl border border-border bg-surface px-5 py-12 text-center">
              <Bell size={38} className="mx-auto text-text-muted" />

              <h2 className="mt-3 text-sm font-bold text-text">
                {selectedFilter === "unread"
                  ? "No Unread Notifications"
                  : "No Notifications Yet"}
              </h2>

              <p className="mt-2 text-xs text-text-muted">
                {selectedFilter === "unread"
                  ? "You're all caught up. There are no unread notifications."
                  : "You will see your application and interview updates here."}
              </p>

              <Link
                href="/candidate/dashboard"
                className="mt-4 inline-flex rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:bg-primary-hover"
              >
                Go to Dashboard
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {filteredNotifications.map((item) => (
                <div
                  key={item._id}
                  className={`flex items-start gap-3 rounded-lg border p-3 transition ${
                    item.isRead
                      ? "border-border bg-surface"
                      : "border-primary/30 bg-primary-light/40"
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      item.isRead
                        ? "bg-background text-text-muted"
                        : "bg-primary-light text-primary"
                    }`}
                  >
                    {getNotificationIcon(item.type)}
                  </div>

                  {/* Notification Content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-text">
                        {item.title}
                      </h2>

                      {!item.isRead && (
                        <span className="h-2 w-2 shrink-0 rounded-full bg-primary" />
                      )}
                    </div>

                    <p className="mt-1 text-xs leading-5 text-text-muted">
                      {item.message}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-[11px] text-text-muted">
                        {formatDate(item.createdAt)} ·{" "}
                        {formatTime(item.createdAt)}
                      </p>

                      <div className="flex flex-wrap items-center gap-3">
                        {!item.isRead && (
                          <button
                            type="button"
                            onClick={() => handleMarkAsRead(item._id)}
                            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                          >
                            <Check size={13} />
                            Mark as Read
                          </button>
                        )}

                        {(item.link || item.relatedId) && (
                          <Link
                            href={
                              item.relatedModel === "InterviewJobnexa" &&
                              item.relatedId
                                ? `/candidate/interviews/${item.relatedId}`
                                : item.link
                            }
                            onClick={() => handleNotificationClick(item)}
                            className="flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                          >
                            View Details
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </>
  );
}
