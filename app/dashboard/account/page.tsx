import AccountForm from "@/components/dashboard/AccountForm";
import { requireUser } from "@/lib/auth";

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <h2 className="mb-6 text-3xl text-ink">Account</h2>
      <AccountForm name={user.name} phone={user.phone} email={user.email} />
    </>
  );
}
