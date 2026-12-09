import { redirect } from "next/navigation";
import ProjectForm from "@/components/dashboard/ProjectForm";
import { requireUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";

export default async function NewProjectPage() {
  const user = await requireUser(["builder"]);
  const hasProfile = (await liveDb()).builderProfiles.some((b) => b.userId === user.id);
  if (!hasProfile) redirect("/dashboard/company");

  return (
    <>
      <h2 className="mb-6 text-3xl text-ink">Add a project</h2>
      <ProjectForm />
    </>
  );
}
