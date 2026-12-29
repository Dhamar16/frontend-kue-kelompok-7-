import { Phone } from 'lucide-react';
import Modal from '../common/Modal';
import { formatRupiah, formatTanggal } from '../../utils/fotmat';

export default function OrderDetailModal({ order, onClose }) {
  if (!order) return null;

  const customerName = order.user?.name || order.customer_name || '-';
  const customerPhone = order.user?.phone || order.customer_phone || '';
  const whatsappNumber = customerPhone.replace(/^0/, '62');
  const invoiceCode = order.invoice_code || order.invoice_number || '-';
  const pickupDate = order.pickup_date || order.delivery_date;

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      title="Rincian Pesanan"
      subtitle={invoiceCode}
    >
      <div className="space-y-5">
        {/* Informasi pelanggan */}
        <div className="bg-alabaster/70 rounded-xl p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-espresso/70">Nama Pemesan:</span>
            <span className="font-medium">{customerName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-espresso/70">No. WhatsApp:</span>
            {customerPhone ? (
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sage font-medium hover:underline"
              >
                <Phone size={14} />
                <span>{customerPhone}</span>
              </a>
            ) : (
              <span className="text-espresso/60">-</span>
            )}
          </div>
          <div className="flex justify-between">
            <span className="text-espresso/70">Tanggal Ambil:</span>
            <span className="font-medium">
              {pickupDate ? formatTanggal(pickupDate) : '-'}
            </span>
          </div>
        </div>

        {/* Daftar item kue */}
        <div>
          <h4 className="text-sm font-bold mb-2.5">Item Kue yang Dipesan</h4>
          <div className="border border-sand rounded-xl divide-y divide-sand/60">
            {(order.items || []).map((item, idx) => {
              const unitPrice = Number(item.product?.price ?? item.price ?? 0);
              const subtotal = Number(
                item.subtotal ?? unitPrice * Number(item.quantity || 0)
              );

              return (
                <div
                  key={item.id ?? idx}
                  className="p-3.5 flex items-center justify-between text-sm"
                >
                  <div>
                    <p className="font-medium">
                      {item.product?.name || 'Kue Pilihan'}
                    </p>
                    <p className="text-xs text-espresso/60">
                      {item.quantity} x {formatRupiah(unitPrice)}
                    </p>
                  </div>
                  <p className="font-medium">{formatRupiah(subtotal)}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Total */}
        <div className="flex items-center justify-between pt-3 border-t border-sand">
          <span className="text-sm font-medium text-espresso/70">
            Total Tagihan
          </span>
          <span className="text-xl font-bold text-espresso">
            {formatRupiah(order.total_price)}
          </span>
        </div>
      </div>
    </Modal>
  );
}