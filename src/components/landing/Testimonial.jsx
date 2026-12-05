import { useState, useEffect } from 'react';
import { Star, MessageSquareQuote } from 'lucide-react';
import api from '../../api/axios';

const STORAGE_URL = 'http://127.0.0.1:8000/storage';

const formatReviewDate = (isoDate) => {
  if (!isoDate) return 'Baru saja';
  const date = new Date(isoDate);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export default function Testimonial() {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const res = await api.get('/reviews');
        const list = res.data?.data || [];

        const mapped = list.map((rev) => {
          const firstItem = rev.order?.items?.[0];
          const extraCount = (rev.order?.items?.length || 1) - 1;
          const productTitle = firstItem?.product?.name
            ? `Varian: ${firstItem.product.name}${
                extraCount > 0 ? ` (+${extraCount} lainnya)` : ''
              }`
            : "Varian: Pesanan Linds Kit'chen";

          const rawImg = firstItem?.product?.image;
          const imageUrl = rawImg
            ? rawImg.startsWith('http')
              ? rawImg
              : `${STORAGE_URL}/${rawImg}`
            : null;

          return {
            id: rev.id,
            name: rev.user?.name || 'Pelanggan',
            product: productTitle,
            date: formatReviewDate(rev.created_at),
            rating: Number(rev.rating || 5),
            comment: rev.comment,
            image: imageUrl,
          };
        });

        setReviews(mapped);
        setAverageRating(Number(res.data?.average_rating || 0));
        setTotalReviews(Number(res.data?.total_reviews || mapped.length));
      } catch (error) {
        console.error('Gagal memuat ulasan pelanggan:', error);
        setReviews([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReviews();
    window.addEventListener('review-submitted', fetchReviews);
    return () => window.removeEventListener('review-submitted', fetchReviews);
  }, []);

  return (
    <section id="testimoni" className="py-16 bg-cream">
      <div className="max-w-5xl mx-auto px-6 space-y-6">
        {/* Header Ringkas */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-espresso/10 pb-4">
          <div>
            <h2 className="text-2xl font-bold text-espresso">
              Ulasan Pelanggan
            </h2>
            <p className="text-xs text-espresso/65 mt-1">
              Penilaian asli dari pelanggan yang sudah memesan di Linds Kit'chen
            </p>
          </div>

          {totalReviews > 0 && (
            <div className="flex items-center gap-2 bg-alabaster px-3.5 py-2 rounded-xl border border-espresso/10 w-fit">
              <div className="flex items-center text-amber-500">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      i < Math.round(averageRating)
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-espresso/20'
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-espresso">
                {averageRating.toFixed(1)}
              </span>
              <span className="text-[11px] text-espresso/60">
                ({totalReviews} Ulasan)
              </span>
            </div>
          )}
        </div>

        {/* Kondisi Loading / Kosong / Daftar Kartu Ulasan */}
        {isLoading ? (
          <div className="text-center py-10 text-xs text-espresso/60">
            Memuat ulasan pelanggan...
          </div>
        ) : reviews.length === 0 ? (
          <div className="bg-alabaster rounded-2xl p-8 border border-espresso/10 text-center space-y-2">
            <MessageSquareQuote className="w-7 h-7 mx-auto text-mauve/60" />
            <p className="text-xs font-semibold text-espresso">
              Belum ada ulasan pelanggan
            </p>
            <p className="text-[11px] text-espresso/60 max-w-md mx-auto">
              Jadilah yang pertama memberikan ulasan setelah pesanan Anda selesai!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.map((item) => (
              <div
                key={item.id}
                className="bg-alabaster rounded-2xl p-5 border border-espresso/10 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  {/* Profil & Bintang */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-mauve text-cream text-xs font-bold flex items-center justify-center shrink-0">
                        {item.name.charAt(0).toUpperCase()}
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

                {/* Thumbnail Foto Produk yang Dipesan (hanya tampil jika ada foto produk) */}
                {item.image && (
                  <div className="pt-1">
                    <img
                      src={item.image}
                      alt={item.product}
                      className="w-16 h-16 rounded-lg object-cover border border-espresso/15"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}