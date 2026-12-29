import { Heart, Sparkles, Clock } from 'lucide-react';

const ABOUT_IMAGE =
  'https://images.unsplash.com/photo-1517433670267-08bbd4be890f?auto=format&fit=crop&w=1000&q=80';

export default function AboutSection() {
  const highlights = [
    {
      icon: Sparkles,
      title: 'Bahan Pilihan',
      desc: 'Menggunakan bahan berkualitas tanpa pengawet berlebih untuk rasa yang lembut dan autentik.',
    },
    {
      icon: Clock,
      title: 'Fresh dari Oven',
      desc: 'Setiap pesanan dipanggang segar sesuai jadwal agar sampai di tanganmu dalam kondisi terbaik.',
    },
    {
      icon: Heart,
      title: 'Dibuat dengan Hati',
      desc: 'Cocok untuk camilan harian, kumpul keluarga, hingga hantaran momen spesial.',
    },
  ];

  return (
    <section id="tentang" className="bg-cream text-espresso py-20 md:py-28">
      <div className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Kiri: Foto */}
          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              <div className="aspect-[4/5] w-full overflow-hidden rounded-3xl border border-espresso/10 shadow-md">
                <img
                  src={ABOUT_IMAGE}
                  alt="Proses pembuatan kue di Linds Kit'chen"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Aksen Card Kecil */}
              <div className="absolute -bottom-5 -right-4 sm:-right-6 rounded-2xl bg-mauve text-cream px-5 py-4 shadow-lg">
                <p className="font-serif text-2xl font-bold leading-none">100%</p>
                <p className="mt-1 text-[11px] uppercase tracking-wider text-cream/90">
                  Homemade Fresh
                </p>
              </div>
            </div>
          </div>

          {/* Kanan: Cerita & Keunggulan */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-mauve">
              Tentang Kami
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl font-bold leading-tight text-espresso">
              Menghadirkan Kehangatan di Setiap Gigitan
            </h2>

            <p className="text-sm sm:text-base text-espresso/80 leading-relaxed">
              <span className="font-semibold text-espresso">Linds Kit&apos;chen</span>{' '}
              berawal dari kecintaan kami terhadap dunia baking dan keinginan untuk
              membagikan roti serta kue rumahan yang lezat. Setiap resep kami racik
              dengan penuh ketelitian—mulai dari pemilihan bahan, tekstur adonan, hingga
              penyajian yang rapi.
            </p>

            <p className="text-sm sm:text-base text-espresso/80 leading-relaxed">
              Kami percaya makanan manis bukan sekadar hidangan, melainkan cara sederhana
              untuk merayakan hari biasa maupun momen istimewa bersama orang terdekat.
            </p>

            {/* Poin Keunggulan */}
            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-5">
              {highlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-espresso/10 bg-white/70 p-4 shadow-xs"
                  >
                    <div className="w-9 h-9 rounded-full bg-mauve/15 text-mauve flex items-center justify-center mb-3">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="font-serif text-base font-semibold text-espresso">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-espresso/75 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}