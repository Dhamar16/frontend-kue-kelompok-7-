import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { dummyCategories, dummyProducts } from '../../data/dummyData';

export default function CategoryPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '', image: '' });

  useEffect(() => {
    const savedCategories = JSON.parse(localStorage.getItem('categories') || 'null');
    const savedProducts = JSON.parse(localStorage.getItem('products') || 'null');
    setCategories(savedCategories || dummyCategories);
    setProducts(savedProducts || dummyProducts);
  }, []);

  const syncCategories = (updatedList) => {
    setCategories(updatedList);
    localStorage.setItem('categories', JSON.stringify(updatedList));
  };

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

  const handleSaveCategory = (e) => {
    e.preventDefault();
    if (editingCategory) {
      const updated = categories.map((c) =>
        c.id === editingCategory.id ? { ...c, ...formData } : c
      );
      syncCategories(updated);
    } else {
      const newCat = {
        id: Date.now(),
        name: formData.name,
        image:
          formData.image ||
          'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80',
      };
      syncCategories([...categories, newCat]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteCategory = (id) => {
    if (!window.confirm('Hapus kategori ini?')) return;
    syncCategories(categories.filter((c) => c.id !== id));
  };

  const filteredCategories = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-espresso">
            Kategori Kue
          </h1>
          <p className="text-xs text-espresso/65 mt-1">
            Kelompokkan jenis kue agar pelanggan mudah memilih di katalog
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Kategori Baru</span>
        </button>
      </div>

      {/* Grid Kartu Kategori */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredCategories.map((category) => {
          const itemCount = products.filter(
            (p) => Number(p.category_id) === Number(category.id)
          ).length;

          return (
            <div
              key={category.id}
              className="bg-alabaster rounded-3xl p-4 border border-espresso/15 flex items-center gap-5 shadow-xs hover:shadow-md transition"
            >
              {/* Foto Kategori */}
              <div className="w-28 h-28 rounded-2xl overflow-hidden bg-cream shrink-0 border border-espresso/10">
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
              <div className="flex-1 min-w-0 space-y-3">
                <div>
                  <h3 className="font-serif text-xl font-bold text-espresso truncate">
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
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-espresso/20 text-xs font-medium text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(category.id)}
                    title="Hapus Kategori"
                    className="p-2 rounded-full border border-espresso/15 text-espresso/55 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Tambah / Edit Kategori */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <form
            onSubmit={handleSaveCategory}
            className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-espresso">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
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
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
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
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-full border border-espresso/20 text-espresso hover:bg-cream cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-espresso text-cream font-semibold hover:bg-mauve transition cursor-pointer"
              >
                Simpan Kategori
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}