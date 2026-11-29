export default function StatusBadge({ status }) {
    const styles = {
        pending: 'bg-amber-100 text-amber-800',
        diproses: 'bg-blue-100 text-blue-100',
        selesai: 'bg-sage-20 text-sage',
        dibatalkan: 'bg-red-100 text-red-100',
    };

    return (
        <span
        className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${
            styles[status] || 'bg-sand text-espresso'
        }`}>
            {status}
        </span>
    )
}