import JobForm from "@/components/recruiter/JobForm";

export default async function EditJobPage({ params }) {
  const { id } = await params;

  return <JobForm mode="edit" jobId={id} />;
}
