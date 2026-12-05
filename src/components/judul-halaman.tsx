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
        {tampilkanTanda && (
          <>
            {/* TODO: Ganti tanda cincin sementara dengan logo resmi DPM FMIPA. */}
            <span
              aria-hidden="true"
              className="clearday-ring block h-10 w-10 shrink-0 rounded-pill md:h-11 md:w-11"
            />
          </>
        )}

        <h1
          id={id}
          className="max-w-[760px] font-heading text-headline text-on-surface"
        >
          {judulAwal}
          {judulAksen ? (
            <>
              {" "}
              <span className="text-primary">{judulAksen}</span>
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
