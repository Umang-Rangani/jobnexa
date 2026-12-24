import connectDB from "@/lib/db";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import { getAuthUser } from "@/lib/auth";

// GET - Candidate Profile Data
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "candidate") {
      return Response.json(
        { message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    await connectDB();

    // Get Candidate Basic Information
    const userData = await User.findById(user.id)
      .select("name email profileImage createdAt isEmailVerified")
      .lean();

    if (!userData) {
      return Response.json(
        { message: "Candidate account not found." },
        { status: 404 },
      );
    }

    // Get Candidate Professional Information
    const profile = await CandidateProfile.findOne({
      user: user.id,
    }).lean();

    return Response.json(
      {
        success: true,
        user: userData,
        profile: profile || null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Profile Error:", error);

    return Response.json(
      { message: "Failed to load candidate profile." },
      { status: 500 },
    );
  }
}

export async function POST(request) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    // 2. Candidate role check
    if (user.role !== "candidate") {
      return Response.json(
        { success: false, message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    // 3. Request body
    const body = await request.json();

    const {
      phone,
      location,
      dateOfBirth,
      gender,
      professionalTitle,
      experience,
      skills,
      resume,
      summary,
    } = body;

    // 4. Gender validation
    const allowedGenders = ["male", "female", "other", ""];

    if (gender && !allowedGenders.includes(gender)) {
      return Response.json(
        { success: false, message: "Invalid gender value." },
        { status: 400 },
      );
    }

    // 5. Database connection
    await connectDB();

    // 6. Save or update candidate profile
    const profile = await CandidateProfile.findOneAndUpdate(
      { user: user.id },
      {
        $set: {
          phone: phone?.trim() || "",
          location: location?.trim() || "",
          dateOfBirth: dateOfBirth || null,
          gender: gender || "",
          professionalTitle: professionalTitle?.trim() || "",
          experience: experience?.trim() || "",
          skills: Array.isArray(skills)
            ? skills
            : typeof skills === "string"
              ? skills
                  .split(",")
                  .map((skill) => skill.trim())
                  .filter(Boolean)
              : [],
          resume: resume || "",
          summary: summary?.trim() || "",
        },
        $setOnInsert: {
          user: user.id,
        },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return Response.json(
      {
        success: true,
        message: "Candidate profile saved successfully.",
        profile,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Profile Save Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to save candidate profile.",
      },
      { status: 500 },
    );
  }
}
