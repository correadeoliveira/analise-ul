import Image from "next/image";

export function Mark() {
  return (
    <Image
      className="brand-mark"
      src="/ul-logo.png"
      alt=""
      width={44}
      height={44}
      priority
    />
  );
}
