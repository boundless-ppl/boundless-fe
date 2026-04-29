import Link from "next/link";
import { ChevronRight, LucideIcon } from "lucide-react";

interface ProductValueCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  ctaLabel?: string;
}

export const ProductValueCard = ({
  title,
  description,
  icon: Icon,
  href,
  ctaLabel = "Coba fitur ini",
}: ProductValueCardProps) => {
  const CardBody = (
    <div className="relative w-full h-40 sm:h-44 md:h-48 bg-white/20 backdrop-blur-sm rounded-lg overflow-hidden border border-white/20 transition-transform duration-300 group-hover:-translate-y-1 group-hover:bg-white/25">
      <div className="absolute -top-2 -right-2">
        <Icon className="w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-white opacity-40 rotate-12" />
      </div>
      <div className="flex flex-col justify-center items-start p-4 sm:p-5 md:p-6 text-left h-full">
        <h3 className="text-lg sm:text-xl font-bold text-white mb-2 sm:mb-3 w-full">
          {title}
        </h3>
        <p className="text-white/90 text-sm w-full">{description}</p>
        <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white/90">
          {ctaLabel}
          {ctaLabel === "Coming soon" ? null : (
            <ChevronRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col items-center w-full">
      {href ? (
        <Link href={href} className="group w-full">
          {CardBody}
        </Link>
      ) : (
        <div className="group w-full">{CardBody}</div>
      )}
    </div>
  );
};
