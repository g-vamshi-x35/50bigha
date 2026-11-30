import { notFound } from "next/navigation";
import ListingForm from "@/components/dashboard/ListingForm";
import { requireUser } from "@/lib/auth";
import { LISTER_ROLES } from "@/lib/constants";
import { liveDb } from "@/lib/queries";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(LISTER_ROLES);
  const property = (await liveDb()).properties.find((p) => p.id === id && p.ownerId === user.id);
  if (!property) notFound();

  return (
    <>
      <h2 className="text-3xl text-ink">Edit listing</h2>
      <p className="mb-6 mt-1 text-sm text-muted">
        Saving changes sends the listing back to our team for a quick check before it&apos;s live again.
      </p>
      <ListingForm initial={property} propertyId={property.id} />
    </>
  );
}
