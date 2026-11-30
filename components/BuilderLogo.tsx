import { Building2 } from "lucide-react";
import { uploadUrl } from "@/lib/constants";

export default function BuilderLogo({ logo, size = 56 }: { logo: string | null; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-xl bg-navy text-gold"
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element -- builder-uploaded logo
        <img src={uploadUrl(logo)} alt="" className="h-full w-full object-cover" />
      ) : (
        <Building2 size={size * 0.45} strokeWidth={1.6} />
      )}
    </span>
  );
}
