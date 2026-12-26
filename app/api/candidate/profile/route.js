import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import { getAuthUser } from "@/lib/auth";

// GET - Candidate Profile Data
export async function GET() {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Candidate Role Check
    if (user.role !== "candidate") {
      return NextResponse.json(
        { success: false, message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    await connectDB();

    // 3. Get Basic User Information
    const userData = await User.findById(user.id)
      .select("name email profileImage createdAt isEmailVerified")
      .lean();

    if (!userData) {
      return NextResponse.json(
        { success: false, message: "Candidate account not found." },
        { status: 404 },
      );
    }

    // 4. Get Professional Profile
    const profile = await CandidateProfile.findOne({
      user: user.id,
    }).lean();

    return NextResponse.json(
      {
        success: true,
        user: userData,
        profile: profile || null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Profile Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load candidate profile.",
      },
      { status: 500 },
    );
  }
}

// POST - Create / Update Candidate Profile
export async function POST(request) {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    // 2. Candidate Role Check
    if (user.role !== "candidate") {
      return NextResponse.json(
        { success: false, message: "Access denied. Candidate only." },
        { status: 403 },
      );
    }

    // 3. Request Body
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

    // 4. Phone Validation
    const cleanPhone = String(phone || "").trim();

    if (cleanPhone && !/^[0-9+\-\s()]{7,20}$/.test(cleanPhone)) {
      return NextResponse.json(
        {
          success: false,
          message: "Please enter a valid phone number.",
        },
        { status: 400 },
      );
    }

    // 5. Gender Validation
    const allowedGenders = ["male", "female", "other", ""];

    if (gender && !allowedGenders.includes(gender)) {
      return NextResponse.json(
        { success: false, message: "Invalid gender value." },
        { status: 400 },
      );
    }

    // 6. Date of Birth Validation
    let validDateOfBirth = null;

    if (dateOfBirth) {
      const parsedDate = new Date(dateOfBirth);

      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          {
            success: false,
            message: "Please enter a valid date of birth.",
          },
          { status: 400 },
        );
      }

      if (parsedDate > new Date()) {
        return NextResponse.json(
          {
            success: false,
            message: "Date of birth cannot be in the future.",
          },
          { status: 400 },
        );
      }

      validDateOfBirth = parsedDate;
    }

    // 7. Skills Cleaning
    let cleanSkills = [];

    if (Array.isArray(skills)) {
      cleanSkills = skills;
    } else if (typeof skills === "string") {
      cleanSkills = skills.split(",");
    }

    cleanSkills = [
      ...new Set(
        cleanSkills
          .filter((skill) => typeof skill === "string")
          .map((skill) => skill.trim())
          .filter(Boolean),
      ),
    ];

    // 8. Resume URL Validation
    const cleanResume = String(resume || "").trim();

    if (cleanResume) {
      try {
        const resumeUrl = new URL(cleanResume);

        if (
          resumeUrl.protocol !== "https:" ||
          !resumeUrl.hostname.endsWith("cloudinary.com")
        ) {
          throw new Error("Invalid resume URL");
        }
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "Please upload a valid resume PDF.",
          },
          { status: 400 },
        );
      }
    }

    // 9. Database Connection
    await connectDB();

    // 10. Save / Update Candidate Profile
    const profile = await CandidateProfile.findOneAndUpdate(
      { user: user.id },
      {
        $set: {
          phone: cleanPhone,
          location: typeof location === "string" ? location.trim() : "",
          dateOfBirth: validDateOfBirth,
          gender: gender || "",
          professionalTitle:
            typeof professionalTitle === "string"
              ? professionalTitle.trim()
              : "",
          experience: typeof experience === "string" ? experience.trim() : "",
          skills: cleanSkills,
          resume: cleanResume,
          summary: typeof summary === "string" ? summary.trim() : "",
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

    return NextResponse.json(
      {
        success: true,
        message: "Candidate profile saved successfully.",
        profile,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Candidate Profile Save Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to save candidate profile.",
      },
      { status: 500 },
    );
  }
}
