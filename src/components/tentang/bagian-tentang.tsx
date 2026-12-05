import type { ReactNode } from "react";

interface BagianTentangProps {
  id: string;
  judul: string;
  children: ReactNode;
}

export function BagianTentang({ id, judul, children }: BagianTentangProps) {
  return (
    <section
      aria-labelledby={id}
      className="border-b border-hairline py-space-xl last:border-b-0 md:py-space-xxl lg:py-space-xxxl"
    >
      <div className="flex flex-col gap-space-base md:gap-space-lg lg:grid lg:grid-cols-12 lg:items-start lg:gap-space-xl">
        <h2
          id={id}
          className="font-heading text-title text-on-surface lg:col-span-4"
        >
          {judul}
        </h2>
        <div className="min-w-0 max-w-[68ch] lg:col-span-8">{children}</div>
      </div>
    </section>
  );
}
