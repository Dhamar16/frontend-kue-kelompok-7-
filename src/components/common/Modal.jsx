import { X } from 'lucide-react';

export default function Model({ isOpen, onClose, title, subtitle, children}) {
    if (!isOpen) return null;

    return (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black-40 p-4'>
            <div className='bg-white border border-sand rounded-2xl w-full max-w-lg p-6 shadow-lg'>
                <div className='flex items-center justify-between pb-4 borber-b border-sand'>
                    <div>
                        {subtitle && (
                            <span className='text-xs font-mono text-espresso-60 block'>{subtitle}</span>
                        )}
                        <h3 className='text-xl font-serif font-bold text-espresso'>{title}</h3>
                    </div>
                    <button
                    onClick={onClose}
                    className='p-1.5 rounded-lg text-espresso-60 hover:bg-alabaster transition cursor-pointer'
                    >
                        <X size={20} />
                    </button>
                </div>
                <div className='mt-5'>{children}</div>
            </div>
        </div>
    );
}