import { notFound } from "next/navigation";
import ProjectForm from "@/components/dashboard/ProjectForm";
import { requireUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(["builder"]);
  const project = (await liveDb()).projects.find((p) => p.id === id && p.builderId === user.id);
  if (!project) notFound();

  return (
    <>
      <h2 className="text-3xl text-ink">Edit project</h2>
      <p className="mb-6 mt-1 text-sm text-muted">Saved changes are checked by our team before they&apos;re live again.</p>
      <ProjectForm initial={project} projectId={project.id} />
    </>
  );
}
