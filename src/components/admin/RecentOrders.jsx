import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MoreVertical } from 'lucide-react';
import { formatRupiah, formatTanggal } from '../../utils/fotmat';

export default function RecentOrders({ orders = [], onChangeStatus }) {
  const [openMenuId, setOpenMenuId] = useState(null);

  const renderStatusPill = (status) => {
    switch (status) {
      case 'selesai':
        return (
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-emerald-200/80 text-emerald-900">
            Selesai
          </span>
        );
      case 'diproses':
        return (
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-sky-200/80 text-sky-900">
            Diproses
          </span>
        );
      case 'batal':
        return (
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-rose-200/80 text-rose-900">
            Batal
          </span>
        );
      default:
        return (
          <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold bg-amber-200/80 text-amber-900">
            Menunggu
          </span>
        );
    }
  };

  const statusOptions = [
    { value: 'menunggu', label: 'Menunggu', dot: 'bg-amber-500' },
    { value: 'diproses', label: 'Diproses', dot: 'bg-sky-500' },
    { value: 'selesai', label: 'Selesai', dot: 'bg-emerald-500' },
    { value: 'batal', label: 'Batal', dot: 'bg-rose-500' },
  ];

  return (
    <div className="bg-cream/60 border border-espresso/20 rounded-3xl p-6 sm:p-7">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-2xl font-serif font-bold text-espresso">
          Pesanan Terbaru
        </h3>
        <Link
          to="/admin/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-mauve hover:text-espresso transition"
        >
          <span>Lihat Semua</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <div className="overflow-x-auto pb-16 -mb-16">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-espresso/15 font-serif text-base text-espresso">
              <th className="py-3 px-4 font-semibold">No. invoice</th>
              <th className="py-3 px-4 font-semibold">Pelanggan</th>
              <th className="py-3 px-4 font-semibold">Tanggal Ambil</th>
              <th className="py-3 px-4 font-semibold">Total</th>
              <th className="py-3 px-4 font-semibold text-center">Status</th>
              <th className="py-3 px-4 font-semibold text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-espresso/15 text-xs sm:text-sm">
            {orders.length === 0 ? (
              <tr>
                <td colSpan="6" className="py-8 text-center text-espresso/60">
                  Belum ada pesanan masuk.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-white/50 transition">
                  <td className="py-4 px-4 font-serif font-medium text-espresso">
                    {order.invoice_number}
                  </td>
                  <td className="py-4 px-4 font-serif uppercase tracking-wide text-espresso/90">
                    {order.customer_name}
                  </td>
                  <td className="py-4 px-4 font-serif text-espresso/85">
                    {formatTanggal(order.delivery_date)}
                  </td>
                  <td className="py-4 px-4 font-serif font-medium text-espresso">
                    {formatRupiah(order.total_price)}
                  </td>
                  <td className="py-4 px-4 text-center">
                    {renderStatusPill(order.status)}
                  </td>
                  <td className="py-4 px-4 text-center relative">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId(openMenuId === order.id ? null : order.id)
                      }
                      title="Ubah Status Pesanan"
                      className="w-8 h-8 rounded-full bg-amber-200/70 hover:bg-amber-300/80 text-espresso inline-flex items-center justify-center transition cursor-pointer"
                    >
                      <MoreVertical size={15} />
                    </button>

                    {/* Dropdown 4 Pilihan Status */}
                    {openMenuId === order.id && (
                      <>
                        <div
                          onClick={() => setOpenMenuId(null)}
                          className="fixed inset-0 z-20"
                        />
                        <div className="absolute right-8 top-12 z-30 w-36 bg-white rounded-2xl shadow-lg border border-espresso/15 py-1.5 text-left">
                          <p className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-espresso/45">
                            Ubah Status
                          </p>
                          {statusOptions.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setOpenMenuId(null);
                                if (onChangeStatus && opt.value !== order.status) {
                                  onChangeStatus(order.id, opt.value);
                                }
                              }}
                              className={`w-full px-3 py-2 text-xs flex items-center gap-2 hover:bg-cream transition cursor-pointer ${
                                order.status === opt.value
                                  ? 'font-bold text-espresso bg-cream/60'
                                  : 'text-espresso/80'
                              }`}
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${opt.dot}`}
                              />
                              <span>{opt.label}</span>
                            </button>
                          ))}
                        </div>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}