import Link from "next/link";

export default function ProdukHukumAdminNotFound() {
  return (
    <div className="mx-auto max-w-[560px] py-space-xl">
      <div className="rounded-xl bg-surface-tray p-2">
        <div className="flex flex-col items-center gap-space-base rounded-lg border border-hairline bg-surface-card px-space-lg py-space-xl text-center">
          <div>
            <h1 className="font-heading text-title text-on-surface">
              Produk hukum tidak ditemukan
            </h1>
            <p className="mt-space-sm text-body text-on-surface-variant">
              Dokumen produk hukum yang kamu buka tidak tersedia atau sudah
              dihapus dari panel admin.
            </p>
          </div>
          <Link
            href="/admin/produk-hukum"
            className="inline-flex min-h-12 items-center justify-center rounded-pill bg-primary px-6 text-button text-on-primary shadow-button-glow transition-colors duration-150 ease-clearday hover:bg-primary-hover active:bg-primary-pressed motion-reduce:transition-none"
          >
            Kembali ke Produk Hukum
          </Link>
        </div>
      </div>
    </div>
  );
}
