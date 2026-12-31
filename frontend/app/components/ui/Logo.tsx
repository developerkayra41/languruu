import Image from "next/image";
import ruuLogo from "../../../public/ruu-logo.png";

export default function Logo({ className = "" }: { className?: string }) {
  return (
    <Image src={ruuLogo} alt="" width={96} height={96}
      className={`inline-block shrink-0 object-contain ${className}`} />
  );
}
