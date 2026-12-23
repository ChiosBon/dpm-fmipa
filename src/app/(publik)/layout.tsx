import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { TransisiHalaman } from "@/components/transisi-halaman";

export default function PublikLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="konten" tabIndex={-1} className="flex-1 pt-[76px] md:pt-[94px]">
        <TransisiHalaman>{children}</TransisiHalaman>
      </main>
      <Footer />
    </>
  );
}
