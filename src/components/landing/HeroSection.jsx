export default function HeroSection() {
    return (
        <section id="beranda" className="bg-mauve text-cream py-16 md:py-24">
            <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
                <div className="md:col-span-7 space-y-6">
                    <h1 className="font-serif text-4xl sm:text5xl md:text-6xl font-bold leading-tight">
                        Life is Better <br />
                        <span className="italic font-normal">With Something</span> <br />
                        <span className="italic font-normal">Sweet.</span>
                    </h1>

                    <p className="text-sm md:text-base text-cream-90 max-w-md leading-relaxed">
                        Fresh dari oven setiap pagi. Dibuat dengan bahan pilihan dan siap menemani harimu.
                        Pesan sekarang dan nikmati selagi masih hangat.
                    </p>

                    <div>
                        <a 
                        href="#menu"
                        className="inline-block px-7 py-2.5 rounded-full bg-cream text-espresso text-xs font-semibold hover:bg-white transition shadow-sm"
                        >
                            Lihat Menu
                        </a>
                    </div>
                </div>

                <div className="md:col-span-5 flex justify-center md:justify-end">
                    <div className="w-full max-w-sm aspect-square rounded-2xl border border-cream-40 p-3 bg-mauve-50">
                        <div className="w-full h-full rounded-xl overflow-hidden bg-espresso-20 flex items-center justify-center">
                            <img
                                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80"
                                alt="Aneka Kue"
                                className="w-full h-full object-cover"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}