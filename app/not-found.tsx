import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-5xl text-ink">Page not found</h1>
      <p className="mx-auto mt-3 max-w-md text-muted">
        This page doesn&apos;t exist, or the listing has been removed.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Go home
        </Link>
        <Link href="/properties" className="btn btn-outline">
          Browse properties
        </Link>
      </div>
    </section>
  );
}
