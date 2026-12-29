import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Image as ImageIcon } from 'lucide-react';
import api from '../../api/axios';

const STORAGE_URL = 
  import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000/storage';
const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80';

// Helper untuk mengubah path gambar Laravel menjadi URL penuh
const getImageUrl = (imagePath) => {
  if (!imagePath) return FALLBACK_IMAGE;
  if (imagePath.startsWith('http') || imagePath.startsWith('blob:')) {
    return imagePath;
  }
  return `${STORAGE_URL}/${imagePath}`;
};

export default function ProductPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeCategory, setActiveCategory] = useState('semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price: '',
    description: '',
    imageFile: null,
    imagePreview: '',
    status: 'tersedia',
  });

  // Ambil data produk dan kategori dari API Laravel
  const fetchData = async () => {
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
      console.error('Gagal memuat data produk:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sinkronkan category_id otomatis jika modal tambah terbuka dan categories sudah tersedia
  useEffect(() => {
    if (
      isModalOpen &&
      !editingProduct &&
      !formData.category_id &&
      categories.length > 0
    ) {
      setFormData((prev) => ({
        ...prev,
        category_id: categories[0].id,
      }));
    }
  }, [isModalOpen, editingProduct, categories, formData.category_id]);

  // Toggle status 'tersedia' <-> 'habis' menggunakan POST /products/{id}
  const handleToggleAvailable = async (product) => {
    const newStatus = product.status === 'tersedia' ? 'habis' : 'tersedia';

    // Update UI secara optimis
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, status: newStatus } : item
      )
    );

    try {
      await api.post(`/products/${product.id}`, {
        category_id: product.category_id,
        name: product.name,
        description: product.description || '',
        price: product.price,
        status: newStatus,
      });
    } catch (error) {
      console.error('Gagal mengubah status ketersediaan:', error);
      fetchData();
      const msg =
        error.response?.data?.message ||
        'Gagal memperbarui status ketersediaan produk.';
      alert(msg);
    }
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories[0]?.id || '',
      price: '',
      description: '',
      imageFile: null,
      imagePreview: '',
      status: 'tersedia',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category_id: product.category_id || categories[0]?.id || '',
      price: product.price,
      description: product.description || '',
      imageFile: null,
      imagePreview: product.image ? getImageUrl(product.image) : '',
      status: product.status || 'tersedia',
    });
    setIsModalOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        imageFile: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const selectedCategoryId = formData.category_id || categories[0]?.id;

    if (!selectedCategoryId) {
      alert('Kategori belum tersedia. Silakan tambahkan kategori terlebih dahulu.');
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = new FormData();
      payload.append('category_id', Number(selectedCategoryId));
      payload.append('name', formData.name);
      payload.append('price', Number(formData.price));
      payload.append('status', formData.status);

      if (formData.description) {
        payload.append('description', formData.description);
      }

      if (formData.imageFile) {
        payload.append('image', formData.imageFile);
      }

      const config = {
        headers: { 'Content-Type': 'multipart/form-data' },
      };

      if (editingProduct) {
        await api.post(`/products/${editingProduct.id}`, payload, config);
      } else {
        await api.post('/products', payload, config);
      }

      await fetchData();
      setIsModalOpen(false);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal menyimpan data kue. Pastikan ukuran gambar maksimal 2MB (JPG/PNG/WEBP).';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kue ini dari daftar?')) return;

    try {
      await api.delete(`/products/${id}`);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal menghapus produk. Produk mungkin sudah terkait dengan data pesanan.';
      alert(msg);
    }
  };

  const filteredProducts = products.filter((p) => {
    const matchCategory =
      activeCategory === 'semua'
        ? true
        : Number(p.category_id) === Number(activeCategory);
    const matchSearch = p.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
            Daftar Kue
          </h1>
          <p className="text-xs text-espresso/65 mt-1">
            Atur katalog kue, harga, foto, dan ketersediaan stok harian
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kue Baru</span>
        </button>
      </div>

      {/* Tab Filter Kategori */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1 md:flex-wrap md:overflow-visible md:pb-0 md:mb-0">
        <button
          type="button"
          onClick={() => setActiveCategory('semua')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border shrink-0 ${
            activeCategory === 'semua'
              ? 'bg-mauve text-cream border-mauve font-semibold'
              : 'bg-alabaster text-espresso/80 border-espresso/15 hover:border-mauve'
          }`}
        >
          Semua
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border shrink-0 ${
              Number(activeCategory) === Number(cat.id)
                ? 'bg-mauve text-cream border-mauve font-semibold'
                : 'bg-alabaster text-espresso/80 border-espresso/15 hover:border-mauve'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* State Loading / Kosong / Grid Kartu Produk */}
      {isLoading ? (
        <div className="text-center py-12 text-xs text-espresso/60">
          Memuat daftar kue...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-alabaster rounded-3xl p-6 sm:p-8 text-center border border-espresso/15 text-xs text-espresso/65">
          Belum ada produk kue pada kategori ini. Klik tombol{' '}
          <strong>Tambah Kue Baru</strong> untuk menambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {filteredProducts.map((product) => {
            const isAvailable = product.status === 'tersedia';
            const categoryName =
              product.category?.name ||
              categories.find((c) => Number(c.id) === Number(product.category_id))
                ?.name ||
              'Kue Rumahan';

            return (
              <div
                key={product.id}
                className="bg-alabaster rounded-3xl overflow-hidden border border-espresso/15 flex flex-col justify-between shadow-xs hover:shadow-md transition"
              >
                {/* Gambar Kue + Badge Status */}
                <div className="relative h-44 bg-cream overflow-hidden">
                  <img
                    src={getImageUrl(product.image)}
                    alt={product.name}
                    className={`w-full h-full object-cover transition duration-300 ${
                      !isAvailable ? 'grayscale opacity-60' : ''
                    }`}
                  />
                  <span
                    className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold shadow-xs ${
                      isAvailable
                        ? 'bg-sage text-white'
                        : 'bg-espresso/80 text-cream'
                    }`}
                  >
                    {isAvailable ? 'Tersedia' : 'Habis'}
                  </span>
                </div>

                {/* Info Produk */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-mauve">
                      {categoryName}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-espresso mt-0.5">
                      {product.name}
                    </h3>
                    <p className="text-sm font-bold text-mauve mt-1">
                      Rp {Number(product.price).toLocaleString('id-ID')}
                    </p>
                  </div>

                  {/* Tombol Edit, Hapus & Toggle Switch Ketersediaan */}
                  <div className="pt-3 border-t border-espresso/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-espresso/20 text-xs font-medium text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(product.id)}
                        title="Hapus Produk"
                        className="p-2 rounded-full border border-espresso/15 text-espresso/50 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Toggle Switch */}
                    <button
                      type="button"
                      onClick={() => handleToggleAvailable(product)}
                      title={
                        isAvailable ? 'Tandai Stok Habis' : 'Aktifkan Kembali'
                      }
                      className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                        isAvailable ? 'bg-sage' : 'bg-espresso/25'
                      }`}
                    >
                      <div
                        className={`w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                          isAvailable ? 'translate-x-4.5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kue */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-4 sm:p-6 border border-espresso/15 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3 gap-2">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso">
                {editingProduct ? 'Edit Data Kue' : 'Tambah Kue Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Nama Kue</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: Nastar Keju Wisman"
                  className="w-full px-3.5 py-2.5 sm:py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Kategori</label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 sm:py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  >
                    {categories.length === 0 ? (
                      <option value="">Belum ada kategori</option>
                    ) : (
                      categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="75000"
                    className="w-full px-3.5 py-2.5 sm:py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  Foto Kue{' '}
                  <span className="text-espresso/45 font-normal">
                    (JPG/PNG/WEBP, Maks 2MB)
                  </span>
                </label>
                <div className="flex items-center gap-3">
                  {formData.imagePreview ? (
                    <img
                      src={formData.imagePreview}
                      alt="Preview"
                      className="w-12 h-12 rounded-xl object-cover border border-espresso/20 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl border border-dashed border-espresso/25 bg-white flex items-center justify-center text-espresso/40 shrink-0">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleFileChange}
                    className="w-full min-w-0 text-[11px] text-espresso/75 file:mr-2 sm:file:mr-3 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-[11px] file:font-semibold file:bg-mauve file:text-cream hover:file:bg-espresso cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Deskripsi Singkat</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Deskripsi rasa, ukuran toples, atau bahan utama..."
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="product_status"
                  type="checkbox"
                  checked={formData.status === 'tersedia'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.checked ? 'tersedia' : 'habis',
                    })
                  }
                  className="w-4 h-4 accent-espresso rounded cursor-pointer"
                />
                <label
                  htmlFor="product_status"
                  className="font-medium text-espresso cursor-pointer"
                >
                  Kue tersedia untuk dipesan
                </label>
              </div>
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-full border border-espresso/20 text-espresso hover:bg-cream cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-full bg-espresso text-cream font-semibold hover:bg-mauve transition cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Kue'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}