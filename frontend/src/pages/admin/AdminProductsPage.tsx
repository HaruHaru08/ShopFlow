import { useState, useEffect, useRef } from 'react';
import './AdminProductsPage.css';

type ViewMode = 'table' | 'grid';
type ProductStatus = 'all' | 'active' | 'reported' | 'hidden';

interface Product {
  id: number;
  name: string;
  thumbnail: string;
  shopId: number;
  shopName: string;
  shopAvatar: string;
  category: string;
  price: number;
  originalPrice?: number;
  reportCount: number;
  status: 'active' | 'hidden' | 'pending' | 'reported';
  createdAt: string;
  skuCount: number;
  totalStock: number;
  soldCount: number;
  rating: number;
  reviewCount: number;
}

const MOCK_PRODUCTS: Product[] = [
  { id: 1, name: 'Tai nghe Bluetooth Sony WH-1000XM5', thumbnail: '🎧', shopId: 1, shopName: 'TechZone VN', shopAvatar: 'TZ', category: 'Điện tử', price: 7990000, originalPrice: 8990000, reportCount: 12, status: 'reported', createdAt: '2024-01-15', skuCount: 3, totalStock: 45, soldCount: 234, rating: 4.8, reviewCount: 156 },
  { id: 2, name: 'Serum Vitamin C 30ml - Lumina Beauty', thumbnail: '💧', shopId: 2, shopName: 'Lumina Beauty', shopAvatar: 'LB', category: 'Làm đẹp', price: 450000, originalPrice: 550000, reportCount: 3, status: 'active', createdAt: '2024-01-10', skuCount: 1, totalStock: 200, soldCount: 890, rating: 4.6, reviewCount: 342 },
  { id: 3, name: 'Bộ nồi đáy đúc 3 món Sunhouse', thumbnail: '🍲', shopId: 3, shopName: 'Gia Dụng Xanh Official', shopAvatar: 'GD', category: 'Nhà cửa & Đời sống', price: 1290000, reportCount: 0, status: 'active', createdAt: '2024-01-08', skuCount: 1, totalStock: 50, soldCount: 67, rating: 4.9, reviewCount: 89 },
  { id: 4, name: 'Áo thun nam Basic cotton 100%', thumbnail: '👕', shopId: 4, shopName: 'Fashion Hub', shopAvatar: 'FH', category: 'Thời trang', price: 199000, originalPrice: 299000, reportCount: 8, status: 'reported', createdAt: '2024-01-12', skuCount: 6, totalStock: 300, soldCount: 1200, rating: 4.3, reviewCount: 234 },
  { id: 5, name: 'Máy xay sinh tố Philips HR2041', thumbnail: '🥤', shopId: 1, shopName: 'TechZone VN', shopAvatar: 'TZ', category: 'Điện tử', price: 890000, reportCount: 0, status: 'active', createdAt: '2024-01-05', skuCount: 2, totalStock: 30, soldCount: 45, rating: 4.7, reviewCount: 78 },
  { id: 6, name: 'Kem dưỡng da ban ngày SPF50+', thumbnail: '☀️', shopId: 2, shopName: 'Lumina Beauty', shopAvatar: 'LB', category: 'Làm đẹp', price: 320000, reportCount: 15, status: 'reported', createdAt: '2024-01-18', skuCount: 1, totalStock: 150, soldCount: 567, rating: 4.5, reviewCount: 189 },
  { id: 7, name: 'Đồng hồ thông minh Apple Watch SE', thumbnail: '⌚', shopId: 1, shopName: 'TechZone VN', shopAvatar: 'TZ', category: 'Điện tử', price: 5990000, reportCount: 0, status: 'active', createdAt: '2024-01-03', skuCount: 4, totalStock: 25, soldCount: 89, rating: 4.9, reviewCount: 234 },
  { id: 8, name: 'Váy đầm chữ A họa tiết hoa', thumbnail: '👗', shopId: 4, shopName: 'Fashion Hub', shopAvatar: 'FH', category: 'Thời trang', price: 350000, reportCount: 0, status: 'hidden', createdAt: '2024-01-01', skuCount: 8, totalStock: 0, soldCount: 0, rating: 0, reviewCount: 0 },
  { id: 9, name: 'Bình giữ nhiệt Inox 500ml', thumbnail: '🍶', shopId: 3, shopName: 'Gia Dụng Xanh Official', shopAvatar: 'GD', category: 'Nhà cửa & Đời sống', price: 280000, reportCount: 2, status: 'active', createdAt: '2024-01-07', skuCount: 4, totalStock: 200, soldCount: 445, rating: 4.6, reviewCount: 156 },
  { id: 10, name: 'Son môi matte lâu trôi 12h', thumbnail: '💄', shopId: 2, shopName: 'Lumina Beauty', shopAvatar: 'LB', category: 'Làm đẹp', price: 180000, reportCount: 0, status: 'active', createdAt: '2024-01-14', skuCount: 12, totalStock: 500, soldCount: 1200, rating: 4.4, reviewCount: 89 },
];

