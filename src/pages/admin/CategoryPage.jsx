import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

export default function CategoryPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', image: '' });

  // Ambil data kategori dan produk dari API Laravel
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [catRes, prodRes] = await Promise.all([
        api.get('/categories'),
        api.get('/products'),
      ]);

      const catList = Array.isArray(catRes.data)
        ? catRes.data
        : catRes.data?.data || [];
      const prodList = Array.isArray(prodRes.data)
        ? prodRes.data
        : prodRes.data?.data || [];

      setCategories(catList);
      setProducts(prodList);
    } catch (error) {
      console.error('Gagal mengambil data kategori:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAddModal = () => {
    setEditingCategory(null);
    setFormData({ name: '', image: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setFormData({ name: cat.name, image: cat.image || '' });
    setIsModalOpen(true);
  };

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const payload = {
      name: formData.name,
      image: formData.image || null,
    };

    try {
      if (editingCategory) {
        await api.put(`/categories/${editingCategory.id}`, payload);
      } else {
        await api.post('/categories', payload);
      }

      await fetchData();
      setIsModalOpen(false);
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal menyimpan kategori. Periksa kembali input Anda.';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Yakin ingin menghapus kategori ini?')) return;

    try {
      await api.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal menghapus kategori. Pastikan tidak ada produk yang masih menggunakan kategori ini.';
      alert(msg);
    }
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
            Kategori Kue
          </h1>
          <p className="text-xs text-espresso/65 mt-1">
            Kelompokkan jenis kue agar pelanggan mudah memilih di katalog
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Kategori Baru</span>
        </button>
      </div>

      {/* State Loading / Kosong / Grid Kartu */}
      {isLoading ? (
        <div className="text-center py-12 text-xs text-espresso/60">
          Memuat data kategori...
        </div>
      ) : filteredCategories.length === 0 ? (
        <div className="bg-alabaster rounded-3xl p-6 sm:p-8 text-center border border-espresso/15 text-xs text-espresso/65">
          Belum ada kategori kue. Klik tombol <strong>Kategori Baru</strong> untuk menambahkan.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
          {filteredCategories.map((category) => {
            const itemCount =
              category.products_count ??
              products.filter(
                (p) => Number(p.category_id) === Number(category.id)
              ).length;
            const hasProduct = itemCount > 0;

            return (
              <div
                key={category.id}
                className="bg-alabaster rounded-3xl p-3.5 sm:p-4 border border-espresso/15 flex items-center gap-4 sm:gap-5 shadow-xs hover:shadow-md transition"
              >
                {/* Foto Kategori */}
                <div className="w-20 h-20 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-cream shrink-0 border border-espresso/10">
                  <img
                    src={
                      category.image ||
                      'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80'
                    }
                    alt={category.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Detail & Aksi */}
                <div className="flex-1 min-w-0 space-y-2.5 sm:space-y-3">
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso truncate">
                      {category.name}
                    </h3>
                    <p className="text-xs text-espresso/65 mt-0.5">
                      {itemCount} Produk Kue
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(category)}
                      className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full border border-espresso/20 text-xs font-medium text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={hasProduct}
                      onClick={() => handleDeleteCategory(category.id)}
                      title={
                        hasProduct
                          ? `Tidak bisa dihapus (${itemCount} produk masih menggunakan kategori ini)`
                          : 'Hapus Kategori'
                      }
                      className={`p-2 rounded-full border transition ${
                        hasProduct
                          ? 'border-espresso/10 text-espresso/25 cursor-not-allowed'
                          : 'border-espresso/15 text-espresso/55 hover:text-red-600 hover:border-red-300 cursor-pointer'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tambah / Edit Kategori */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <form
            onSubmit={handleSaveCategory}
            className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-4 sm:p-6 border border-espresso/15 shadow-2xl space-y-4 text-xs max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3 gap-2">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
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
                <label className="block font-semibold mb-1">Nama Kategori</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: Kue Ulang Tahun"
                  className="w-full px-3.5 py-2.5 sm:py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  URL Gambar Sampul{' '}
                  <span className="text-espresso/45 font-normal">(Opsional)</span>
                </label>
                <input
                  type="url"
                  value={formData.image}
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full px-3.5 py-2.5 sm:py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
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
                {isSubmitting ? 'Menyimpan...' : 'Simpan Kategori'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}