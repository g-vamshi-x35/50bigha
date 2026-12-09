import CompanyForm from "@/components/dashboard/CompanyForm";
import { requireUser } from "@/lib/auth";
import { liveDb } from "@/lib/queries";

export default async function CompanyPage() {
  const user = await requireUser(["builder"]);
  const profile = (await liveDb()).builderProfiles.find((b) => b.userId === user.id);

  return (
    <>
      <h2 className="text-3xl text-ink">{profile ? "Edit company profile" : "Create your company profile"}</h2>
      <p className="mb-6 mt-1 text-sm text-muted">
        This appears on your public builder page along with your projects.
      </p>
      <CompanyForm initial={profile ?? { phone: user.phone, email: user.email }} />
    </>
  );
}
