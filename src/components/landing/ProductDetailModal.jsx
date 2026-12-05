import { useState, useEffect } from 'react';
import { X, Plus, Minus, ShoppingBag, Tag, Sparkles } from 'lucide-react';

export default function ProductDetailModal({
  product,
  categoryName,
  imageUrl,
  onClose,
  onAddToCart,
}) {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setQuantity(1);
  }, [product]);

  if (!product) return null;

  const isAvailable = product.status === 'tersedia';
  const safeQty = Math.max(1, Number(quantity) || 1);
  const subtotal = Number(product.price || 0) * safeQty;

  const handleQtyInputChange = (e) => {
    const val = e.target.value;
    if (val === '') {
      setQuantity('');
      return;
    }
    const parsed = parseInt(val, 10);
    if (!Number.isNaN(parsed)) {
      setQuantity(Math.min(1000, Math.max(1, parsed)));
    }
  };

  const handleConfirmAdd = () => {
    if (!isAvailable) return;
    for (let i = 0; i < safeQty; i++) {
      onAddToCart({
        ...product,
        image: imageUrl,
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-espresso/50 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-2xl bg-alabaster rounded-3xl overflow-hidden border border-espresso/15 shadow-2xl grid grid-cols-1 md:grid-cols-2 max-h-[90vh]">
        {/* Kolom Kiri: Foto Produk */}
        <div className="relative bg-mauve h-64 md:h-full min-h-[260px]">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className={`w-full h-full object-cover ${
                !isAvailable ? 'grayscale opacity-70' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-cream/75 text-xs p-6 text-center">
              Foto {product.name}
            </div>
          )}

          <span
            className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-bold shadow-xs ${
              isAvailable
                ? 'bg-cream/95 text-espresso'
                : 'bg-espresso/90 text-cream'
            }`}
          >
            {isAvailable ? 'Tersedia • Fresh Made' : 'Stok Habis'}
          </span>
        </div>

        {/* Kolom Kanan: Penjelasan & Aksi */}
        <div className="p-6 flex flex-col justify-between overflow-y-auto space-y-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cream border border-espresso/15 text-[11px] font-medium text-mauve">
                <Tag className="w-3 h-3" />
                {categoryName || 'Menu Pilihan'}
              </span>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="font-serif text-2xl font-bold text-espresso leading-snug">
                {product.name}
              </h3>
              <p className="text-base font-bold text-mauve mt-1">
                IDR {Number(product.price).toLocaleString('id-ID')}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-cream/80 border border-espresso/10 space-y-1.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-espresso/60 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-mauve" /> Tentang Kue Ini
              </p>
              <p className="text-xs text-espresso/85 leading-relaxed whitespace-pre-line">
                {product.description?.trim()
                  ? product.description
                  : 'Dibuat secara homemade dengan bahan-bahan premium pilihan tanpa pengawet, dipanggang fresh sesuai pesanan untuk menjaga kelembutan tekstur dan cita rasa autentik.'}
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-espresso/15 space-y-3">
            {isAvailable && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-espresso/75">
                  Jumlah Pesanan
                </span>
                <div className="flex items-center gap-2 bg-cream px-2.5 py-1 rounded-full border border-espresso/15">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, safeQty - 1))}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-espresso hover:bg-mauve hover:text-cream transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={quantity}
                    onChange={handleQtyInputChange}
                    onBlur={() => {
                      if (!quantity || Number(quantity) < 1) setQuantity(1);
                    }}
                    className="w-12 text-center text-xs font-bold text-espresso bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                  />
                  <button
                    type="button"
                    onClick={() => setQuantity(safeQty + 1)}
                    className="w-6 h-6 rounded-full flex items-center justify-center text-espresso hover:bg-mauve hover:text-cream transition cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={!isAvailable}
              onClick={handleConfirmAdd}
              className={`w-full py-3 px-5 rounded-full text-xs font-semibold flex items-center justify-center gap-2 transition ${
                isAvailable
                  ? 'bg-mauve text-cream hover:bg-espresso cursor-pointer shadow-xs'
                  : 'bg-espresso/20 text-espresso/45 cursor-not-allowed'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {isAvailable
                  ? `Tambah ke Keranjang • IDR ${subtotal.toLocaleString('id-ID')}`
                  : 'Stok Sedang Habis'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}