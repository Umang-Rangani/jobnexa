import connectDB from "@/lib/db";
import Application from "@/models/Application";
import Job from "@/models/Job";
import User from "@/models/User";
import CandidateProfile from "@/models/CandidateProfile";
import { getAuthUser } from "@/lib/auth";

// GET - Fetch Recruiter's Unique Candidates
export async function GET() {
  try {
    // 1. Authentication
    const user = await getAuthUser();

    if (!user) {
      return Response.json(
        { success: false, message: "Unauthorized. Please login." },
        { status: 401 },
      );
    }

    // 2. Recruiter Role Check
    if (user.role !== "recruiter") {
      return Response.json(
        { success: false, message: "Access denied. Recruiter only." },
        { status: 403 },
      );
    }

    // 3. Database Connection
    await connectDB();

    // 4. Find Recruiter's Jobs
    const recruiterJobs = await Job.find({
      recruiter: user.id,
    })
      .select("_id")
      .lean();

    const jobIds = recruiterJobs.map((job) => job._id);

    // No jobs found
    if (jobIds.length === 0) {
      return Response.json(
        {
          success: true,
          count: 0,
          candidates: [],
        },
        { status: 200 },
      );
    }

    // 5. Find Applications of Recruiter's Jobs
    const applications = await Application.find({
      job: { $in: jobIds },
    })
      .select("candidate job status createdAt")
      .populate({
        path: "candidate",
        model: User,
        select: "name email profileImage createdAt",
      })
      .populate({
        path: "job",
        model: Job,
        select: "title location employmentType workMode",
      })
      .sort({ createdAt: -1 })
      .lean();

    // 6. Group Applications by Unique Candidate
    const candidateMap = new Map();

    for (const application of applications) {
      const candidate = application.candidate;

      // Skip deleted or unavailable candidate accounts
      if (!candidate) continue;

      const candidateId = candidate._id.toString();

      if (!candidateMap.has(candidateId)) {
        candidateMap.set(candidateId, {
          _id: candidate._id,
          name: candidate.name,
          email: candidate.email,
          profileImage: candidate.profileImage,
          createdAt: candidate.createdAt,
          applicationCount: 0,
          latestApplicationDate: application.createdAt,
          applications: [],
        });
      }

      const candidateData = candidateMap.get(candidateId);

      candidateData.applicationCount += 1;

      candidateData.applications.push({
        _id: application._id,
        job: application.job,
        status: application.status,
        appliedAt: application.createdAt,
      });
    }

    // 7. Get Unique Candidate IDs
    const candidates = Array.from(candidateMap.values());

    const candidateIds = candidates.map((candidate) => candidate._id);

    // 8. Fetch Candidate Professional Profiles
    const profiles = await CandidateProfile.find({
      user: { $in: candidateIds },
    })
      .select(
        "user phone location professionalTitle experience skills resume summary",
      )
      .lean();

    // 9. Attach Profiles to Candidates
    const profileMap = new Map(
      profiles.map((profile) => [profile.user.toString(), profile]),
    );

    const finalCandidates = candidates.map((candidate) => ({
      ...candidate,
      profile: profileMap.get(candidate._id.toString()) || null,
    }));

    // 10. Response
    return Response.json(
      {
        success: true,
        count: finalCandidates.length,
        candidates: finalCandidates,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Fetch Recruiter Candidates Error:", error);

    return Response.json(
      {
        success: false,
        message: "Failed to load candidates.",
      },
      { status: 500 },
    );
  }
}
