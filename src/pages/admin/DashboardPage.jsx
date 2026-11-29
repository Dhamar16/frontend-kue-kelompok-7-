import { dummyOrders } from "../../data/dummyData";
import { formatRupiah } from "../../utils/fotmat";
import StatCard from '../../components/admin/StatCard';
import RecentOrders from "../../components/admin/RecentOrders";

export default function DashboardPage() {
    return (
        <div className="space-y-8">
            <div>
                <h2 className="text-3xl font-serif font-bold text-espresso">Ringkasan Usaha</h2>
                <p className="text-sm text-espresso-70 mt-1">
                    Pantau pesanan masuk dan jadwal produksi kue
                </p>
            </div>

            {/* 3 Kartu Statistik */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard
                title='Pesanan Baru'
                value='4'
                badgeText='Pending'
                badgeVatiant="warning"
                />
                <StatCard
                title='Pendapatan Bulan'
                value={formatRupiah(1420000)}
                badgeText='Selesai'
                badgeVatiant="success"
                />
                <StatCard
                title='Total Pesanan Selesai'
                value='28'
                badgeText='Bulan Ini'
                badgeVatiant="default"
                />
            </div>

            <RecentOrders orders={dummyOrders}/>
        </div>
    )
}