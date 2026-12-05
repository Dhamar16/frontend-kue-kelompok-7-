import { useState, useEffect } from 'react';
import { Plus, Eye } from 'lucide-react';
import api from '../../api/axios';
import ProductDetailModal from './ProductDetailModal';

const currentHost = window.location.hostname || '127.0.0.1';
const STORAGE_URL =
  import.meta.env.VITE_STORAGE_URL || `http://${currentHost}:8000/storage`;

const getImageUrl = (imagePath) => {
  if (!imagePath) return null;
  if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  return `${STORAGE_URL}/${imagePath}`;
};

export default function MenuSection({ onAddToCart }) {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [showAll, setShowAll] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    const fetchMenuData = async () => {
      setIsLoading(true);
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get('/products'),
          api.get('/categories'),
        ]);

        const prodList = Array.isArray(prodRes.data)
          ? prodRes.data
          : prodRes.data?.data || [];
        const catList = Array.isArray(catRes.data)
          ? catRes.data
          : catRes.data?.data || [];

        setProducts(prodList);
        setCategories(catList);
      } catch (error) {
        console.error('Gagal memuat menu kue:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenuData();
  }, []);

  const getCategoryName = (categoryId) => {
    const found = categories.find(
      (c) => Number(c.id) === Number(categoryId)
    );
    return found ? found.name : 'Menu Pilihan';
  };

  const filteredProducts =
    selectedCategory === 'Semua'
      ? products
      : products.filter(
          (item) => Number(item.category_id) === Number(selectedCategory)
        );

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
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('Semua');
                setShowAll(false);
              }}
              className={`px-5 py-2 text-xs font-medium transition cursor-pointer border ${
                selectedCategory === 'Semua'
                  ? 'bg-mauve text-cream border-mauve'
                  : 'bg-transparent text-espresso border-espresso/40 hover:border-mauve hover:text-mauve'
              }`}
            >
              Semua
            </button>

            {categories.map((category) => {
              const isActive =
                Number(selectedCategory) === Number(category.id);
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory(category.id);
                    setShowAll(false);
                  }}
                  className={`px-5 py-2 text-xs font-medium transition cursor-pointer border ${
                    isActive
                      ? 'bg-mauve text-cream border-mauve'
                      : 'bg-transparent text-espresso border-espresso/40 hover:border-mauve hover:text-mauve'
                  }`}
                >
                  {category.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* State Loading / Kosong / Grid Kartu Produk */}
        {isLoading ? (
          <div className="text-center py-12 text-xs text-espresso/60">
            Memuat daftar menu kue...
          </div>
        ) : displayedProducts.length === 0 ? (
          <div className="text-center py-12 text-xs text-espresso/60 bg-alabaster rounded-3xl border border-espresso/15">
            Belum ada menu kue pada kategori ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {displayedProducts.map((product) => {
              const isAvailable = product.status === 'tersedia';
              const imageUrl = getImageUrl(product.image);

              return (
                <div
                  key={product.id}
                  className="bg-alabaster rounded-3xl p-4 border-t-4 border-mauve shadow-xs hover:shadow-md transition flex flex-col justify-between space-y-4 group"
                >
                  {/* Area Gambar Kue (Klik untuk lihat detail) */}
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative w-full h-56 rounded-2xl bg-mauve overflow-hidden cursor-pointer"
                  >
                    {imageUrl ? (
                      <img
                        src={imageUrl}
                        alt={product.name}
                        className={`w-full h-full object-cover transition duration-300 ${
                          !isAvailable
                            ? 'grayscale opacity-65'
                            : 'group-hover:scale-105'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-cream/70 text-xs">
                        Foto {product.name}
                      </div>
                    )}

                    {/* Hint Lihat Detail saat Hover */}
                    <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-cream/90 text-espresso text-[10px] font-semibold inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition shadow-xs">
                      <Eye className="w-3 h-3 text-mauve" /> Lihat Detail
                    </span>

                    {!isAvailable && (
                      <span className="absolute top-3 right-3 px-3 py-1 rounded-full bg-espresso/85 text-cream text-[10px] font-bold">
                        Stok Habis
                      </span>
                    )}
                  </div>

                  {/* Informasi Nama, Deskripsi Singkat, Harga & Tombol + */}
                  <div className="flex items-end justify-between gap-3 px-1 pb-1">
                    <div
                      onClick={() => setSelectedProduct(product)}
                      className="cursor-pointer min-w-0 flex-1"
                    >
                      <h3 className="text-sm font-semibold text-mauve leading-snug hover:underline truncate">
                        {product.name}
                      </h3>
                      {product.description && (
                        <p className="text-[11px] text-espresso/60 line-clamp-1 mt-0.5">
                          {product.description}
                        </p>
                      )}
                      <p className="text-xs font-bold text-espresso mt-1">
                        IDR {Number(product.price).toLocaleString('id-ID')}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() =>
                        onAddToCart({
                          ...product,
                          image: imageUrl,
                        })
                      }
                      title={
                        isAvailable ? 'Tambah ke keranjang' : 'Stok habis'
                      }
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition ${
                        isAvailable
                          ? 'bg-mauve text-cream hover:bg-espresso cursor-pointer'
                          : 'bg-espresso/20 text-espresso/40 cursor-not-allowed'
                      }`}
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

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

      {/* Modal Detail Kue */}
      <ProductDetailModal
        product={selectedProduct}
        categoryName={
          selectedProduct ? getCategoryName(selectedProduct.category_id) : ''
        }
        imageUrl={selectedProduct ? getImageUrl(selectedProduct.image) : null}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={onAddToCart}
      />
    </section>
  );
}