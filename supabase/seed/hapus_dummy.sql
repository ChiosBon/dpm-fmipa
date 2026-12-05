-- Menghapus hanya baris data contoh (dummy) tanpa menyentuh data asli.

begin;

delete from public.anggota
where nama like '%(Dummy)';

delete from public.pengumuman
where slug like 'dummy-%';

delete from public.produk_hukum
where judul like '%(Dummy)';

commit;
