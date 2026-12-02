import Link from "next/link";

export default function NotFound() {
  return (
    <section className="page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4 text-6xl text-ink sm:text-7xl">Page not found</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">
        This page doesn&apos;t exist, or the listing has been removed.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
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
