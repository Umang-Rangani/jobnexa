import { cookies } from "next/headers";
import jwt from "jsonwebtoken";

import connectDB from "@/lib/db";
import User from "@/models/User";

// Get Authenticated User
export async function getAuthUser() {
  try {
    // 1. Get Cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return null;
    }

    // 2. Check JWT Secret
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined");
    }

    

    // 3. Verify Token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Connect Database
    await connectDB();

    // 5. Find User
    const user = await User.findById(decoded.userId);

    if (!user || !user.isActive) {
      return null;
    }

    // Check Token Version
    // if (
    //   decoded.tokenVersion === undefined ||
    //   decoded.tokenVersion !== user.tokenVersion
    // ) {
    //   return null;
    // }

    // if (!user || !user.isActive) {
    //   return null;
    // }

    if (Number(decoded.tokenVersion ?? 0) !== Number(user.tokenVersion ?? 0)) {
      return null;
    }

    // 6. Return User
    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    };
  } catch (error) {
    console.error("Auth Error:", error);
    return null;
  }
}

// Check User Role
export async function requireRole(allowedRoles = []) {
  const user = await getAuthUser();

  if (!user) {
    return {
      authorized: false,
      status: 401,
      message: "Unauthorized. Please login first.",
      user: null,
    };
  }

  if (!allowedRoles.includes(user.role)) {
    return {
      authorized: false,
      status: 403,
      message: "Access denied. You do not have permission.",
      user: null,
    };
  }

  return {
    authorized: true,
    status: 200,
    message: "Access granted.",
    user,
  };
}
