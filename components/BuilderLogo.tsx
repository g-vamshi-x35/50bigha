import Image from "next/image";
import { Building2 } from "lucide-react";
import { uploadUrl } from "@/lib/constants";

export default function BuilderLogo({ logo, size = 56 }: { logo: string | null; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-sage-soft text-forest"
    >
      {logo ? (
        <Image src={uploadUrl(logo)} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <Building2 size={size * 0.42} strokeWidth={1.5} />
      )}
    </span>
  );
}
