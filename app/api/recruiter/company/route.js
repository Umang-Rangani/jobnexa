import { NextResponse } from "next/server";

import connectDB from "@/lib/db";
import { getAuthUser } from "@/lib/auth";
import Company from "@/models/Company";

// GET - Fetch Recruiter's Company Profile
export async function GET() {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    await connectDB();

    const company = await Company.findOne({
      recruiter: user.id,
    });

    return NextResponse.json({
      success: true,
      company,
    });
  } catch (error) {
    console.error("Get Company Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch company profile." },
      { status: 500 },
    );
  }
}

// POST - Create or Update Company Profile
export async function POST(request) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Please login first." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return NextResponse.json(
        { success: false, message: "Access denied." },
        { status: 403 },
      );
    }

    const body = await request.json();

    const {
      companyName,
      industry,
      website,
      companySize,
      location,
      foundedYear,
      email,
      phone,
      description,
      logo,
    } = body;

    if (
      !companyName?.trim() ||
      !industry?.trim() ||
      !companySize ||
      !location?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !description?.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields." },
        { status: 400 },
      );
    }

    await connectDB();

    const companyData = {
      companyName,
      industry,
      website,
      companySize,
      location,
      foundedYear: foundedYear ? Number(foundedYear) : null,
      email,
      phone,
      description,
    };

    if (logo !== undefined) {
      companyData.logo = logo;
    }

    const company = await Company.findOneAndUpdate(
      { recruiter: user.id },
      {
        $set: companyData,
        $setOnInsert: { recruiter: user.id },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return NextResponse.json({
      success: true,
      message: "Company profile saved successfully.",
      company,
    });
  } catch (error) {
    console.error("Save Company Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to save company profile." },
      { status: 500 },
    );
  }
}
