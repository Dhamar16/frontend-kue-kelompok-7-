import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatRupiah, formatTanggal } from '../../utils/fotmat';
import StatusBadge from '../common/StatusBadge';

export default function RecentOrders({ orders }) {
    return(
        <div className='bg-white border border-sand rounded-2xl p-6'>
            <div className='flex items-center justify-between mb-4'>
                <h3 className='text-xl font-serif font-bold text-espresso'>Pesanan Terbaru</h3>
                <Link
                to='/admin/orders'
                className='inline-flex items-center gap-1 text-sm font-medium text-espresso-70 hover:text-espresso transition'
                >
                    <span>Lihat Semua</span>
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className='overflow-x-auto'>
                <table className='w-full text-left border-collapse'>
                    <thead>
                        <tr className='border-b border-sand text-sm text-espresso-70'>
                            <th className='py-3 px-4'>No. invoice</th>
                            <th className='py-3 px-4'>Pelanggan</th>
                            <th className='py-3 px-4'>Tanggal Ambil</th>
                            <th className='py-3 px-4'>Total</th>
                            <th className='py-3 px-4'>Status</th>
                        </tr>
                    </thead>
                    <tbody className='divide-y divide-sand-60 text-sm'>
                        {orders.lenght === 0 ? (
                            <tr>
                                <td colSpan="5" className='py-8 text-center text-espresso-60'>
                                    Belum ada pesanan masuk.
                                </td>
                            </tr>
                        ) : (
                            orders.map((order) => (
                                <tr key={order.id} className='hover:bg-alabaster-50'>
                                    <td className='py-3.5 px-4 font-medium font-mono text-xs'>
                                        {order.invoice_number}
                                    </td>
                                    <td className='py-3.5 px-4'>{order.customer_name}</td>
                                    <td className='py-3.5 px-4'>{formatTanggal(order.delivery_date)}</td>
                                    <td className='py-3.5 px-4'>{formatRupiah(order.total_price)}</td>
                                    <td className='py-3.5 px-4'>
                                        <StatusBadge status={order.status} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}