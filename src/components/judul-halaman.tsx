import { LogoDpm } from "@/components/logo-dpm";

interface JudulHalamanProps {
  judulAwal: string;
  judulAksen?: string;
  pengantar: string;
  id?: string;
  tampilkanTanda?: boolean;
}

export function JudulHalaman({
  judulAwal,
  judulAksen,
  pengantar,
  id = "judul-halaman",
  tampilkanTanda = true,
}: JudulHalamanProps) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto w-full max-w-container px-space-base sm:px-space-lg md:px-space-xl"
    >
      <div className="flex flex-col items-center gap-space-base border-b border-hairline pt-space-xl pb-space-xl text-center md:pt-space-xxl md:pb-space-xxl">
        {tampilkanTanda && <LogoDpm ukuran="sedang" />}

        <h1
          id={id}
          className="max-w-[760px] font-heading text-headline text-on-surface"
        >
          {judulAwal}
          {judulAksen ? (
            <>
              {" "}
              <span className="whitespace-nowrap text-primary">{judulAksen}</span>
            </>
          ) : null}
        </h1>

        <p className="max-w-[560px] text-body-lg text-on-surface-variant">
          {pengantar}
        </p>
      </div>
    </section>
  );
}
