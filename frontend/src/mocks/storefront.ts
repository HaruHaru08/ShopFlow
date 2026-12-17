export interface StorefrontVoucher {
  id: string;
  title: string;
  condition: string;
  expiry: string;
  tone: 'indigo' | 'coral' | 'emerald';
}

export interface StorefrontCategory {
  id: string;
  label: string;
  tone: 'indigo' | 'blue' | 'rose' | 'amber' | 'emerald' | 'violet' | 'sky' | 'orange';
  icon: 'shirt' | 'smartphone' | 'star' | 'home' | 'heart' | 'globe' | 'watch' | 'cup';
}

export interface StorefrontProduct {
  id: number;
  name: string;
  price: number;
  priceMax?: number;
  shopId: number;
  shopName: string;
  rating: number;
  reviewCount?: number;
  soldCount?: number;
  discountPercent?: number;
  outOfStock?: boolean;
  category: string;
  tone: 'sand' | 'slate' | 'lilac' | 'stone' | 'sky' | 'cream' | 'mint';
  icon: 'bottle' | 'earbuds' | 'lipstick' | 'fryer' | 'shoe' | 'watch' | 'shirt' | 'serum' | 'bag' | 'thermos';
}

export interface StorefrontShop {
  id: number;
  code: string;
  name: string;
  rating: number;
  productCount: number;
  tone: 'rose' | 'sky' | 'emerald' | 'amber' | 'indigo';
}

// TODO F18/F31: Thay bằng dữ liệu từ API GET /vouchers
export const MOCK_VOUCHERS: StorefrontVoucher[] = [
  {
    id: 'VOUCHER-10',
    title: 'Giảm 10% tối đa 50.000đ',
    condition: 'Đơn từ 200.000đ',
    expiry: '31/12/2026',
    tone: 'indigo',
  },
  {
    id: 'VOUCHER-30K',
    title: 'Giảm 30.000đ',
    condition: 'Đơn từ 300.000đ',
    expiry: '31/12/2026',
    tone: 'coral',
  },
  {
    id: 'FREESHIP-25K',
    title: 'Freeship tối đa 25.000đ',
    condition: 'Đơn từ 150.000đ',
    expiry: '31/12/2026',
    tone: 'emerald',
  },
];

// TODO F16: Thay bằng dữ liệu từ API GET /categories
export const MOCK_CATEGORIES: StorefrontCategory[] = [
  { id: 'thoi-trang', label: 'Thời trang', tone: 'indigo', icon: 'shirt' },
  { id: 'dien-tu', label: 'Điện tử', tone: 'blue', icon: 'smartphone' },
  { id: 'lam-dep', label: 'Làm đẹp', tone: 'rose', icon: 'star' },
  { id: 'nha-cua', label: 'Nhà cửa', tone: 'amber', icon: 'home' },
  { id: 'me-va-be', label: 'Mẹ & Bé', tone: 'emerald', icon: 'heart' },
  { id: 'the-thao', label: 'Thể thao', tone: 'violet', icon: 'globe' },
  { id: 'dong-ho', label: 'Đồng hồ', tone: 'sky', icon: 'watch' },
  { id: 'gia-dung', label: 'Gia dụng', tone: 'orange', icon: 'cup' },
];

