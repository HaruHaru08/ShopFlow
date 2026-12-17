import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { MOCK_CATEGORIES, MOCK_PRODUCTS } from '../../mocks/storefront';
import { formatPrice, renderProductGraphic } from '../../components/ProductGraphic';
import './ProductListPage.css';

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'rating';

const PAGE_SIZE = 12;

export default function ProductListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const initialCategory = searchParams.get('category') ?? '';

  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [minPriceInput, setMinPriceInput] = useState('');
  const [maxPriceInput, setMaxPriceInput] = useState('');
  const [appliedMin, setAppliedMin] = useState<number | null>(null);
  const [appliedMax, setAppliedMax] = useState<number | null>(null);
  const [shopQuery, setShopQuery] = useState('');
  const [selectedShops, setSelectedShops] = useState<string[]>([]);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [page, setPage] = useState(1);

  const query = searchParams.get('q') ?? initialQuery;

  const shopFacetCounts = useMemo(() => {
    const counts = new Map<string, number>();
    MOCK_PRODUCTS.forEach((p) => {
      counts.set(p.shopName, (counts.get(p.shopName) ?? 0) + 1);
    });
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .filter((item) =>
        shopQuery.trim()
          ? item.name.toLowerCase().includes(shopQuery.trim().toLowerCase())
          : true,
      );
  }, [shopQuery]);

  const filteredProducts = useMemo(() => {
    // TODO F19: Thay bằng GET /products với query params q, category, minPrice, maxPrice, shop, inStock, sort, page
    const q = query.trim().toLowerCase();
    const list = MOCK_PRODUCTS.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.shopName.toLowerCase().includes(q)) {
        return false;
      }
      if (selectedCategory && p.category !== selectedCategory) return false;
      if (appliedMin !== null && p.price < appliedMin) return false;
      if (appliedMax !== null && p.price > appliedMax) return false;
      if (selectedShops.length > 0 && !selectedShops.includes(p.shopName)) return false;
      if (inStockOnly && p.outOfStock) return false;
      return true;
    });

    if (sortBy === 'price_asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price_desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [query, selectedCategory, appliedMin, appliedMax, selectedShops, inStockOnly, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pagedProducts = filteredProducts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const applyPriceRange = () => {
    const minVal = minPriceInput.trim() ? Number(minPriceInput.replace(/\D/g, '')) : null;
    const maxVal = maxPriceInput.trim() ? Number(maxPriceInput.replace(/\D/g, '')) : null;
    setAppliedMin(minVal !== null && !Number.isNaN(minVal) ? minVal : null);
    setAppliedMax(maxVal !== null && !Number.isNaN(maxVal) ? maxVal : null);
    setPage(1);
  };

  const applyQuickPrice = (min: number | null, max: number | null) => {
    setAppliedMin(min);
    setAppliedMax(max);
    setMinPriceInput(min ? String(min) : '');
    setMaxPriceInput(max ? String(max) : '');
    setPage(1);
  };

  const toggleShop = (name: string) => {
    setSelectedShops((prev) =>
      prev.includes(name) ? prev.filter((s) => s !== name) : [...prev, name],
    );
    setPage(1);
  };

  const clearAllFilters = () => {
    setSelectedCategory('');
    setMinPriceInput('');
    setMaxPriceInput('');
    setAppliedMin(null);
    setAppliedMax(null);
    setShopQuery('');
    setSelectedShops([]);
    setInStockOnly(false);
    setPage(1);
    if (searchParams.has('q') || searchParams.has('category')) {
      setSearchParams({});
    }
  };

  const selectedCategoryLabel =
    MOCK_CATEGORIES.find((c) => c.id === selectedCategory)?.label ?? '';

  return (
    <div className="sf-search-page">
      <div className="sf-container">
        {/* Breadcrumb */}
        <nav className="sf-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span aria-hidden="true">›</span>
          <span>{selectedCategoryLabel || 'Sản phẩm'}</span>
          {query && (
            <>
              <span aria-hidden="true">›</span>
              <span className="sf-breadcrumb-current">“{query}”</span>
            </>
          )}
        </nav>

        <div className="sf-search-layout">
          {/* Sidebar Filters */}
          <aside className="sf-filter-sidebar" aria-label="Bộ lọc tìm kiếm">
            <div className="sf-filter-group">
              <h2 className="sf-filter-title">Danh mục</h2>
              <ul className="sf-filter-cat-list">
                <li>
                  <button
                    type="button"
                    className={`sf-filter-cat-btn ${selectedCategory === '' ? 'is-active' : ''}`}
                    onClick={() => {
                      setSelectedCategory('');
                      setPage(1);
                    }}
                  >
                    Tất cả danh mục
                  </button>
                </li>
                {MOCK_CATEGORIES.map((cat) => (
                  <li key={cat.id}>
                    <button
                      type="button"
                      className={`sf-filter-cat-btn ${selectedCategory === cat.id ? 'is-active' : ''}`}
                      onClick={() => {
                        setSelectedCategory(cat.id);
                        setPage(1);
                      }}
                    >
                      {cat.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sf-filter-divider" />

            <div className="sf-filter-group">
              <h2 className="sf-filter-title">Khoảng giá</h2>
              <div className="sf-price-inputs">
                <input
                  type="text"
                  inputMode="numeric"
                  className="sf-price-input"
                  placeholder="Từ"
                  aria-label="Giá tối thiểu"
                  value={minPriceInput}
                  onChange={(e) => setMinPriceInput(e.target.value)}
                />
                <span className="sf-price-dash">-</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="sf-price-input"
                  placeholder="Đến"
                  aria-label="Giá tối đa"
                  value={maxPriceInput}
                  onChange={(e) => setMaxPriceInput(e.target.value)}
                />
              </div>
              <button type="button" className="sf-apply-btn" onClick={applyPriceRange}>
                Áp dụng
              </button>
              <div className="sf-quick-prices">
                <button
                  type="button"
                  className={`sf-quick-chip ${appliedMin === null && appliedMax === 100000 ? 'is-active' : ''}`}
                  onClick={() => applyQuickPrice(null, 100000)}
                >
                  Dưới 100k
                </button>
                <button
                  type="button"
                  className={`sf-quick-chip ${appliedMin === 100000 && appliedMax === 300000 ? 'is-active' : ''}`}
                  onClick={() => applyQuickPrice(100000, 300000)}
                >
                  100k–300k
                </button>
                <button
                  type="button"
                  className={`sf-quick-chip ${appliedMin === 300000 && appliedMax === null ? 'is-active' : ''}`}
                  onClick={() => applyQuickPrice(300000, null)}
                >
                  Trên 300k
                </button>
              </div>
            </div>

            <div className="sf-filter-divider" />

            <div className="sf-filter-group">
              <h2 className="sf-filter-title">Shop</h2>
              <input
                type="search"
                className="sf-shop-filter-input"
                placeholder="Tìm shop..."
                value={shopQuery}
                onChange={(e) => setShopQuery(e.target.value)}
              />
              <ul className="sf-shop-facet-list">
                {shopFacetCounts.map((shop) => (
                  <li key={shop.name} className="sf-shop-facet-item">
                    <label className="sf-shop-facet-label">
                      <input
                        type="checkbox"
                        checked={selectedShops.includes(shop.name)}
                        onChange={() => toggleShop(shop.name)}
                      />
                      <span>{shop.name}</span>
                    </label>
                    <span className="sf-shop-facet-count">({shop.count})</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="sf-filter-divider" />

            <label className="sf-stock-toggle">
              <span>Chỉ hiện sản phẩm còn hàng</span>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => {
                  setInStockOnly(e.target.checked);
                  setPage(1);
                }}
              />
            </label>

            <button type="button" className="sf-clear-btn" onClick={clearAllFilters}>
              Xóa bộ lọc
            </button>
          </aside>

          {/* Results Area */}
          <div className="sf-search-results">
            <div className="sf-results-head">
              <div className="sf-results-summary">
                <h1 className="sf-results-title">
                  {query ? `Kết quả cho “${query}”` : 'Tất cả sản phẩm'}
                </h1>
                <span className="sf-results-count">{filteredProducts.length} sản phẩm</span>
              </div>

              <select
                className="sf-sort-select"
                aria-label="Sắp xếp kết quả"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
              >
                <option value="newest">Sắp xếp: Mới nhất</option>
                <option value="price_asc">Sắp xếp: Giá thấp đến cao</option>
                <option value="price_desc">Sắp xếp: Giá cao đến thấp</option>
                <option value="rating">Sắp xếp: Đánh giá cao</option>
              </select>
            </div>

            {/* Active Filter Chips */}
            {(selectedCategoryLabel || appliedMin !== null || appliedMax !== null || inStockOnly || selectedShops.length > 0) && (
              <div className="sf-active-chips">
                {selectedCategoryLabel && (
                  <button
                    type="button"
                    className="sf-active-chip"
                    onClick={() => setSelectedCategory('')}
                  >
                    {selectedCategoryLabel} ×
                  </button>
                )}
                {(appliedMin !== null || appliedMax !== null) && (
                  <button
                    type="button"
                    className="sf-active-chip"
                    onClick={() => applyQuickPrice(null, null)}
                  >
                    {appliedMin ? `${Math.round(appliedMin / 1000)}k` : '0'}–
                    {appliedMax ? `${Math.round(appliedMax / 1000)}k` : '∞'} ×
                  </button>
                )}
                {inStockOnly && (
                  <button
                    type="button"
                    className="sf-active-chip"
                    onClick={() => setInStockOnly(false)}
                  >
                    Chỉ còn hàng ×
                  </button>
                )}
                {selectedShops.map((shop) => (
                  <button
                    key={shop}
                    type="button"
                    className="sf-active-chip"
                    onClick={() => toggleShop(shop)}
                  >
                    {shop} ×
                  </button>
                ))}
              </div>
            )}

            {pagedProducts.length === 0 ? (
              <div className="sf-empty-state">
                <div className="sf-empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h2 className="sf-empty-title">Không tìm thấy sản phẩm phù hợp</h2>
                <p className="sf-empty-desc">
                  Thử bỏ bớt điều kiện lọc hoặc tìm kiếm với từ khóa khác.
                </p>
                <button type="button" className="sf-empty-cta" onClick={clearAllFilters}>
                  Xóa bộ lọc
                </button>
              </div>
            ) : (
              <>
                <div className="sf-search-grid">
                  {pagedProducts.map((product) => (
                    <Link
                      key={product.id}
                      to={`/products/${product.id}`}
                      className="sf-product-card"
                    >
                      <div className={`sf-product-thumb sf-thumb-${product.tone}`}>
                        {product.discountPercent && (
                          <span className="sf-badge-discount">-{product.discountPercent}%</span>
                        )}
                        {product.outOfStock && (
                          <span className="sf-badge-stock">Hết hàng</span>
                        )}
                        <div className="sf-product-graphic">
                          {renderProductGraphic(product.icon)}
                        </div>
                      </div>
                      <div className="sf-product-body">
                        <h3 className="sf-product-name">{product.name}</h3>
                        <p className="sf-product-price">
                          {product.priceMax
                            ? `${formatPrice(product.price)} - ${formatPrice(product.priceMax)}`
                            : formatPrice(product.price)}
                        </p>
                        <div className="sf-product-meta">
                          <span className="sf-product-shop">{product.shopName}</span>
                          <span className="sf-product-rating">
                            ★ {product.rating.toFixed(1).replace('.', ',')}
                            {product.reviewCount ? ` (${product.reviewCount})` : ''}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="sf-pagination" role="navigation" aria-label="Phân trang">
                    <button
                      type="button"
                      className="sf-page-btn"
                      disabled={currentPage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                    >
                      Trước
                    </button>
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
                      <button
                        key={p}
                        type="button"
                        className={`sf-page-num ${p === currentPage ? 'is-active' : ''}`}
                        onClick={() => setPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      className="sf-page-btn"
                      disabled={currentPage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Sau
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
