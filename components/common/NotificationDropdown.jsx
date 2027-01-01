"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  Check,
  CheckCheck,
  RefreshCw,
  ArrowRight,
  X,
} from "lucide-react";

import axiosInstance from "@/lib/axios";
import { useSocket } from "@/components/providers/SocketProvider";

export default function NotificationDropdown() {
  const socket = useSocket();
  const dropdownRef = useRef(null);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const [userRole, setUserRole] = useState(null);

  // Fetch Latest Notifications
  const fetchNotifications = async () => {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/notifications", {
        params: {
          page: 1,
          limit: 5,
        },
      });

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);

      setUserRole(response.data.role || null);
    } catch (error) {
      console.error(
        "Fetch Notifications Error:",
        error.response?.data?.message || error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  const notificationPageLink = {
    candidate: "/candidate/notifications",
    recruiter: "/recruiter/notifications",
    admin: "/admin/notifications",
    superadmin: "/superadmin/notifications",
  };

  const viewAllLink = notificationPageLink[userRole] || "/";

  // Mark Notification As Read
  const handleMarkAsRead = async (notificationId) => {
    const selectedNotification = notifications.find(
      (item) => item._id === notificationId,
    );

    if (!selectedNotification || selectedNotification.isRead) return;

    try {
      await axiosInstance.patch(`/notifications/${notificationId}`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === notificationId
            ? { ...notification, isRead: true }
            : notification,
        ),
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error(
        "Mark Notification Read Error:",
        error.response?.data?.message || error.message,
      );
    }
  };

  // Outside Click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  // Real-Time Notification Listener
  useEffect(() => {
    if (!socket) return;

    const handleNewNotification = () => {
      fetchNotifications();
    };

    socket.on("notification:new", handleNewNotification);

    return () => {
      socket.off("notification:new", handleNewNotification);
    };
  }, [socket]);

  // Initial Fetch
  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div ref={dropdownRef} className="relative shrink-0">
      {/* Notification Button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label="Notifications"
        aria-expanded={isOpen}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text transition hover:border-primary/40 hover:bg-primary-light hover:text-primary"
      >
        <Bell size={17} strokeWidth={2} />

        {unreadCount > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white ring-2 ring-surface">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-11 z-1400 w-[290px] overflow-hidden rounded-xl border border-border bg-surface shadow-xl sm:w-[320px]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary-light text-primary">
                <Bell size={14} />
              </div>

              <div>
                <h3 className="text-xs font-bold text-text">Notifications</h3>

                <p className="text-[10px] text-text-muted">
                  {unreadCount} unread
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={fetchNotifications}
                disabled={loading}
                title="Refresh notifications"
                className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition hover:bg-primary-light hover:text-primary disabled:opacity-50"
              >
                <RefreshCw
                  size={13}
                  className={loading ? "animate-spin" : ""}
                />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                title="Close"
                className="flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition hover:bg-background hover:text-text"
              >
                <X size={15} />
              </button>
            </div>
          </div>

          {/* Notification List */}
          <div className="themed-scrollbar max-h-[280px] overflow-y-auto">
            {loading && notifications.length === 0 ? (
              <div className="py-8 text-center text-xs text-text-muted">
                <RefreshCw
                  size={18}
                  className="mx-auto mb-2 animate-spin text-primary"
                />
                Loading notifications...
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-background text-text-muted">
                  <Bell size={17} />
                </div>

                <p className="text-xs font-semibold text-text">
                  No notifications yet
                </p>

                <p className="mt-1 text-[10px] text-text-muted">
                  You are all caught up!
                </p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`border-b border-border px-3 py-2.5 transition hover:bg-background ${
                    notification.isRead ? "bg-surface" : "bg-primary-light/40"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                        notification.isRead
                          ? "bg-background text-text-muted"
                          : "bg-primary-light text-primary"
                      }`}
                    >
                      <Bell size={13} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[11px] font-bold leading-4 text-text">
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        )}
                      </div>

                      <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-text-muted">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[9px] text-text-muted">
                          {new Date(notification.createdAt).toLocaleString()}
                        </span>

                        <div className="flex shrink-0 items-center gap-2">
                          {!notification.isRead && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsRead(notification._id)}
                              title="Mark as read"
                              className="text-primary transition hover:text-primary-hover"
                            >
                              <CheckCheck size={13} />
                            </button>
                          )}

                          
                          {(notification.link || notification.relatedId) && (
                            <Link
                              href={
                                notification.relatedModel ===
                                  "InterviewJobnexa" && notification.relatedId
                                  ? `/candidate/interviews/${notification.relatedId}`
                                  : notification.link
                              }
                              onClick={() => {
                                setIsOpen(false);

                                if (!notification.isRead) {
                                  handleMarkAsRead(notification._id);
                                }
                              }}
                              className="text-[10px] font-bold text-primary hover:underline"
                            >
                              View <ArrowRight size={10} className="inline" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-border bg-background px-3 py-2 text-center">
            <Link
              href={viewAllLink}
              onClick={() => setIsOpen(false)}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-primary transition hover:text-primary-hover"
            >
              View All Notifications
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
