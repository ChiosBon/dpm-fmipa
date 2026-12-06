import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { KontenTidakDitemukan } from "@/components/konten-tidak-ditemukan";

export default function NotFound() {
  return (
    <>
      <Header />
      <main id="konten" tabIndex={-1} className="flex-1 pt-[76px] md:pt-[94px]">
        <KontenTidakDitemukan />
      </main>
      <Footer />
    </>
  );
}
