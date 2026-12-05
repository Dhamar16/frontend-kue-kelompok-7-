import { useState, useEffect } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import Modal from '../common/Modal';

export default function ProductFormModal({
  isOpen,
  onClose,
  onSave,
  editingProduct,
  categories = [],
}) {
  const [formData, setFormData] = useState({
    name: '',
    category_id: '',
    price: '',
    description: '',
    is_available: true,
    image: null,
    imagePreview: '',
  });

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name || '',
        category_id: editingProduct.category_id || categories[0]?.id || '',
        price: editingProduct.price || '',
        description: editingProduct.description || '',
        is_available:
          editingProduct.status !== undefined
            ? editingProduct.status === 'tersedia'
            : Boolean(editingProduct.is_available),
        image: null,
        imagePreview: editingProduct.image || '',
      });
    } else {
      setFormData({
        name: '',
        category_id: categories[0]?.id || '',
        price: '',
        description: '',
        is_available: true,
        image: null,
        imagePreview: '',
      });
    }
  }, [editingProduct, categories, isOpen]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
        imagePreview: URL.createObjectURL(file),
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalCategoryId = formData.category_id || categories[0]?.id;
    if (!finalCategoryId) {
      alert('Kategori belum tersedia. Silakan buat kategori terlebih dahulu.');
      return;
    }

    onSave({
      ...formData,
      category_id: finalCategoryId,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingProduct ? 'Edit Data Kue' : 'Tambah Kue Baru'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Nama Kue</label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Contoh: Nastar Wisman Premium"
            className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster/50 focus:outline-none focus:border-espresso"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Kategori</label>
            <select
              required
              value={formData.category_id}
              onChange={(e) =>
                setFormData({ ...formData, category_id: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster/50 focus:outline-none focus:border-espresso"
            >
              {categories.length === 0 ? (
                <option value="">Memuat kategori...</option>
              ) : (
                categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Harga (Rp)</label>
            <input
              type="number"
              required
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="35000"
              className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster/50 focus:outline-none focus:border-espresso"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Foto Kue</label>
          <div className="flex items-center gap-4">
            {formData.imagePreview ? (
              <img
                src={formData.imagePreview}
                alt="Preview"
                className="w-16 h-16 rounded-xl object-cover border border-sand"
              />
            ) : (
              <div className="w-16 h-16 rounded-xl border border-dashed border-sand bg-alabaster flex items-center justify-center text-espresso/40">
                <ImageIcon size={22} />
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="text-sm text-espresso/70 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-medium file:bg-sand/70 file:text-espresso hover:file:bg-sand cursor-pointer"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Deskripsi Singkat
          </label>
          <textarea
            rows="2"
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            placeholder="Jelaskan rasa, tekstur, atau varian kue..."
            className="w-full px-4 py-2.5 rounded-xl border border-sand bg-alabaster/50 focus:outline-none focus:border-espresso"
          />
        </div>

        <div className="flex items-center gap-2.5 pt-1">
          <input
            id="is_available"
            type="checkbox"
            checked={formData.is_available}
            onChange={(e) =>
              setFormData({ ...formData, is_available: e.target.checked })
            }
            className="w-4 h-4 accent-espresso rounded cursor-pointer"
          />
          <label htmlFor="is_available" className="text-sm font-medium cursor-pointer">
            Kue tersedia untuk dipesan
          </label>
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-sand">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-sand text-sm font-medium hover:bg-alabaster transition cursor-pointer"
          >
            Batal
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-espresso text-alabaster text-sm font-medium hover:opacity-90 transition cursor-pointer"
          >
            Simpan Kue
          </button>
        </div>
      </form>
    </Modal>
  );
}