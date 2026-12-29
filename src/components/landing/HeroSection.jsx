const HERO_IMAGE =
  'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1600&q=80';

export default function HeroSection() {
  return (
    <section
      id="beranda"
      className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-espresso text-white"
    >
      {/* Foto Latar Full-Screen */}
      <img
        src={HERO_IMAGE}
        alt="Aneka Kue Linds Kit'chen"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Overlay Gelap Hangat agar Teks Tajam */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-espresso/55 to-black/70" />

      {/* Konten Tengah */}
      <div className="relative z-10 max-w-4xl mx-auto px-6 pt-20 pb-12 text-center">
        <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold leading-tight tracking-tight text-white drop-shadow-sm">
          Life is Better With Something
          <br className="hidden sm:block" /> Sweet from Linds Kit&apos;chen
        </h1>

        <p className="mt-5 max-w-xl mx-auto text-sm sm:text-base text-white/85 leading-relaxed">
          Fresh dari oven setiap pagi. Dibuat dengan bahan pilihan dan siap
          menemani setiap momen spesialmu.
        </p>

        {/* Dua Tombol Kapsul Outline */}
        <div className="mt-9 sm:mt-11 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          <a
            href="#menu"
            className="w-full sm:w-52 px-7 py-3 rounded-full border border-white/85 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white hover:text-espresso transition"
          >
            Lihat Menu
          </a>
          <a
            href="#tentang"
            className="w-full sm:w-52 px-7 py-3 rounded-full border border-white/85 text-xs font-semibold uppercase tracking-widest text-white hover:bg-white hover:text-espresso transition"
          >
            Tentang Kami
          </a>
        </div>
      </div>
    </section>
  );
}