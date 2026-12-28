import connectDB from "@/lib/db";
import User from "@/models/User";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Notification & Privacy Preferences
export async function GET() {
  try {
    await connectDB();

    const authUser = await getAuthUser();

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (authUser.role !== "candidate") {
      return Response.json(
        { message: "Access denied. Candidate account required." },
        { status: 403 },
      );
    }

    const user = await User.findById(authUser.id).select(
      "notificationPreferences privacySettings",
    );

    if (!user) {
      return Response.json({ message: "User not found." }, { status: 404 });
    }

    return Response.json({
      success: true,
      notificationPreferences: user.notificationPreferences,
      privacySettings: user.privacySettings,
    });
  } catch (error) {
    console.error("Get Preferences Error:", error);

    return Response.json(
      { message: "Unable to fetch preferences." },
      { status: 500 },
    );
  }
}

// PATCH - Update Notification & Privacy Preferences
export async function PATCH(request) {
  try {
    await connectDB();

    const authUser = await getAuthUser();

    if (!authUser) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (authUser.role !== "candidate") {
      return Response.json(
        { message: "Access denied. Candidate account required." },
        { status: 403 },
      );
    }

    const body = await request.json();

    const notificationFields = [
      "applicationUpdates",
      "interviewAlerts",
      "jobRecommendations",
      "emailNotifications",
    ];

    const privacyFields = [
      "profileVisibility",
      "resumeVisibility",
      "recruiterContact",
    ];

    const updateData = {};

    if (body.notificationPreferences !== undefined) {
      if (
        !body.notificationPreferences ||
        typeof body.notificationPreferences !== "object" ||
        Array.isArray(body.notificationPreferences)
      ) {
        return Response.json(
          { message: "Invalid notification preferences." },
          { status: 400 },
        );
      }

      for (const field of Object.keys(body.notificationPreferences)) {
        if (
          !notificationFields.includes(field) ||
          typeof body.notificationPreferences[field] !== "boolean"
        ) {
          return Response.json(
            { message: `Invalid notification setting: ${field}` },
            { status: 400 },
          );
        }

        updateData[`notificationPreferences.${field}`] =
          body.notificationPreferences[field];
      }
    }

    if (body.privacySettings !== undefined) {
      if (
        !body.privacySettings ||
        typeof body.privacySettings !== "object" ||
        Array.isArray(body.privacySettings)
      ) {
        return Response.json(
          { message: "Invalid privacy settings." },
          { status: 400 },
        );
      }

      for (const field of Object.keys(body.privacySettings)) {
        if (
          !privacyFields.includes(field) ||
          typeof body.privacySettings[field] !== "boolean"
        ) {
          return Response.json(
            { message: `Invalid privacy setting: ${field}` },
            { status: 400 },
          );
        }

        updateData[`privacySettings.${field}`] = body.privacySettings[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return Response.json(
        { message: "No valid settings provided." },
        { status: 400 },
      );
    }

    const user = await User.findByIdAndUpdate(
      authUser.id,
      { $set: updateData },
      { new: true, runValidators: true },
    ).select("notificationPreferences privacySettings");

    if (!user) {
      return Response.json({ message: "User not found." }, { status: 404 });
    }

    return Response.json({
      success: true,
      message: "Settings updated successfully.",
      notificationPreferences: user.notificationPreferences,
      privacySettings: user.privacySettings,
    });
  } catch (error) {
    console.error("Update Preferences Error:", error);

    return Response.json(
      { message: "Unable to update settings." },
      { status: 500 },
    );
  }
}
