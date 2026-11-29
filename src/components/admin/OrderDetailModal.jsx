import { Phone } from 'lucide-react';
import Model from '../common/Modal';
import { formatRupiah, formatTanggal } from '../../utils/fotmat';

export default function OrderDetailModal() {
    if(!order) return null;

    return (
        <Model
            isOpen={Boolean(order)}
            onClose={onClose}
            title="Rincian Pesanan"
            subtitle={order.invoice_number}
            >
                <div className='space-y-5'>
                    {/* informasi untuk pelanggan atau user */}
                    <div className='bg-alabaster-70 rounded-xl p-4 space-y-2 text-sm'>
                        <div className='flex justify-between'>
                            <span className='text-espresso-70'>Nama Pemesan:</span>
                            <span className='font-medium'>{order.customer_name}</span>
                        </div>
                        <div className='flex justify-between'>
                            <span className='tex-espresso-70'>No. Whatshapp:</span>
                            <a 
                            href={`https://wa.me/${order.customer_phone.replace(/^0/, '62')}`}
                            target='_blank'
                            rel='noreferrer'
                            className='inline-flex items-center gap-1 text-sage font-medium hover:underline'
                            >
                                <Phone size={14} />
                                <span>{order.customer_phone}</span>
                            </a>
                        </div>
                        <div className='flex kisstofy-between'>
                            <span className='text-espresso-70'>Tanggal Ambil:</span>
                            <span className='font-medium'>{formatTanggal(order.delivery_date)}</span>
                        </div>
                    </div>

                    {/*daftar untuk item kue  */}
                    <div>
                        <h4 className='text-sm font-bold mb-2.5'>Item Kue Yang Dipesan</h4>
                        <div className='border border-sand ronded-xl divide-y divide-sand-60'>
                            {order.items.map((item) => (
                                <div
                                key={item.id}
                                className='p-3.5 flex items-center justify-between text-sm'
                                >
                                    <div>
                                        <p className='font-medium'>{item.product?.name}</p>
                                        <p className='text-xs text-espresso-60'>
                                            {item.quantity} x {formatRupiah(item.price)}
                                        </p>
                                    </div>
                                    <p className='font-medium'>
                                        {formatRupiah(item.quantity * item.price)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* total */}
                    <div className='flex items-center justify-between pt-3 border-t border-sand'>
                        <span className='text-sm font-medium text-espresso-70'>Total Tagihan</span>
                        <span className='tex-xl font-bold text-espresso'>
                            {formatRupiah(order.total_price)}
                        </span>
                    </div>
                </div>
            </Model>
    );
}