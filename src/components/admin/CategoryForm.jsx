import { Dice1, Plus, X } from 'lucide-react'

export default function CategoryForm({ name, setName, editingId, onSubmit, onCancelEdit }) {
    return (
        <div className='bg-white border border-sand rounded-2xl p-6'>
            <h3 className='text-lg font-serif font-bold mb-4'>
                {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </h3>

            <form onSubmit={onSubmit} className='space-y-4'>
                <div>
                    <label className='block text-sm font-medium mb-1.5'>Nama Kategori</label>
                    <input 
                    type="text" 
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='Contoh: Kue Ulang Tahun'
                    className='w-full px-4 py2.5 rounded-xl border border-sand bg-alabaster-50 focus:outline-none focus:border-espresso'
                    />
                </div>

                <div className='flex gap-2'>
                    <button
                    type='submit'
                    className='flex-1 flex items-center justify-ecnter gap-2 py-2.5 px-4 rounded-xl bg-espresso text-alabaster text-sm font-medium hover:opacity-90 transition cursor-pointer'
                    >
                        <Plus size={18} />
                        <span>{editingId ? 'Simpan Perubahan' : 'Tambah Kategori'}</span>
                    </button>

                    {editingId && (
                        <button
                        type='button'
                        onClick={onCancelEdit}
                        className='p-2.5 rounded-xl border border-sand text-espresso hover:bg-alabaster transition cursor-pointer'
                        title='Batal Edit'
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
            </form>
        </div>
    )
}