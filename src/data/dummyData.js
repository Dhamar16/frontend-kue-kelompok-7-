import { Smartphone, ShoppingBag, EyeOff, Bell} from "lucide-react";

export const dummyCategories = [
  { id: 1, name: 'Kue Basah', slug: 'kue-basah' },
  { id: 2, name: 'Kue Kering', slug: 'kue-kering' },
  { id: 3, name: 'Jajanan Pasar', slug: 'jajanan-pasar' },
];

export const dummyProducts = [
  {
    id: 1,
    category_id: 1,
    category: { name: 'Kue Basah' },
    name: 'Lapis Legit Klasik',
    price: 35000,
    is_available: true,
    image: 'https://placehold.co/100x100/E8DFD3/3E2723?text=Lapis',
  },
  {
    id: 2,
    category_id: 3,
    category: { name: 'Jajanan Pasar' },
    name: 'Risoles Ragout Ayam',
    price: 20000,
    is_available: true,
    image: 'https://placehold.co/100x100/E8DFD3/3E2723?text=Risoles',
  },
];

export const dummyOrders = [
  {
    id: 1,
    invoice_number: 'INV-20261120-A8F2',
    customer_name: 'Amalia S.',
    customer_phone: '081234567890',
    delivery_date: '2026-11-22',
    total_price: 70000,
    status: 'diproses',
    items: [{ id: 1, product: { name: 'Lapis Legit Klasik' }, quantity: 2, price: 35000 }],
  },
  {
    id: 2,
    invoice_number: 'INV-20261120-B1C9',
    customer_name: 'Budi H.',
    customer_phone: '085712345678',
    delivery_date: '2026-11-23',
    total_price: 40000,
    status: 'pending',
    items: [{ id: 2, product: { name: 'Risoles Ragout Ayam' }, quantity: 2, price: 20000 }],
  },
];

export const landingCategories = [
  'Semua', 
  'Kue Basah',
  'Kue Kering',
  'Jajanan Pasar',
];

export const landingProducts = [
  {
    id: 1,
    name: 'Kue Lapis Legit',
    category: 'Kue Basah',
    price: 25000,
    image: null,
  },
  {
    id: 2,
    name: 'Nastar Nanas Spesial',
    category: 'Kue Kering',
    price: 65000,
    image: null,
  },
  {
    id: 3,
    name: 'Klepon Gula Merah',
    category: 'Jajanan Pasar',
    price: 15000,
    image: null,
  },
  {
    id: 4,
    name: 'Bolu Kukus Pandan',
    category: 'Kue Basah',
    price: 20000,
    image: null,
  },
  {
    id: 5,
    name: 'Kastengel Keju Edam',
    category: 'Kue Kering',
    price: 70000,
    image: null,
  },
  {
    id: 6,
    name: 'Lemper Ayam Bakar',
    category: 'Jajanan Pasar',
    price: 18000,
    image: null,
  },
];

export const Features = [
  {
    icon: Smartphone,
    title: 'Pesan Tanpa Antre',
    desc: 'Pilih dan pesan dari HP, tidak perlu menunggu ditoko',
  },
  {
    icon: ShoppingBag,
    title: 'Ambil atau diantar',
    desc: 'Mau mampir ke toko atau diantar kerumah tinggal checkout',
  },
  {
    icon: EyeOff,
    title: 'Pantau Pesanan',
    desc: 'Lihat pesananmu sudah sampai mana, dari ditemrima sampai siap diambil'
  },
  {
    icon: Bell,
    title: 'Dikabari Otomatis',
    desc: 'Setiap status pesanan berubah kamu bisa langsung tahu.'
  }
];