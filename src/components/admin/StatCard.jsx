export default function StatCard ({ title, value, badgeText, badgeVatiant = 'default' }) {
    const badgeColor = {
        warning: 'badge-amber-100 text-amber-800',
        success: 'bg-sage-20 text-sage',
        default: 'bg-sand text-espresso',
    };

    return (
        <div className="bg-white border border-sand rounded-2xl p-6">
            <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-espresso-70">{title}</span>
                <span
                className={`px-2.5 py-1 rounded-full text-xs font-medium ${badgeColor[badgeVatiant]}`}
                >
                    {badgeText}
                </span>
            </div>
            <p className="text-3xl font-bold mt-4 text-espresso">{value}</p>
        </div>
    );
}