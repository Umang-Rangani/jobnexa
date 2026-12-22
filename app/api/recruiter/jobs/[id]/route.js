import mongoose from "mongoose";
import connectDB from "@/lib/db";
import Job from "@/models/Job";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Single Job
export async function GET(request, { params }) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid Job ID." }, { status: 400 });
    }

    await connectDB();

    const job = await Job.findOne({
      _id: id,
      recruiter: user.id,
    }).populate("company", "companyName logo");

    if (!job) {
      return Response.json({ message: "Job not found." }, { status: 404 });
    }

    return Response.json(
      {
        success: true,
        job,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Get Single Recruiter Job Error:", error);

    return Response.json(
      { message: "Failed to fetch job details." },
      { status: 500 },
    );
  }
}

// PUT - Update Job
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid Job ID." }, { status: 400 });
    }

    const body = await request.json();

    const {
      title,
      description,
      responsibilities,
      requirements,
      skills,
      category,
      employmentType,
      workMode,
      experience,
      salaryMin,
      salaryMax,
      location,
      vacancies,
      applicationDeadline,
    } = body;

    // Required field validation
    if (
      !title?.trim() ||
      !description?.trim() ||
      !category?.trim() ||
      !employmentType ||
      !workMode ||
      !experience ||
      !location?.trim() ||
      !applicationDeadline
    ) {
      return Response.json(
        { message: "Please fill all required fields." },
        { status: 400 },
      );
    }

    // Salary validation
    const minSalary =
      salaryMin === "" || salaryMin == null ? null : Number(salaryMin);

    const maxSalary =
      salaryMax === "" || salaryMax == null ? null : Number(salaryMax);

    if (
      (minSalary !== null && (!Number.isFinite(minSalary) || minSalary < 0)) ||
      (maxSalary !== null && (!Number.isFinite(maxSalary) || maxSalary < 0))
    ) {
      return Response.json(
        { message: "Please enter a valid salary." },
        { status: 400 },
      );
    }

    if (minSalary !== null && maxSalary !== null && minSalary > maxSalary) {
      return Response.json(
        { message: "Minimum salary cannot exceed maximum salary." },
        { status: 400 },
      );
    }

    const vacancyCount = Number(vacancies);

    if (!Number.isInteger(vacancyCount) || vacancyCount < 1) {
      return Response.json(
        { message: "Vacancies must be at least 1." },
        { status: 400 },
      );
    }

    const deadline = new Date(applicationDeadline);

    if (Number.isNaN(deadline.getTime())) {
      return Response.json(
        { message: "Invalid application deadline." },
        { status: 400 },
      );
    }

    const validEmploymentTypes = [
      "Full Time",
      "Part Time",
      "Internship",
      "Contract",
    ];

    const validWorkModes = ["On-site", "Remote", "Hybrid"];

    if (!validEmploymentTypes.includes(employmentType)) {
      return Response.json(
        { message: "Invalid employment type." },
        { status: 400 },
      );
    }

    if (!validWorkModes.includes(workMode)) {
      return Response.json({ message: "Invalid work mode." }, { status: 400 });
    }

    const validArray = (value) =>
      Array.isArray(value)
        ? value.map((item) => String(item).trim()).filter(Boolean)
        : [];

    await connectDB();

    const updatedJob = await Job.findOneAndUpdate(
      {
        _id: id,
        recruiter: user.id,
      },
      {
        $set: {
          title: title.trim(),
          description: description.trim(),
          responsibilities: validArray(responsibilities),
          requirements: validArray(requirements),
          skills: validArray(skills),
          category: category.trim(),
          employmentType,
          workMode,
          experience,
          salaryMin: minSalary,
          salaryMax: maxSalary,
          location: location.trim(),
          vacancies: vacancyCount,
          applicationDeadline: deadline,
        },
      },
      {
        new: true,
        runValidators: true,
      },
    ).populate("company", "companyName logo");

    if (!updatedJob) {
      return Response.json(
        { message: "Job not found or you are not authorized to update it." },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Job updated successfully!",
        job: updatedJob,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update Recruiter Job Error:", error);

    return Response.json({ message: "Failed to update job." }, { status: 500 });
  }
}

// DELETE - Delete Job
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    if (user.role !== "recruiter") {
      return Response.json(
        { message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ message: "Invalid Job ID." }, { status: 400 });
    }

    await connectDB();

    // Delete only the recruiter's own job
    const deletedJob = await Job.findOneAndDelete({
      _id: id,
      recruiter: user.id,
    });

    if (!deletedJob) {
      return Response.json(
        { message: "Job not found or you are not authorized to delete it." },
        { status: 404 },
      );
    }

    return Response.json(
      {
        success: true,
        message: "Job deleted successfully!",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Delete Recruiter Job Error:", error);

    return Response.json({ message: "Failed to delete job." }, { status: 500 });
  }
}
