import type { ReactNode } from "react";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";

export default function PublikLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main id="konten" tabIndex={-1} className="flex-1 pt-[76px] md:pt-[94px]">
        {children}
      </main>
      <Footer />
    </>
  );
}
