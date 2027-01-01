import Image from "next/image";

type CampconXLogoProps = {
  className?: string;
};

export function CampconXLogo({ className }: CampconXLogoProps) {
  return (
    <Image
      alt="CampconX Education Tech — One Console. Every Campus."
      className={className}
      height={724}
      src="/campconx-logo.svg"
      width={2172}
    />
  );
}
