import { useState, useMemo, useCallback } from 'react';
import { Link } from 'react-router';

interface Product {
  id: string;
  name: string;
  sku: string;
  shop: string;
  shopId: string;
  category: string;
  price: number;
  originalPrice: number;
  stock: number;
  sold: number;
  status: 'pending' | 'approved' | 'rejected' | 'draft';
  images: string[];
  updatedAt: string;
}

const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Áo thun nam Basic Premium',
    sku: 'ATN-BP-001',
    shop: 'Shop Thời Trang Nam',
    shopId: 'shop-1',
    category: 'Thời trang nam',
    price: 199000,
    originalPrice: 299000,
    stock: 150,
    sold: 1250,
    status: 'approved',
    images: ['https://picsum.photos/seed/product1/200/200'],
    updatedAt: '2025-01-15',
  },
  {
    id: '2',
    name: 'Váy hoa cổ điển',
    sku: 'VHC-002',
    shop: 'Boutique Nữ',
    shopId: 'shop-2',
    category: 'Thời trang nữ',
    price: 450000,
    originalPrice: 650000,
    stock: 8,
    sold: 320,
    status: 'pending',
    images: ['https://picsum.photos/seed/product2/200/200'],
    updatedAt: '2025-01-14',
  },
  {
    id: '3',
    name: 'Sneaker chạy bộ Pro',
    sku: 'SCP-003',
    shop: 'Giày Thể Thao',
    shopId: 'shop-3',
    category: 'Giày dép',
    price: 1200000,
    originalPrice: 1500000,
    stock: 0,
    sold: 890,
    status: 'approved',
    images: ['https://picsum.photos/seed/product3/200/200'],
    updatedAt: '2025-01-13',
  },
  {
    id: '4',
    name: 'Túi xách da thật',
    sku: 'TXD-004',
    shop: 'Phụ Kiện Cao Cấp',
    shopId: 'shop-4',
    category: 'Phụ kiện',
    price: 2800000,
    originalPrice: 3500000,
    stock: 12,
    sold: 56,
    status: 'rejected',
    images: ['https://picsum.photos/seed/product4/200/200'],
    updatedAt: '2025-01-12',
  },
  {
    id: '5',
    name: 'Đồng hồ thông minh X5',
    sku: 'DHT-X5',
    shop: 'Tech Gear',
    shopId: 'shop-5',
    category: 'Điện tử',
    price: 3500000,
    originalPrice: 4200000,
    stock: 25,
    sold: 200,
    status: 'approved',
    images: ['https://picsum.photos/seed/product5/200/200'],
    updatedAt: '2025-01-11',
  },
  {
    id: '6',
    name: 'Quần jean nam slimfit',
    sku: 'QJN-SF-006',
    shop: 'Shop Thời Trang Nam',
    shopId: 'shop-1',
    category: 'Thời trang nam',
    price: 350000,
    originalPrice: 499000,
    stock: 45,
    sold: 410,
    status: 'draft',
    images: ['https://picsum.photos/seed/product6/200/200'],
    updatedAt: '2025-01-10',
  },
  {
    id: '7',
    name: 'Áo khoác gió nữ',
    sku: 'AKG-007',
    shop: 'Boutique Nữ',
    shopId: 'shop-2',
    category: 'Thời trang nữ',
    price: 550000,
    originalPrice: 799000,
    stock: 30,
    sold: 180,
    status: 'pending',
    images: ['https://picsum.photos/seed/product7/200/200'],
    updatedAt: '2025-01-09',
  },
  {
    id: '8',
    name: 'Balo laptop 15.6 inch',
    sku: 'BLT-008',
    shop: 'Phụ Kiện Cao Cấp',
    shopId: 'shop-4',
    category: 'Phụ kiện',
    price: 450000,
    originalPrice: 599000,
    stock: 60,
    sold: 320,
    status: 'approved',
    images: ['https://picsum.photos/seed/product8/200/200'],
    updatedAt: '2025-01-08',
  },
  {
    id: '9',
    name: 'Tai nghe Bluetooth Pro',
    sku: 'TNB-009',
    shop: 'Tech Gear',
    shopId: 'shop-5',
    category: 'Điện tử',
    price: 890000,
    originalPrice: 1200000,
    stock: 5,
    sold: 150,
    status: 'rejected',
    images: ['https://picsum.photos/seed/product9/200/200'],
    updatedAt: '2025-01-07',
  },
  {
    id: '10',
    name: 'Sơ mi trắng cơ bản',
    sku: 'SMT-010',
    shop: 'Shop Thời Trang Nam',
    shopId: 'shop-1',
    category: 'Thời trang nam',
    price: 280000,
    originalPrice: 399000,
    stock: 80,
    sold: 520,
    status: 'approved',
    images: ['https://picsum.photos/seed/product10/200/200'],
    updatedAt: '2025-01-06',
  },
];

