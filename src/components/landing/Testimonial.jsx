import { Star } from 'lucide-react';

const REVIEWS = [
  {
    id: 1,
    name: 'Dhamar Cahya',
    product: 'Varian: Brownies Cokelat Lumer',
    date: '2 hari lalu',
    rating: 5,
    comment:
      'Kuenya lembut dan manisnya pas. Setiap pesanan datang tepat waktu dan tampilannya sesuai gambar, cocok buat acara keluarga maupun kantor.',
    image:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 2,
    name: 'Nadia Putri',
    product: 'Varian: Nastar Wijsman Toples',
    date: '5 hari lalu',
    rating: 5,
    comment:
      'Nastar-nya lumer banget di mulut, selai nanasnya berasa dan nggak terlalu manis. Packing juga aman rapi sampai tujuan.',
    image:
      'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=300&q=80',
  },
  {
    id: 3,
    name: 'Rizky Pratama',
    product: 'Varian: Risoles Mayo & Kue Sus',
    date: '1 minggu lalu',
    rating: 5,
    comment:
      'Pesan buat snack box rapat kantor, semua pada suka. Masih hangat pas diambil dan isiannya melimpah!',
    image:
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=300&q=80',
  },
];

export default function Testimonial() {
  return (
    <section id="testimoni" className="py-16 bg-cream">
      <div className="max-w-5xl mx-auto px-6 space-y-6">
        {/* Header Ringkas Ala Shopee */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-espresso/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-espresso">
              Ulasan Pelanggan
            </h2>
            <p className="text-xs text-espresso/65 mt-1">
              Penilaian asli dari pelanggan yang sudah memesan di Linds Kit'chen
            </p>
          </div>

          <div className="flex items-center gap-2 bg-alabaster px-3.5 py-2 rounded-xl border border-espresso/10 w-fit">
            <div className="flex items-center text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
              ))}
            </div>
            <span className="text-xs font-bold text-espresso">4.9</span>
            <span className="text-[11px] text-espresso/60">(120+ Ulasan)</span>
          </div>
        </div>

        {/* Daftar Kartu Ulasan */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {REVIEWS.map((item) => (
            <div
              key={item.id}
              className="bg-alabaster rounded-2xl p-5 border border-espresso/10 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Profil & Bintang */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-mauve text-cream text-xs font-bold flex items-center justify-center shrink-0">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-espresso leading-tight">
                        {item.name}
                      </p>
                      <div className="flex items-center text-amber-500 mt-0.5">
                        {[...Array(item.rating)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-500" />
                        ))}
                      </div>
                    </div>
                  </div>
                  <span className="text-[10px] text-espresso/50">
                    {item.date}
                  </span>
                </div>

                {/* Tag Varian Produk */}
                <p className="text-[11px] text-mauve font-medium bg-cream px-2.5 py-1 rounded-md w-fit">
                  {item.product}
                </p>

                {/* Komentar */}
                <p className="text-xs text-espresso/85 leading-relaxed">
                  {item.comment}
                </p>
              </div>

              {/* Thumbnail Foto Review Kecil Ala Shopee */}
              <div className="pt-1">
                <img
                  src={item.image}
                  alt={item.product}
                  className="w-16 h-16 rounded-lg object-cover border border-espresso/15"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}