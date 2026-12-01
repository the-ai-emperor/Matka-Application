import Image from "next/image";
import logo from "@repo/config/logo.png";
import { siteConfig } from "@repo/config";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <Image
        src={logo}
        alt={siteConfig.name}
        width={96}
        height={96}
        priority
      />
      <h1 className="text-2xl font-semibold">{siteConfig.name}</h1>
      <p className="text-sm opacity-80">{siteConfig.description}</p>
    </main>
  );
}
