import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Plus, Pencil, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { dummyProducts, dummyCategories } from '../../data/dummyData';

export default function ProductPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('semua');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    category_id: 1,
    price: '',
    description: '',
    image: '',
    is_available: true,
  });

  useEffect(() => {
    const savedProducts = JSON.parse(localStorage.getItem('products') || 'null');
    const savedCategories = JSON.parse(localStorage.getItem('categories') || 'null');
    setProducts(savedProducts || dummyProducts);
    setCategories(savedCategories || dummyCategories);
  }, []);

  const syncProducts = (updatedList) => {
    setProducts(updatedList);
    localStorage.setItem('products', JSON.stringify(updatedList));
  };

  const handleToggleAvailable = (id) => {
    const updated = products.map((item) =>
      item.id === id ? { ...item, is_available: !item.is_available } : item
    );
    syncProducts(updated);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      category_id: categories[0]?.id || 1,
      price: '',
      description: '',
      image: '',
      is_available: true,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      category_id: product.category_id,
      price: product.price,
      description: product.description || '',
      image: product.image || '',
      is_available: product.is_available,
    });
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const selectedCat = categories.find(
      (c) => Number(c.id) === Number(formData.category_id)
    );

    if (editingProduct) {
      const updated = products.map((p) =>
        p.id === editingProduct.id
          ? {
              ...p,
              ...formData,
              category_id: Number(formData.category_id),
              category: { name: selectedCat?.name || 'Kue' },
              price: Number(formData.price),
            }
          : p
      );
      syncProducts(updated);
    } else {
      const newProduct = {
        id: Date.now(),
        ...formData,
        category_id: Number(formData.category_id),
        category: { name: selectedCat?.name || 'Kue' },
        price: Number(formData.price),
        image:
          formData.image ||
          'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=600&q=80',
      };
      syncProducts([newProduct, ...products]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteProduct = (id) => {
    if (!window.confirm('Yakin ingin menghapus kue ini dari daftar?')) return;
    syncProducts(products.filter((p) => p.id !== id));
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
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-espresso">
            Daftar Kue
          </h1>
          <p className="text-xs text-espresso/65 mt-1">
            Atur katalog kue, harga, foto, dan ketersediaan stok harian
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kue Baru</span>
        </button>
      </div>

      {/* Tab Filter Kategori */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setActiveCategory('semua')}
          className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border ${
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
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border ${
              Number(activeCategory) === Number(cat.id)
                ? 'bg-mauve text-cream border-mauve font-semibold'
                : 'bg-alabaster text-espresso/80 border-espresso/15 hover:border-mauve'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid Kartu Produk */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredProducts.map((product) => (
          <div
            key={product.id}
            className="bg-alabaster rounded-3xl overflow-hidden border border-espresso/15 flex flex-col justify-between shadow-xs hover:shadow-md transition"
          >
            {/* Gambar Kue + Badge Status */}
            <div className="relative h-44 bg-cream overflow-hidden">
              <img
                src={product.image}
                alt={product.name}
                className={`w-full h-full object-cover transition duration-300 ${
                  !product.is_available ? 'grayscale opacity-60' : ''
                }`}
              />
              <span
                className={`absolute top-3 right-3 px-3 py-1 rounded-full text-[10px] font-bold shadow-xs ${
                  product.is_available
                    ? 'bg-sage text-white'
                    : 'bg-espresso/80 text-cream'
                }`}
              >
                {product.is_available ? 'Tersedia' : 'Habis'}
              </span>
            </div>

            {/* Info Produk */}
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-mauve">
                  {product.category?.name || 'Kue Rumahan'}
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
                    className="p-1.5 rounded-full border border-espresso/15 text-espresso/50 hover:text-red-600 hover:border-red-300 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Toggle Switch */}
                <button
                  type="button"
                  onClick={() => handleToggleAvailable(product.id)}
                  title={
                    product.is_available
                      ? 'Tandai Stok Habis'
                      : 'Aktifkan Kembali'
                  }
                  className={`w-10 h-5.5 rounded-full p-0.5 transition-colors cursor-pointer ${
                    product.is_available ? 'bg-sage' : 'bg-espresso/25'
                  }`}
                >
                  <div
                    className={`w-4.5 h-4.5 rounded-full bg-white shadow-xs transition-transform ${
                      product.is_available ? 'translate-x-4.5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Tambah / Edit Kue */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-espresso">
                {editingProduct ? 'Edit Data Kue' : 'Tambah Kue Baru'}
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
                <label className="block font-semibold mb-1">Nama Kue</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Contoh: Nastar Keju Wisman"
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Kategori</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) =>
                      setFormData({ ...formData, category_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) =>
                      setFormData({ ...formData, price: e.target.value })
                    }
                    placeholder="75000"
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">
                  URL Gambar Kue{' '}
                  <span className="text-espresso/45 font-normal">(Opsional)</span>
                </label>
                <div className="relative">
                  <ImageIcon className="w-3.5 h-3.5 text-espresso/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    placeholder="https://..."
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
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
                Simpan Kue
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}