const statusOptions = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'pending', label: 'Chờ duyệt' },
  { value: 'approved', label: 'Đã duyệt' },
  { value: 'rejected', label: 'Từ chối' },
  { value: 'draft', label: 'Nháp' },
] as const;

const ITEMS_PER_PAGE = 10;

function getStatusClass(status: Product['status']): string {
  switch (status) {
    case 'approved': return 'status-approved';
    case 'pending': return 'status-pending';
    case 'rejected': return 'status-rejected';
    case 'draft': return 'status-draft';
    default: return '';
  }
}

function getStatusLabel(status: Product['status']): string {
  switch (status) {
    case 'approved': return 'Đã duyệt';
    case 'pending': return 'Chờ duyệt';
    case 'rejected': return 'Từ chối';
    case 'draft': return 'Nháp';
    default: return status;
  }
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | Product['status']>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const categories = useMemo(() => Array.from(new Set(products.map(p => p.category))).sort(), [products]);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.sku.toLowerCase().includes(search.toLowerCase()) ||
        p.shop.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, search, statusFilter, categoryFilter]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

  const isAllSelected = paginatedProducts.length > 0 && paginatedProducts.every(p => selectedIds.has(p.id));

  const toggleSelectAll = useCallback(() => {
    setSelectedIds(prev => {
      if (isAllSelected) return new Set();
      const next = new Set(prev);
      paginatedProducts.forEach(p => next.add(p.id));
      return next;
    });
  }, [isAllSelected, paginatedProducts]);

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleBulkApprove = useCallback(() => {
    setProducts(prev => prev.map(p => selectedIds.has(p.id) ? { ...p, status: 'approved' } : p));
    setSelectedIds(new Set());
  }, [selectedIds]);

  const handleBulkReject = useCallback(() => {
    setProducts(prev => prev.map(p => selectedIds.has(p.id) ? { ...p, status: 'rejected' } : p));
    setSelectedIds(new Set());
  }, [selectedIds]);

  function renderTableView() {
    return (
      <>
        {paginatedProducts.length > 0 ? (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th style={{ width: '48px' }}>
                    <input type="checkbox" checked={isAllSelected} onChange={toggleSelectAll} aria-label="Chọn tất cả" />
                  </th>
                  <th className="product-col" style={{ minWidth: '280px' }}>Sản phẩm</th>
                  <th>Shop</th>
                  <th>Danh mục</th>
                  <th className="price-col">Giá</th>
                  <th className="stock-col">Tồn kho</th>
                  <th className="text-center sold-col">Đã bán</th>
                  <th className="status-col">Trạng thái</th>
                  <th className="date-col">Cập nhật</th>
                  <th className="actions-col">Thao tác</th>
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
                        <div className="product-image">
                          {product.images[0] ? (
                            <img src={product.images[0]} alt={product.name} />
                          ) : (
                            <span className="material-symbols-outlined">image</span>
                          )}
                        </div>
                        <div className="product-info">
                          <Link to={`/admin/products/${product.id}`} className="product-name">{product.name}</Link>
                          <span className="product-sku">{product.sku}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <Link to={`/admin/shops/${product.shopId}`} className="shop-link">{product.shop}</Link>
                    </td>
                    <td>
                      <span className="category-badge">{product.category}</span>
                    </td>
                    <td className="price-col">
                      <div className="price-info">
                        <span className="current-price">{product.price.toLocaleString('vi-VN')} ₫</span>
                        {product.originalPrice > product.price && (
                          <span className="original-price">{product.originalPrice.toLocaleString('vi-VN')} ₫</span>
                        )}
                      </div>
                    </td>
                    <td className="stock-col">
                      <span className={`stock-value ${product.stock === 0 ? 'out-of-stock' : product.stock < 10 ? 'low-stock' : ''}`}>
                        {product.stock}
                      </span>
                    </td>
                    <td className="text-center sold-col">{product.sold.toLocaleString('vi-VN')}</td>
                    <td className="status-col">
                      <span className={`status-badge ${getStatusClass(product.status)}`}>
                        {getStatusLabel(product.status)}
                      </span>
                    </td>
                    <td className="date-col">{product.updatedAt}</td>
                    <td className="actions-col">
                      <div className="action-menu">
                        <button type="button" className="action-trigger" aria-label="More actions">
                          <span className="material-symbols-outlined">more_vert</span>
                        </button>
                        <div className="action-dropdown">
                          <Link to={`/admin/products/${product.id}`} className="action-item">
                            <span className="material-symbols-outlined">visibility</span>
                            Xem chi tiết
                          </Link>
                          <Link to={`/admin/products/${product.id}/edit`} className="action-item">
                            <span className="material-symbols-outlined">edit</span>
                            Chỉnh sửa
                          </Link>
                          <hr className="action-divider" />
                          {product.status === 'pending' && (
                            <>
                              <button type="button" className="action-item action-approve" onClick={() => setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'approved' } : p))}>
                                <span className="material-symbols-outlined">check_circle</span>
                                Duyệt
                              </button>
                              <button type="button" className="action-item action-reject" onClick={() => setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'rejected' } : p))}>
                                <span className="material-symbols-outlined">cancel</span>
                                Từ chối
                              </button>
                            </>
                          )}
                          {product.status === 'rejected' && (
                            <button type="button" className="action-item" onClick={() => setProducts(prev => prev.map(p => p.id === product.id ? { ...p, status: 'pending' } : p))}>
                              <span className="material-symbols-outlined">refresh</span>
                              Gửi duyệt lại
                            </button>
                          )}
                          <hr className="action-divider" />
                          <button type="button" className="action-item action-delete" onClick={() => {
                            if (window.confirm(`Xóa sản phẩm "${product.name}"?`)) {
                              setProducts(prev => prev.filter(p => p.id !== product.id));
                            }
                          }}>
                            <span className="material-symbols-outlined">delete</span>
                            Xóa
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state">
            <span className="material-symbols-outlined">inventory_2</span>
            <p>Không tìm thấy sản phẩm nào</p>
          </div>
        )}
      </>
    );
  }

  function renderGridView() {
    return (
      <div className="grid-wrapper">
        {paginatedProducts.length > 0 ? (
          <div className="product-grid">
            {paginatedProducts.map((product) => (
              <article key={product.id} className={`product-card ${selectedIds.has(product.id) ? 'selected' : ''}`}>
                <div className="product-card-image">
                  <input type="checkbox" className="card-checkbox" checked={selectedIds.has(product.id)} onChange={() => toggleSelect(product.id)} />
                  {product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} />
                  ) : (
                    <div className="placeholder-image"><span className="material-symbols-outlined">image</span></div>
                  )}
                  <span className={`status-badge ${getStatusClass(product.status)} card-status`}>
                    {getStatusLabel(product.status)}
                  </span>
                </div>
                <div className="product-card-body">
                  <Link to={`/admin/products/${product.id}`} className="product-card-name">{product.name}</Link>
                  <div className="product-card-meta">
                    <span className="product-card-shop">{product.shop}</span>
                    <span className="product-card-category">{product.category}</span>
                  </div>
                  <div className="product-card-price">
                    <span className="product-card-current">{product.price.toLocaleString('vi-VN')} ₫</span>
                    {product.originalPrice > product.price && (
                      <span className="product-card-original">{product.originalPrice.toLocaleString('vi-VN')} ₫</span>
                    )}
                  </div>
                  <div className="product-card-stats">
                    <span className={`stock-badge ${product.stock === 0 ? 'out' : product.stock < 10 ? 'low' : ''}`}>
                      <span className="material-symbols-outlined">inventory</span>
                      {product.stock}
                    </span>
                    <span className="sold-badge">
                      <span className="material-symbols-outlined">shopping_cart</span>
                      {product.sold.toLocaleString('vi-VN')}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="material-symbols-outlined">inventory_2</span>
            <p>Không tìm thấy sản phẩm nào</p>
          </div>
        )}
      </div>
    );
  }

  return (
    <section className="admin-products">
      <header className="page-header">
        <div className="header-left">
          <h1>Kiểm duyệt sản phẩm</h1>
          <p className="page-desc">Quản lý và duyệt các sản phẩm của người bán</p>
        </div>
        <div className="header-right">
          <button type="button" className="btn btn-primary">
            <span className="material-symbols-outlined">add</span>
            Thêm sản phẩm
          </button>
        </div>
      </header>

      {selectedIds.size > 0 && (
        <div className="bulk-actions-bar">
          <span className="selected-count">Đã chọn {selectedIds.size} sản phẩm</span>
          <div className="bulk-buttons">
            <button type="button" className="btn btn-success" onClick={handleBulkApprove}>
              <span className="material-symbols-outlined">check_circle</span>
              Duyệt ({selectedIds.size})
            </button>
            <button type="button" className="btn btn-danger" onClick={handleBulkReject}>
              <span className="material-symbols-outlined">cancel</span>
              Từ chối ({selectedIds.size})
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setSelectedIds(new Set())}>
              Hủy chọn
            </button>
          </div>
        </div>
      )}

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input type="text" placeholder="Tìm kiếm tên, SKU, shop..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as 'all' | Product['status'])} className="filter-select">
            {statusOptions.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </select>
          <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="filter-select">
            <option value="all">Tất cả danh mục</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">Hiển thị {paginatedProducts.length} / {filteredProducts.length} sản phẩm</span>
          <div className="view-toggle" role="group" aria-label="Chế độ xem">
            <button type="button" className={`view-btn ${viewMode === 'table' ? 'active' : ''}`} onClick={() => setViewMode('table')} aria-label="Xem dạng bảng">
              <span className="material-symbols-outlined">table_rows</span>
            </button>
            <button type="button" className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')} aria-label="Xem dạng lưới">
              <span className="material-symbols-outlined">grid_view</span>
            </button>
          </div>
        </div>
      </div>

      <div className="table-card">
        {viewMode === 'table' ? renderTableView() : renderGridView()}

        {/* Pagination */}
        {totalPages > 1 && (
          <nav className="pagination" aria-label="Phân trang">
            <button type="button" className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>
              <span className="material-symbols-outlined">chevron_left</span>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button key={page} type="button" className={`page-btn page-number ${currentPage === page ? 'active' : ''}`} onClick={() => setCurrentPage(page)}>
                {page}
              </button>
            ))}
            <button type="button" className="page-btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>
              <span className="material-symbols-outlined">chevron_right</span>
            </button>
          </nav>
        )}
      </div>
    </section>
  );
}