// TODO F18: Thay bằng dữ liệu từ API GET /products
export const MOCK_PRODUCTS: StorefrontProduct[] = [
  {
    id: 1,
    name: 'Kem chống nắng nâng tông SPF50+ Lumina',
    price: 300000,
    shopId: 1,
    shopName: 'Lumina Beauty',
    rating: 4.9,
    reviewCount: 214,
    soldCount: 640,
    discountPercent: 15,
    category: 'lam-dep',
    tone: 'sand',
    icon: 'bottle',
  },
  {
    id: 2,
    name: 'Tai nghe Bluetooth chống ồn ANC Pro Gen 3',
    price: 890000,
    shopId: 2,
    shopName: 'TechZone VN',
    rating: 4.8,
    category: 'dien-tu',
    tone: 'slate',
    icon: 'earbuds',
  },
  {
    id: 3,
    name: 'Son lì mịn môi Velvet Matte #04 Đỏ đất',
    price: 240000,
    shopId: 1,
    shopName: 'Lumina Beauty',
    rating: 4.9,
    discountPercent: 20,
    category: 'lam-dep',
    tone: 'lilac',
    icon: 'lipstick',
  },
  {
    id: 4,
    name: 'Nồi chiên không dầu điện tử 6L cảm ứng',
    price: 1450000,
    shopId: 4,
    shopName: 'Gia Dụng An Tâm',
    rating: 4.7,
    category: 'gia-dung',
    tone: 'stone',
    icon: 'fryer',
  },
  {
    id: 5,
    name: 'Giày chạy bộ đế êm thoáng khí UltraRun',
    price: 520000,
    priceMax: 590000,
    shopId: 5,
    shopName: 'SportMax Store',
    rating: 4.8,
    category: 'the-thao',
    tone: 'sky',
    icon: 'shoe',
  },
  {
    id: 6,
    name: 'Đồng hồ thông minh FitWatch S2 màn AMOLED',
    price: 1250000,
    shopId: 2,
    shopName: 'TechZone VN',
    rating: 4.8,
    discountPercent: 10,
    category: 'dong-ho',
    tone: 'slate',
    icon: 'watch',
  },
  {
    id: 7,
    name: 'Áo thun unisex cotton 100% form rộng basic',
    price: 165000,
    shopId: 3,
    shopName: 'Mây Fashion',
    rating: 4.7,
    outOfStock: true,
    category: 'thoi-trang',
    tone: 'sand',
    icon: 'shirt',
  },
  {
    id: 8,
    name: 'Tinh chất Serum Vitamin C 15% sáng da mờ thâm',
    price: 229000,
    shopId: 1,
    shopName: 'Lumina Beauty',
    rating: 4.9,
    reviewCount: 128,
    soldCount: 640,
    category: 'lam-dep',
    tone: 'lilac',
    icon: 'serum',
  },
  {
    id: 9,
    name: 'Túi tote canvas dày dặn đựng vừa laptop 14"',
    price: 125000,
    priceMax: 145000,
    shopId: 3,
    shopName: 'Mây Fashion',
    rating: 4.8,
    category: 'thoi-trang',
    tone: 'sky',
    icon: 'bag',
  },
  {
    id: 10,
    name: 'Bình giữ nhiệt inox 304 dung tích 750ml',
    price: 195000,
    shopId: 4,
    shopName: 'Gia Dụng An Tâm',
    rating: 4.9,
    category: 'gia-dung',
    tone: 'cream',
    icon: 'thermos',
  },
  {
    id: 11,
    name: 'Bàn phím cơ không dây 75% silent switch',
    price: 1190000,
    shopId: 2,
    shopName: 'TechZone VN',
    rating: 4.9,
    category: 'dien-tu',
    tone: 'slate',
    icon: 'earbuds',
  },
  {
    id: 12,
    name: 'Áo khoác gió thể thao chống nước nhẹ',
    price: 340000,
    shopId: 5,
    shopName: 'SportMax Store',
    rating: 4.7,
    discountPercent: 15,
    category: 'the-thao',
    tone: 'mint',
    icon: 'shirt',
  },
];

// TODO F18: Thay bằng dữ liệu từ API GET /shops?featured=true
export const MOCK_FEATURED_SHOPS: StorefrontShop[] = [
  { id: 1, code: 'LB', name: 'Lumina Beauty', rating: 4.9, productCount: 42, tone: 'rose' },
  { id: 2, code: 'TZ', name: 'TechZone VN', rating: 4.8, productCount: 86, tone: 'sky' },
  { id: 3, code: 'MF', name: 'Mây Fashion', rating: 4.8, productCount: 124, tone: 'emerald' },
  { id: 4, code: 'GA', name: 'Gia Dụng An Tâm', rating: 4.7, productCount: 58, tone: 'amber' },
  { id: 5, code: 'SM', name: 'SportMax Store', rating: 4.8, productCount: 73, tone: 'indigo' },
];
