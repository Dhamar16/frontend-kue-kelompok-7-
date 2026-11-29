import { useState } from 'react';
import { Plus } from 'lucide-react';
import { landingCategories, landingProducts } from '../../data/dummyData';

export default function MenuSection({ onAddToCart }) {
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showAll, setShowAll] = useState(false);

  const filteredProducts =
    selectedCategory === 'Semua'
      ? landingProducts
      : landingProducts.filter((item) => item.category === selectedCategory);

  const displayedProducts = showAll
    ? filteredProducts
    : filteredProducts.slice(0, 6);

  return (
    <section id="menu" className="py-16 bg-cream">
      <div className="max-w-5xl mx-auto px-6 space-y-10">
        {/* Judul & Filter Kategori */}
        <div className="text-center space-y-6">
          <div className="space-y-2">
            <h2 className="font-serif text-3xl font-bold text-espresso">
              Menu Pilihan Kami
            </h2>
            <p className="text-xs text-espresso/65">
              Pilih berbagai varian kue favorit yang dibuat fresh setiap hari
            </p>
          </div>

          {/* Tombol Tab Kategori */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {landingCategories.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category);
                    setShowAll(false);
                  }}
                  className={`px-5 py-2 text-xs font-medium transition cursor-pointer border ${
                    isActive
                      ? 'bg-mauve text-cream border-mauve'
                      : 'bg-transparent text-espresso border-espresso/40 hover:border-mauve hover:text-mauve'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid Kartu Produk */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {displayedProducts.map((product) => (
            <div
              key={product.id}
              className="bg-alabaster rounded-3xl p-4 border-t-4 border-mauve shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4"
            >
              {/* Area Gambar Kue */}
              <div className="w-full h-56 rounded-2xl bg-mauve overflow-hidden">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-cream/70 text-xs">
                    Foto {product.name}
                  </div>
                )}
              </div>

              {/* Informasi Nama, Harga & Tombol + */}
              <div className="flex items-center justify-between gap-3 px-1 pb-1">
                <div>
                  <h3 className="text-sm font-semibold text-mauve leading-snug">
                    {product.name}
                  </h3>
                  <p className="text-xs font-bold text-espresso mt-0.5">
                    IDR {Number(product.price).toLocaleString('id-ID')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToCart(product)}
                  title="Tambah ke keranjang"
                  className="w-8 h-8 rounded-full bg-mauve text-cream flex items-center justify-center shrink-0 hover:bg-espresso transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Tombol Lihat Semua Menu */}
        {filteredProducts.length > 6 && (
          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className="px-7 py-2.5 rounded-full border border-espresso/30 text-xs font-medium text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
            >
              {showAll ? 'Tampilkan lebih sedikit' : 'Lihat semua menu'}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}