import ListingForm from "@/components/dashboard/ListingForm";
import { requireUser } from "@/lib/auth";
import { LISTER_ROLES } from "@/lib/constants";

export default async function NewListingPage() {
  const user = await requireUser(LISTER_ROLES);
  return (
    <>
      <h2 className="mb-6 text-3xl text-ink">Add a property</h2>
      <ListingForm initial={{ contactName: user.name, contactPhone: user.phone }} />
    </>
  );
}
