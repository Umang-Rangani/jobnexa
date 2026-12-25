import connectDB from "@/lib/db";
import Job from "@/models/Job";
import Company from "@/models/Company";

// GET - Fetch Jobs with Filters, Search, Sorting and Pagination
export async function GET(request) {
  try {
    await connectDB();

    // 1. Read Query Parameters
    const { searchParams } = new URL(request.url);

    const category = searchParams.get("category")?.trim() || "";
    const type = searchParams.get("type")?.trim() || "";
    const experience = searchParams.get("experience")?.trim() || "";
    const workMode = searchParams.get("workMode")?.trim() || "";
    const keyword = searchParams.get("keyword")?.trim() || "";
    const location = searchParams.get("location")?.trim() || "";
    const sort = searchParams.get("sort") || "latest";

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit")) || 4),
    );

    // 2. Base Filter
    const filter = {
      status: "approved",
      isActive: true,
    };

    // 3. Category Filter
    if (category) {
      filter.category = {
        $regex: `^${category.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      };
    }

    // 4. Job Type Filter
    if (type) {
      const types = type
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      filter.employmentType = { $in: types };
    }

    // 5. Experience Filter
    if (experience) {
      const experiences = experience
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      filter.experience = { $in: experiences };
    }

    // 6. Work Mode Filter
    if (workMode) {
      const workModes = workMode
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      filter.workMode = { $in: workModes };
    }

    // 7. Keyword Search (Job Title, Skills or Company Name)
    if (keyword) {
      const escapedKeyword = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const matchingCompanies = await Company.find({
        companyName: {
          $regex: escapedKeyword,
          $options: "i",
        },
      }).distinct("_id");

      filter.$or = [
        {
          title: {
            $regex: escapedKeyword,
            $options: "i",
          },
        },
        {
          skills: {
            $regex: escapedKeyword,
            $options: "i",
          },
        },
        {
          company: {
            $in: matchingCompanies,
          },
        },
      ];
    }

    // 8. Location Search
    if (location) {
      const escapedLocation = location.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.location = {
        $regex: escapedLocation,
        $options: "i",
      };
    }

    // 9. Sorting
    let sortOption = { createdAt: -1 };

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "high-low") {
      sortOption = { salaryMax: -1 };
    } else if (sort === "low-high") {
      sortOption = { salaryMin: 1 };
    }

    // 10. Count Matching Jobs
    const totalJobs = await Job.countDocuments(filter);

    // 11. Pagination
    const totalPages = Math.ceil(totalJobs / limit);
    const skip = (page - 1) * limit;

    // 12. Fetch Filtered Jobs
    const jobs = await Job.find(filter)
      .populate("company", "companyName logo")
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .lean();

    // 13. Response
    return Response.json(
      {
        success: true,
        count: jobs.length,
        totalJobs,
        currentPage: page,
        totalPages,
        limit,
        jobs,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Jobs Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to fetch jobs.",
      },
      { status: 500 },
    );
  }
}