const CATEGORIES = ['Tất cả', 'Điện tử', 'Thời trang', 'Làm đẹp', 'Nhà cửa & Đời sống'];
const SHOPS = ['Tất cả', 'TechZone VN', 'Lumina Beauty', 'Gia Dụng Xanh Official', 'Fashion Hub'];

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [activeTab, setActiveTab] = useState<ProductStatus>('all');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(0);
  const [shopFilter, setShopFilter] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [modal, setModal] = useState<{ type: 'hide' | 'bulk-hide'; product: Product | null } | null>(null);
  const [hideReason, setHideReason] = useState('');
  const [drawerProduct, setDrawerProduct] = useState<Product | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setProducts(MOCK_PRODUCTS);
      setLoading(false);
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      active: 'Đang hiển thị',
      hidden: 'Đã ẩn',
      pending: 'Chờ duyệt',
      reported: 'Bị báo cáo',
    };
    return labels[status] || status;
  };

  const getStatusClass = (status: string) => {
    const classes: Record<string, string> = {
      active: 'status-success',
      hidden: 'status-neutral',
      pending: 'status-warning',
      reported: 'status-danger',
    };
    return classes[status] || 'status-neutral';
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.shopName.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = categoryFilter === 0 || product.category === CATEGORIES[categoryFilter];
    const matchesShop = shopFilter === 0 || product.shopName === SHOPS[shopFilter];
    const matchesTab = activeTab === 'all' ||
      (activeTab === 'active' && product.status === 'active') ||
      (activeTab === 'reported' && product.status === 'reported') ||
      (activeTab === 'hidden' && product.status === 'hidden');
    return matchesSearch && matchesCategory && matchesShop && matchesTab;
  });

  const tabCounts = {
    all: products.length,
    active: products.filter(p => p.status === 'active').length,
    reported: products.filter(p => p.status === 'reported').length,
    hidden: products.filter(p => p.status === 'hidden').length,
  };

  const itemsPerPage = 10;
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const isAllSelected = paginatedProducts.length > 0 && paginatedProducts.every(p => selectedIds.has(p.id));

  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds(prev => {
        const next = new Set(prev);
        paginatedProducts.forEach(p => next.delete(p.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        paginatedProducts.forEach(p => next.add(p.id));
        return next;
      });
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const formatPrice = (price: number) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);

  const openModal = (type: 'hide' | 'bulk-hide', product?: Product) => {
    setModal({ type, product: product || null });
    setHideReason('');
    setOpenDropdownId(null);
  };

  const closeModal = () => setModal(null);

  const confirmHide = () => {
    if (!modal) return;
    const { type, product } = modal;
    const selected = Array.from(selectedIds);

    if (type === 'hide' && product) {
      setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'hidden' as const } : p));
    } else if (type === 'bulk-hide') {
      setProducts(prev => prev.map(p => selected.includes(p.id) ? { ...p, status: 'hidden' as const } : p));
      setSelectedIds(new Set());
    }
    closeModal();
    // TODO: Call API to hide product(s)
  };

  const openDrawer = (product: Product) => {
    setDrawerProduct(product);
    setOpenDropdownId(null);
  };

  const closeDrawer = () => setDrawerProduct(null);

  const renderSkeleton = () => (
    <div className="admin-products-page" aria-busy="true">
      <header className="page-header">
        <div className="header-left">
          <div className="skeleton page-title"></div>
          <div className="skeleton page-subtitle"></div>
        </div>
      </header>
      <div className="toolbar">
        <div className="toolbar-left">
          <div className="view-toggle skeleton"></div>
          <div className="search-box skeleton" style={{ width: '320px' }}></div>
          <div className="filter-select skeleton" style={{ width: '180px' }}></div>
          <div className="filter-select skeleton" style={{ width: '180px' }}></div>
        </div>
      </div>
      <div className="table-card">
        <div className="tabs skeleton"></div>
        <div className="toolbar-inner">
          <div className="skeleton" style={{ width: '100%', height: '48px' }}></div>
        </div>
        {viewMode === 'table' ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {['', 'Sản phẩm', 'Shop', 'Danh mục', 'Giá', 'Lượt báo cáo', 'Trạng thái', 'Hành động'].map((_, i) => (
                    <th key={i} className="skeleton"></th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j}><div className="skeleton" style={{ height: '16px', width: j === 1 ? '180px' : j === 2 ? '120px' : j === 3 ? '100px' : '80px' }} /></td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="grid-wrapper skeleton" style={{ minHeight: '400px' }}></div>
        )}
      </div>
    </div>
  );

  if (loading) return renderSkeleton();

  return (
    <section className="admin-products-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Kiểm duyệt sản phẩm</h1>
          <p className="page-subtitle">Xem và ẩn các sản phẩm vi phạm quy định của sàn.</p>
        </div>
      </header>

      <div className="toolbar">
        <div className="toolbar-left">
          <div role="group" aria-label="Chế độ hiển thị" className="view-toggle">
            <button
              type="button"
              aria-pressed={viewMode === 'table'}
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
              <span>Bảng</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'grid'}
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                <rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect>
              </svg>
              <span>Lưới</span>
            </button>
          </div>

          <div className="search-box">
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              placeholder="Tìm tên sản phẩm hoặc shop…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="search-input"
              aria-label="Tìm tên sản phẩm hoặc shop"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={e => setCategoryFilter(Number(e.target.value))}
            className="filter-select"
            aria-label="Lọc danh mục"
          >
            {CATEGORIES.map((cat, i) => <option key={cat} value={i}>{cat}</option>)}
          </select>

          <select
            value={shopFilter}
            onChange={e => setShopFilter(Number(e.target.value))}
            className="filter-select"
            aria-label="Lọc shop"
          >
            {SHOPS.map((shop, i) => <option key={shop} value={i}>{shop}</option>)}
          </select>
        </div>
      </div>

      <div className="table-card">
        <div role="tablist" aria-label="Trạng thái sản phẩm" className="tabs">
          {[
            { key: 'all', label: 'Tất cả', count: tabCounts.all },
            { key: 'active', label: 'Đang hiển thị', count: tabCounts.active },
            { key: 'reported', label: 'Bị báo cáo', count: tabCounts.reported },
            { key: 'hidden', label: 'Đã ẩn', count: tabCounts.hidden },
          ].map(({ key, label, count }) => (
            <button
              key={key}
              role="tab"
              aria-selected={activeTab === key}
              type="button"
              className={`tab-btn ${activeTab === key ? 'active' : ''}`}
              onClick={() => { setActiveTab(key as ProductStatus); setCurrentPage(1); }}
            >
              <span>{label}</span>
              <span className="tab-count">{count.toLocaleString('vi-VN')}</span>
            </button>
          ))}
        </div>

        <div className="toolbar-inner">
          <div className="relative flex-1 min-w-[200px] max-w-[320px]">
            <svg className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input
              type="search"
              placeholder="Tìm tên sản phẩm hoặc shop…"
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              className="search-input toolbar-search"
              aria-label="Tìm tên sản phẩm hoặc shop"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={e => { setCategoryFilter(Number(e.target.value)); setCurrentPage(1); }}
            className="filter-select"
            aria-label="Lọc danh mục"
          >
            {CATEGORIES.map((cat, i) => <option key={cat} value={i}>{cat}</option>)}
          </select>
          <select
            value={shopFilter}
            onChange={e => { setShopFilter(Number(e.target.value)); setCurrentPage(1); }}
            className="filter-select"
            aria-label="Lọc shop"
          >
            {SHOPS.map((shop, i) => <option key={shop} value={i}>{shop}</option>)}
          </select>
        </div>

        {viewMode === 'table' ? (
          <>
            {paginatedProducts.length > 0 ? (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th style={{ width: '48px' }}>
                        <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                      </th>
                      <th className="product-col">Sản phẩm</th>
                      <th>Shop</th>
                      <th>Danh mục</th>
                      <th className="text-right">Giá</th>
                      <th className="text-center">Lượt báo cáo</th>
                      <th>Trạng thái</th>
                      <th className="actions-col">Hành động</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedProducts.map((product) => (
                      <tr key={product.id} className={selectedIds.has(product.id) ? 'selected' : ''}>
                        <td className="checkbox-col">
                          <input type="checkbox" checked={selectedIds.has(product.id)} onChange={() => toggleSelect(product.id)} />
                        </td>
                        <td className="product-col">
                          <div className="product-cell">
                            <span className="product-thumb" aria-hidden="true">{product.thumbnail}</span>
                            <div className="product-info">
                              <span className="product-name">{product.name}</span>
                              <span className="product-meta">SKU: {product.skuCount} | Tồn: {product.totalStock} | Đã bán: {product.soldCount}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="shop-cell">
                            <span className="shop-avatar" aria-hidden="true">{product.shopAvatar}</span>
                            <span className="shop-name">{product.shopName}</span>
                          </div>
                        </td>
                        <td><span className="category-tag">{product.category}</span></td>
                        <td className="text-right price-col">
                          <span className="current-price">{formatPrice(product.price)}</span>
                          {product.originalPrice && product.originalPrice > product.price && (
                            <span className="original-price">{formatPrice(product.originalPrice)}</span>
                          )}
                        </td>
                        <td className="text-center">
                          <span className="report-count">{product.reportCount}</span>
                        </td>
                        <td>
                          <span className={`status-badge ${getStatusClass(product.status)}`}>
                            {getStatusLabel(product.status)}
                          </span>
                        </td>
                        <td className="actions-col">
                          <div className="action-menu" ref={dropdownRef}>
                            <button
                              type="button"
                              className="action-trigger"
                              aria-label="Thao tác khác"
                              aria-expanded={openDropdownId === product.id}
                              aria-haspopup="true"
                              onClick={() => setOpenDropdownId(openDropdownId === product.id ? null : product.id)}
                            >
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                <circle cx="12" cy="12" r="1.5"></circle><circle cx="12" cy="5" r="1.5"></circle><circle cx="12" cy="19" r="1.5"></circle>
                              </svg>
                            </button>
                            <div className={`action-dropdown ${openDropdownId === product.id ? 'open' : ''}`} role="menu">
                              <button
                                type="button"
                                className="action-item"
                                role="menuitem"
                                onClick={() => openDrawer(product)}
                              >
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                                  <circle cx="12" cy="12" r="3"></circle>
                                </svg>
                                Xem chi tiết
                              </button>
                              {product.status !== 'hidden' && (
                                <button
                                  type="button"
                                  className="action-item action-hide"
                                  role="menuitem"
                                  onClick={() => openModal('hide', product)}
                                >
                                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                                    <line x1="1" y1="1" x2="23" y2="23"></line>
                                  </svg>
                                  Ẩn sản phẩm
                                </button>
                              )}
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {totalPages > 1 && (
                  <nav className="pagination" aria-label="Phân trang">
                    <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} aria-label="Trang trước">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)} aria-label={`Trang ${page}`} aria-current={currentPage === page ? 'page' : undefined}>{page}</button>
                    ))}
                    <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} aria-label="Trang sau">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                  </nav>
                )}
              </div>
            ) : (
              <div className="empty-state">
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <p>Không tìm thấy sản phẩm nào</p>
              </div>
            )}
          </>
        ) : (
          <div className="grid-wrapper">
            {paginatedProducts.length > 0 ? (
              <>
                <div className="product-grid" role="list">
                  {paginatedProducts.map((product) => (
                    <article key={product.id} className="product-card" role="listitem">
                      <div className="product-image" aria-hidden="true">
                        <span className="product-thumb-large">{product.thumbnail}</span>
                        <span className={`status-badge ${getStatusClass(product.status)} product-status`}>
                          {getStatusLabel(product.status)}
                        </span>
                        {product.reportCount > 0 && (
                          <span className="report-badge">{product.reportCount} báo cáo</span>
                        )}
                      </div>
                      <div className="product-content">
                        <div className="product-shop">
                          <span className="shop-avatar" aria-hidden="true">{product.shopAvatar}</span>
                          <span className="shop-name">{product.shopName}</span>
                        </div>
                        <h3 className="product-name">{product.name}</h3>
                        <div className="product-meta">
                          <span className="category-tag">{product.category}</span>
                          <span className="product-stats">SKU: {product.skuCount} · Tồn: {product.totalStock} · Đã bán: {product.soldCount}</span>
                        </div>
                        <div className="product-footer">
                          <div className="product-price">
                            <span className="current-price">{formatPrice(product.price)}</span>
                            {product.originalPrice && product.originalPrice > product.price && (
                              <span className="original-price">{formatPrice(product.originalPrice)}</span>
                            )}
                          </div>
                          <div className="product-actions">
                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => openDrawer(product)}>
                              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                            </button>
                            {product.status !== 'hidden' && (
                              <button type="button" className="btn btn-sm btn-danger" onClick={() => openModal('hide', product)}>
                                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path></svg>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {totalPages > 1 && (
                  <nav className="pagination" aria-label="Phân trang">
                    <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)} aria-label="Trang trước">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="15 18 9 12 15 6"></polyline></svg>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)} aria-label={`Trang ${page}`} aria-current={currentPage === page ? 'page' : undefined}>{page}</button>
                    ))}
                    <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)} aria-label="Trang sau">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </button>
                  </nav>
                )}
              </>
            ) : (
              <div className="empty-state">
                <svg className="w-12 h-12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
                <p>Không tìm thấy sản phẩm nào</p>
              </div>
            )}
          </div>
        )}

      {/* Bulk Action Bar */}
      {viewMode === 'table' && selectedIds.size > 0 && (
        <div className="bulk-action-bar">
          <span className="bulk-count">Đã chọn <strong>{selectedIds.size}</strong> sản phẩm</span>
          <div className="bulk-actions">
            <button type="button" className="btn btn-danger" onClick={() => openModal('bulk-hide')}>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path></svg>
              Ẩn hàng loạt
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setSelectedIds(new Set())}>Hủy chọn</button>
          </div>
        </div>
      )}

      </div>

      {/* Hide Product Modal */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby="hide-modal-title">
          <div className="modal" onClick={e => e.stopPropagation()}>
            <header className="modal-header">
              <h2 id="hide-modal-title" className="modal-title">Ẩn sản phẩm vi phạm</h2>
              <button type="button" className="modal-close" onClick={closeModal} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </header>
            <div className="modal-body">
              {modal.product && (
                <div className="product-mini-card">
                  <span className="product-thumb" aria-hidden="true">{modal.product.thumbnail}</span>
                  <div className="product-mini-info">
                    <span className="product-mini-name">{modal.product.name}</span>
                    <span className="product-mini-shop">{modal.product.shopName}</span>
                  </div>
                </div>
              )}
              <p className="modal-message">
                {modal.type === 'hide' && modal.product
                  ? `Bạn có chắc chắn muốn ẩn sản phẩm <strong>"${modal.product.name}"</strong>? Sản phẩm sẽ không còn hiển thị trên sàn.`
                  : `Bạn có chắc chắn muốn ẩn <strong>${selectedIds.size}</strong> sản phẩm đã chọn? Các sản phẩm sẽ không còn hiển thị trên sàn.`}
              </p>
              <div className="form-group">
                <label htmlFor="hide-reason" className="form-label">Lý do ẩn <span className="required">*</span></label>
                <select id="hide-reason" value={hideReason} onChange={e => setHideReason(e.target.value)} className="form-select" required>
                  <option value="">Chọn lý do ẩn</option>
                  <option value="violation_policy">Vi phạm chính sách sàn</option>
                  <option value="counterfeit">Hàng giả / Hàng nhái</option>
                  <option value="misleading_info">Thông tin sai sự thật / Gây hiểu lầm</option>
                  <option value="prohibited_item">Sản phẩm cấm bán</option>
                  <option value="intellectual_property">Vi phạm quyền sở hữu trí tuệ</option>
                  <option value="customer_complaints">Nhiều khiếu nại từ khách hàng</option>
                  <option value="other">Lý do khác</option>
                </select>
                {!hideReason && <span className="form-error">Vui lòng chọn lý do ẩn</span>}
              </div>
              {hideReason === 'other' && (
                <div className="form-group">
                  <label htmlFor="hide-reason-other" className="form-label">Chi tiết lý do khác <span className="required">*</span></label>
                  <textarea id="hide-reason-other" className="form-textarea" rows={3} placeholder="Nhập chi tiết lý do..." aria-required="true"></textarea>
                </div>
              )}
            </div>
            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>Hủy</button>
              <button type="button" className="btn btn-danger" onClick={confirmHide} disabled={!hideReason}>
                {modal.type === 'hide' ? 'Ẩn sản phẩm' : 'Ẩn hàng loạt'}
              </button>
            </footer>
          </div>
        </div>
      )}

      {/* Product Detail Drawer */}
      {drawerProduct && (
        <div className="drawer-overlay" onClick={closeDrawer} role="dialog" aria-modal="true" aria-labelledby="drawer-title">
          <div className="drawer" onClick={e => e.stopPropagation()}>
            <header className="drawer-header">
              <h2 id="drawer-title" className="drawer-title">Chi tiết sản phẩm</h2>
              <button type="button" className="drawer-close" onClick={closeDrawer} aria-label="Đóng">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </header>
            <div className="drawer-body">
              <div className="drawer-product-header">
                <span className="product-thumb-large" aria-hidden="true">{drawerProduct.thumbnail}</span>
                <div className="drawer-product-info">
                  <h3 className="drawer-product-name">{drawerProduct.name}</h3>
                  <div className="drawer-product-meta">
                    <span className="category-tag">{drawerProduct.category}</span>
                    <span>Shop: {drawerProduct.shopName}</span>
                    <span>Tạo: {drawerProduct.createdAt}</span>
                  </div>
                </div>
                <span className={`status-badge ${getStatusClass(drawerProduct.status)}`}>{getStatusLabel(drawerProduct.status)}</span>
              </div>

              <div className="drawer-section">
                <h4 className="section-title">Giá & Kho</h4>
                <div className="drawer-grid">
                  <div className="drawer-field">
                    <span className="field-label">Giá bán</span>
                    <span className="field-value price">{formatPrice(drawerProduct.price)}</span>
                  </div>
                  {drawerProduct.originalPrice && drawerProduct.originalPrice > drawerProduct.price && (
                    <div className="drawer-field">
                      <span className="field-label">Giá gốc</span>
                      <span className="field-value original">{formatPrice(drawerProduct.originalPrice)}</span>
                    </div>
                  )}
                  <div className="drawer-field">
                    <span className="field-label">Số SKU</span>
                    <span className="field-value">{drawerProduct.skuCount}</span>
                  </div>
                  <div className="drawer-field">
                    <span className="field-label">Tổng tồn kho</span>
                    <span className="field-value">{drawerProduct.totalStock}</span>
                  </div>
                  <div className="drawer-field">
                    <span className="field-label">Đã bán</span>
                    <span className="field-value">{drawerProduct.soldCount}</span>
                  </div>
                  <div className="drawer-field">
                    <span className="field-label">Lượt báo cáo</span>
                    <span className="field-value text-danger">{drawerProduct.reportCount}</span>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <h4 className="section-title">Đánh giá</h4>
                <div className="drawer-grid">
                  <div className="drawer-field">
                    <span className="field-label">Điểm trung bình</span>
                    <span className="field-value">{drawerProduct.rating}/5</span>
                  </div>
                  <div className="drawer-field">
                    <span className="field-label">Số đánh giá</span>
                    <span className="field-value">{drawerProduct.reviewCount}</span>
                  </div>
                </div>
              </div>

              <div className="drawer-section">
                <h4 className="section-title">Hành động</h4>
                <div className="drawer-actions">
                  <button type="button" className="btn btn-secondary" onClick={closeDrawer}>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    Xem trên sàn
                  </button>
                  {drawerProduct.status !== 'hidden' && (
                    <button type="button" className="btn btn-danger" onClick={() => { closeDrawer(); openModal('hide', drawerProduct); }}>
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><line x1="1" y1="1" x2="23" y2="23"></line><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path></svg>
                      Ẩn sản phẩm
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}