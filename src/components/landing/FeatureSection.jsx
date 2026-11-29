import { Features } from "../../data/dummyData";

export default function FeatureSection() {
  return (
    <section id="fitur" className="py-24 bg-cream">
      <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Kolom Kiri */}
        <div id="tentang" className="lg:col-span-5 space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold text-mauve leading-tight">
            Bagaimana kami <br />
            membantu <br />
            Pesananmu
          </h2>

          <p className="text-xs md:text-sm text-espresso/80 leading-relaxed max-w-xs">
            "Kami ingin setiap pelanggan bisa memesan kue favoritnya tanpa antre, dan tahu
            persis kapan pesanannya siap untuk diambil"
          </p>

          <div className="flex items-center gap-3 pt-1">
            <div className="h-11 w-11 rounded-full bg-mauve text-cream font-semibold flex items-center justify-center text-sm shrink-0">
              L
            </div>
            <div>
              <p className="text-xs font-semibold text-mauve">Linda Eka W</p>
              <p className="text-[11px] text-espresso/60">Pemilik Toko Kue</p>
            </div>
          </div>

          <hr className="border-espresso/20 max-w-xs" />

          <div className="space-y-5 pt-1">
            <div>
              <p className="text-2xl font-bold text-mauve">1.100+</p>
              <p className="text-[11px] text-espresso/60">Pesanan terlayani tiap bulan</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-mauve">4,8/5</p>
              <p className="text-[11px] text-espresso/60">Rating dari pelanggan</p>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Kartu Fitur */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-7 max-w-lg lg:ml-auto w-full">
          {Features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-alabaster p-7 pt-6 border-t-4 border-espresso min-h-[220px] flex flex-col justify-start"
              >
                <Icon className="w-6 h-6 text-espresso mb-5 stroke-[1.75]" />
                <h3 className="text-xl font-bold text-mauve leading-snug mb-3">
                  {item.title}
                </h3>
                <p className="text-xs text-espresso/75 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}