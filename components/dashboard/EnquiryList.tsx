import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { formatDate } from "@/lib/constants";
import type { Enquiry } from "@/types";

/** Received messages, with quick call / email links. */
export default function EnquiryList({
  enquiries,
  titles,
}: {
  enquiries: Enquiry[];
  /** Map of property/project id → title, to show what each enquiry is about. */
  titles: Record<string, { title: string; href?: string }>;
}) {
  if (enquiries.length === 0) {
    return <p className="card p-6 text-sm text-muted">No messages yet. They&apos;ll appear here as soon as someone gets in touch.</p>;
  }
  return (
    <ul className="space-y-4">
      {enquiries.map((e) => {
        const about = titles[e.propertyId ?? e.projectId ?? ""];
        return (
          <li key={e.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-ink">{e.name}</p>
                {about && (
                  <p className="text-xs text-muted">
                    About:{" "}
                    {about.href ? (
                      <Link href={about.href} className="text-gold-dark underline">
                        {about.title}
                      </Link>
                    ) : (
                      about.title
                    )}
                  </p>
                )}
              </div>
              <span className="text-xs text-muted">{formatDate(e.createdAt)}</span>
            </div>
            <p className="mt-3 whitespace-pre-line text-sm text-slate">{e.message}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={`tel:${e.phone.replace(/\s/g, "")}`} className="btn btn-dark btn-sm">
                <Phone size={13} /> {e.phone}
              </a>
              <a href={`mailto:${e.email}`} className="btn btn-outline btn-sm">
                <Mail size={13} /> {e.email}
              </a>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
