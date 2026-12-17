import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './AdminShopsPage.css';

interface Shop {
  id: number;
  name: string;
  owner: string;
  ownerEmail: string;
  ownerPhone: string;
  location: string;
  category: string;
  status: 'active' | 'pending' | 'rejected' | 'suspended';
  products: number;
  orders: number;
  revenue: number;
  createdAt: string;
  avatar: string;
  taxId: string;
  warehouseAddress: string;
  documents: Array<{ name: string; size: string; verified: boolean }>;
}

const MOCK_SHOPS: Shop[] = [
  {
    id: 1, name: 'Gia Dụng Xanh Official', owner: 'Trần Minh Tuấn',
    ownerEmail: 'tuan@giadungxanh.vn', ownerPhone: '0903 456 789',
    location: 'TP. Hồ Chí Minh', category: 'Đồ gia dụng', status: 'pending',
    products: 42, orders: 123, revenue: 45000000, createdAt: '09/12/2026',
    avatar: 'GD', taxId: '0316842910',
    warehouseAddress: '182 Lý Thường Kiệt, Phường 14, Quận 10, TP. Hồ Chí Minh',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,4 MB', verified: true }]
  },
  {
    id: 2, name: 'TechZone VN', owner: 'Nguyễn Hoàng Long',
    ownerEmail: 'long@techzone.vn', ownerPhone: '0918 223 445',
    location: 'Hà Nội', category: 'Điện tử', status: 'active',
    products: 318, orders: 2456, revenue: 1250000000, createdAt: '14/05/2025',
    avatar: 'TZ', taxId: '0109876543',
    warehouseAddress: '45 Trần Duy Hưng, Cầu Giấy, Hà Nội',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '2,1 MB', verified: true }]
  },
  {
    id: 3, name: 'Lumina Beauty', owner: 'Lê Thị Thu Hà',
    ownerEmail: 'ha@luminabeauty.vn', ownerPhone: '0987 654 321',
    location: 'Đà Nẵng', category: 'Mỹ phẩm', status: 'active',
    products: 205, orders: 1890, revenue: 890000000, createdAt: '22/08/2025',
    avatar: 'LM', taxId: '0401234567',
    warehouseAddress: '89 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,8 MB', verified: true }]
  },
  {
    id: 4, name: 'Tiệm Sách Phương Nam', owner: 'Võ Ngọc Bảo',
    ownerEmail: 'bao@phuongnam.vn', ownerPhone: '0909 812 345',
    location: 'TP. Hồ Chí Minh', category: 'Sách', status: 'pending',
    products: 124, orders: 567, revenue: 120000000, createdAt: '08/12/2026',
    avatar: 'PN', taxId: '0312345678',
    warehouseAddress: '234 Nguyễn Trãi, Quận 5, TP. Hồ Chí Minh',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '900 KB', verified: true }]
  },
  {
    id: 5, name: 'Vibe Sneaker Studio', owner: 'Phạm Gia Huy',
    ownerEmail: 'huy@vibesneaker.vn', ownerPhone: '0932 118 990',
    location: 'Cần Thơ', category: 'Thời trang', status: 'rejected',
    products: 12, orders: 8, revenue: 4500000, createdAt: '07/12/2026',
    avatar: 'VS', taxId: '1805566778',
    warehouseAddress: '56 Đường 3/2, Ninh Kiều, Cần Thơ',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '500 KB', verified: false }]
  },
  {
    id: 6, name: 'Phụ Kiện Giá Sỉ 24h', owner: 'Đỗ Văn Khánh',
    ownerEmail: 'khanh@phukiensi.vn', ownerPhone: '0965 771 234',
    location: 'Hải Phòng', category: 'Phụ kiện', status: 'suspended',
    products: 89, orders: 2345, revenue: 340000000, createdAt: '19/03/2025',
    avatar: 'PK', taxId: '0208877665',
    warehouseAddress: '12 Lê Hồng Phong, Hồng Bàng, Hải Phòng',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,2 MB', verified: true }]
  },
  {
    id: 7, name: 'Nhà Sách 123', owner: 'Lê Văn Cường',
    ownerEmail: 'cuong.le@books.com', ownerPhone: '0912 345 678',
    location: 'Hà Nội', category: 'Sách', status: 'pending',
    products: 120, orders: 89, revenue: 45000000, createdAt: '10/01/2024',
    avatar: 'NS', taxId: '0101122334',
    warehouseAddress: '78 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '800 KB', verified: true }]
  },
  {
    id: 8, name: 'Điện Máy Việt', owner: 'Phạm Thị Dung',
    ownerEmail: 'dung.pham@dienmay.vn', ownerPhone: '0988 776 554',
    location: 'TP. Hồ Chí Minh', category: 'Điện máy', status: 'active',
    products: 200, orders: 1234, revenue: 2500000000, createdAt: '05/09/2023',
    avatar: 'DM', taxId: '0319988776',
    warehouseAddress: '345 Cách Mạng Tháng 8, Quận 10, TP. Hồ Chí Minh',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '2,5 MB', verified: true }]
  },
  {
    id: 9, name: 'Mỹ Phẩm Lan', owner: 'Hoàng Văn Em',
    ownerEmail: 'em.hoang@beauty.vn', ownerPhone: '0977 112 233',
    location: 'Đà Nẵng', category: 'Mỹ phẩm', status: 'rejected',
    products: 35, orders: 12, revenue: 12000000, createdAt: '18/01/2024',
    avatar: 'MP', taxId: '0409988776',
    warehouseAddress: '67 Lê Duẩn, Thanh Khê, Đà Nẵng',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '600 KB', verified: false }]
  },
  {
    id: 10, name: 'Thể Thao Pro', owner: 'Vũ Thị Phương',
    ownerEmail: 'phuong.vu@sports.vn', ownerPhone: '0933 445 566',
    location: 'Cần Thơ', category: 'Thể thao', status: 'active',
    products: 67, orders: 345, revenue: 180000000, createdAt: '01/12/2023',
    avatar: 'TT', taxId: '1803344556',
    warehouseAddress: '123 30/4, Ninh Kiều, Cần Thơ',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,1 MB', verified: true }]
  },
  {
    id: 11, name: 'Đồ Ăn Nhanh 88', owner: 'Đặng Văn Giang',
    ownerEmail: 'giang.dang@food.vn', ownerPhone: '0922 334 455',
    location: 'Hải Phòng', category: 'Đồ ăn', status: 'suspended',
    products: 25, orders: 567, revenue: 340000000, createdAt: '20/11/2023',
    avatar: 'DA', taxId: '0205566778',
    warehouseAddress: '456 Trần Phú, Ngô Quyền, Hải Phòng',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,0 MB', verified: true }]
  },
  {
    id: 12, name: 'Nội Thất HOME', owner: 'Bùi Thị Hạnh',
    ownerEmail: 'hanh.bui@home.vn', ownerPhone: '0911 223 344',
    location: 'Hà Nội', category: 'Nội thất', status: 'pending',
    products: 42, orders: 78, revenue: 56000000, createdAt: '05/01/2024',
    avatar: 'NT', taxId: '0104455667',
    warehouseAddress: '890 Nguyễn Xiển, Thanh Trì, Hà Nội',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '1,3 MB', verified: true }]
  },
  {
    id: 13, name: 'Shop Đồ Handmade', owner: 'Ngô Văn Ích',
    ownerEmail: 'ich.ngo@craft.vn', ownerPhone: '0900 112 233',
    location: 'TP. Hồ Chí Minh', category: 'Handmade', status: 'active',
    products: 150, orders: 234, revenue: 89000000, createdAt: '15/10/2023',
    avatar: 'DH', taxId: '0311122334',
    warehouseAddress: '112 Võ Văn Tần, Quận 3, TP. Hồ Chí Minh',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '900 KB', verified: true }]
  },
  {
    id: 14, name: 'Thú Cưng Yêu', owner: 'Đinh Thị Kim',
    ownerEmail: 'kim.dinh@pet.vn', ownerPhone: '0989 998 877',
    location: 'Đà Nẵng', category: 'Thú cưng', status: 'active',
    products: 30, orders: 145, revenue: 67000000, createdAt: '20/12/2023',
    avatar: 'TC', taxId: '0405566778',
    warehouseAddress: '234 Nguyễn Lương Bằng, Liên Chiểu, Đà Nẵng',
    documents: [{ name: 'giay-phep-kinh-doanh.pdf', size: '700 KB', verified: true }]
  },
];

const STATUS_TABS = [
  { value: 'all', label: 'Tất cả', count: 1245 },
  { value: 'pending', label: 'Chờ duyệt', count: 14 },
  { value: 'active', label: 'Đang hoạt động', count: 1186 },
  { value: 'rejected', label: 'Bị từ chối', count: 28 },
  { value: 'suspended', label: 'Bị khóa', count: 17 },
] as const;

type StatusTab = typeof STATUS_TABS[number]['value'];

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    active: 'Đang hoạt động',
    pending: 'Chờ duyệt',
    rejected: 'Bị từ chối',
    suspended: 'Bị khóa',
  };
  return labels[status] || status;
};

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'status-success',
    pending: 'status-warning',
    rejected: 'status-danger',
    suspended: 'status-neutral',
  };
  return classes[status] || 'status-neutral';
};

const getAvatarBgClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'avatar-success',
    pending: 'avatar-warning',
    rejected: 'avatar-danger',
    suspended: 'avatar-neutral',
  };
  return classes[status] || 'avatar-success';
};

const getDotClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'dot-success',
    pending: 'dot-warning',
    rejected: 'dot-danger',
    suspended: 'dot-neutral',
  };
  return classes[status] || 'dot-neutral';
};

type ModalType = 'approve' | 'reject' | 'lock' | 'unlock' | 'delete';

interface ModalState {
  type: ModalType;
  shop: Shop | null;
}

export default function AdminShopsPage() {
  const [shops, setShops] = useState<Shop[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<StatusTab>('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [modal, setModal] = useState<ModalState | null>(null);
  const [drawerShop, setDrawerShop] = useState<Shop | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShops(MOCK_SHOPS);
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

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeDrawer();
        closeModal();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  const filteredShops = shops.filter((shop) => {
    const matchesSearch = shop.name.toLowerCase().includes(search.toLowerCase()) ||
      shop.owner.toLowerCase().includes(search.toLowerCase()) ||
      shop.ownerEmail.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = activeTab === 'all' || shop.status === activeTab;
    return matchesSearch && matchesStatus;
  });

  const sortedShops = [...filteredShops].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt.split('/').reverse().join('-')).getTime() - new Date(a.createdAt.split('/').reverse().join('-')).getTime();
    if (sortBy === 'products') return b.products - a.products;
    if (sortBy === 'name') return a.name.localeCompare(b.name, 'vi');
    return 0;
  });

  const itemsPerPage = 6;
  const totalPages = Math.ceil(sortedShops.length / itemsPerPage);
  const paginatedShops = sortedShops.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const openModal = (type: ModalType, shop: Shop) => {
    setModal({ type, shop });
    setOpenDropdownId(null);
  };

  const closeModal = () => setModal(null);

  const openDrawer = (shop: Shop) => {
    setDrawerShop(shop);
    setOpenDropdownId(null);
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    setDrawerShop(null);
    document.body.style.overflow = '';
  };

  const confirmAction = () => {
    if (!modal?.shop) return;
    const { type, shop } = modal;
    let newStatus: Shop['status'] = shop.status;
    if (type === 'approve') newStatus = 'active';
    else if (type === 'reject') newStatus = 'rejected';
    else if (type === 'lock') newStatus = 'suspended';
    else if (type === 'unlock') newStatus = 'active';
    setShops(prev => prev.map(s => s.id === shop.id ? { ...s, status: newStatus } : s));
    closeModal();
    // TODO: Call API to update shop status
  };

  const confirmDrawerAction = (action: 'approve' | 'reject') => {
    if (!drawerShop) return;
    const newStatus = action === 'approve' ? 'active' : 'rejected';
    setShops(prev => prev.map(s => s.id === drawerShop.id ? { ...s, status: newStatus } : s));
    closeDrawer();
    // TODO: Call API
  };

  const renderSkeletonRows = () => (
    <tbody>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i}>
          {Array.from({ length: 7 }).map((_, j) => (
            <td key={j}><div className="skeleton" style={{ height: '16px', width: j === 0 ? '150px' : j === 1 ? '120px' : j === 2 ? '140px' : j === 3 ? '100px' : j === 4 ? '60px' : j === 5 ? '120px' : '80px' }} /></td>
          ))}
        </tr>
      ))}
    </tbody>
  );

  if (loading) {
    return (
      <section className="admin-shops-page" aria-busy="true">
        <div className="page-heading">
          <div className="page-heading-left">
            <h1 className="page-title skeleton"></h1>
            <p className="page-subtitle skeleton"></p>
          </div>
          <button type="button" className="btn-export skeleton" style={{ width: '140px' }}></button>
        </div>
        <div className="card">
          <div className="tabs skeleton" style={{ height: '48px' }}></div>
          <div className="toolbar">
            <div className="search-box skeleton" style={{ flex: 1 }}></div>
            <div className="filter-select skeleton" style={{ width: '180px' }}></div>
            <div className="filter-select skeleton" style={{ width: '180px' }}></div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {['Shop', 'Chủ shop', 'Liên hệ', 'Ngày đăng ký', 'Sản phẩm', 'Trạng thái', 'Hành động'].map((_, i) => (
                    <th key={i} className="skeleton"></th>
                  ))}
                </tr>
              </thead>
              {renderSkeletonRows()}
            </table>
          </div>
          <div className="pagination skeleton" style={{ height: '48px' }}></div>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-shops-page">
      {/* Page Heading */}
      <div className="page-heading">
        <div className="page-heading-left">
          <h1 className="page-title">Quản lý shop</h1>
          <p className="page-subtitle">Duyệt hồ sơ gian hàng mới, theo dõi trạng thái và khóa shop vi phạm.</p>
        </div>
        <button type="button" className="btn-export">
          <svg className="btn-export-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          <span>Xuất danh sách</span>
        </button>
      </div>

      {/* Single White Card */}
      <div className="card" role="region" aria-label="Danh sách quản lý shop">
        {/* a. Underline-style Tabs with Count Badges */}
        <div role="tablist" aria-label="Trạng thái shop" className="tabs">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={activeTab === tab.value}
              type="button"
              className={`tab ${activeTab === tab.value ? 'active' : ''}`}
              onClick={() => { setActiveTab(tab.value); setCurrentPage(1); }}
            >
              <span>{tab.label}</span>
              <span className="tab-count">{tab.count.toLocaleString('vi-VN')}</span>
            </button>
          ))}
        </div>

        {/* b. Toolbar Row: Stretching Search Input + Two Selects */}
        <div className="toolbar">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="search"
              aria-label="Tìm theo tên shop hoặc chủ shop"
              placeholder="Tìm theo tên shop hoặc chủ shop…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>

          <select
            aria-label="Lọc ngày đăng ký"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="filter-select"
          >
            <option value="all">Ngày đăng ký: Tất cả</option>
            <option value="7days">7 ngày qua</option>
            <option value="30days">30 ngày qua</option>
          </select>

          <select
            aria-label="Sắp xếp danh sách"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="newest">Mới đăng ký trước</option>
            <option value="products">Nhiều sản phẩm nhất</option>
            <option value="name">Tên shop A–Z</option>
          </select>
        </div>

        {/* c. Table with Light Gray Header Row */}
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Shop</th>
                <th scope="col">Chủ shop</th>
                <th scope="col">Liên hệ</th>
                <th scope="col">Ngày đăng ký</th>
                <th scope="col" className="text-right">Sản phẩm</th>
                <th scope="col">Trạng thái</th>
                <th scope="col" className="text-right actions-col">Hành động</th>
              </tr>
            </thead>
            <tbody className={paginatedShops.length === 0 ? 'empty' : ''}>
              {paginatedShops.length === 0 ? (
                <tr>
                  <td colSpan={7} className="empty-state">
                    <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                    <p>Không tìm thấy shop nào</p>
                    <button type="button" className="btn-primary" onClick={() => { /* TODO: navigate to create */ }}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      Tạo shop đầu tiên
                    </button>
                  </td>
                </tr>
              ) : (
                paginatedShops.map((shop) => (
                  <tr key={shop.id} className="shop-row">
                    <td>
                      <div className="shop-cell">
                        <span className={`shop-avatar ${getAvatarBgClass(shop.status)}`} aria-hidden="true">{shop.avatar}</span>
                        <div className="shop-info">
                          <Link to={`/admin/shops/${shop.id}`} className="shop-name-link" onClick={(e) => { e.preventDefault(); openDrawer(shop); }}>
                            <span className="shop-name">{shop.name}</span>
                          </Link>
                          <span className="shop-location">{shop.location}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="owner-info">
                        <span className="owner-name">{shop.owner}</span>
                      </div>
                    </td>
                    <td>
                      <div className="contact-info">
                        <span className="contact-email">{shop.ownerEmail}</span>
                        <span className="contact-phone">{shop.ownerPhone}</span>
                      </div>
                    </td>
                    <td className="date-col">{shop.createdAt}</td>
                    <td className="text-right products-col">{shop.products}</td>
                    <td>
                      <span className={`status-badge ${getStatusClass(shop.status)}`}>
                        <span className={`status-dot ${getDotClass(shop.status)}`} aria-hidden="true"></span>
                        {getStatusLabel(shop.status)}
                      </span>
                    </td>
                    <td>
                      <div className="action-menu" ref={dropdownRef}>
                        <button
                          type="button"
                          className="action-trigger"
                          aria-label="Thao tác khác"
                          aria-expanded={openDropdownId === shop.id}
                          aria-haspopup="true"
                          onClick={() => setOpenDropdownId(openDropdownId === shop.id ? null : shop.id)}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="1" />
                            <circle cx="12" cy="5" r="1" />
                            <circle cx="12" cy="19" r="1" />
                          </svg>
                        </button>
                        <div className={`action-dropdown ${openDropdownId === shop.id ? 'open' : ''}`} role="menu">
                          <button
                            type="button"
                            className="action-item"
                            role="menuitem"
                            onClick={() => openDrawer(shop)}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                              <circle cx="12" cy="12" r="3" />
                            </svg>
                            Xem chi tiết
                          </button>
                          <Link to={`/admin/shops/${shop.id}/edit`} className="action-item" role="menuitem">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                            </svg>
                            Chỉnh sửa
                          </Link>
                          <hr className="action-divider" />
                          {shop.status !== 'active' && (
                            <button
                              type="button"
                              className="action-item action-approve"
                              role="menuitem"
                              onClick={() => openModal('approve', shop)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                <polyline points="22 4 12 14.01 9 11.01" />
                              </svg>
                              Duyệt / Kích hoạt
                            </button>
                          )}
                          {shop.status === 'active' && (
                            <button
                              type="button"
                              className="action-item action-suspend"
                              role="menuitem"
                              onClick={() => openModal('lock', shop)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="6" y="4" width="12" height="16" rx="2" />
                                <line x1="6" y1="8" x2="18" y2="8" />
                                <line x1="10" y1="12" x2="10.01" y2="12" />
                                <line x1="14" y1="12" x2="14.01" y2="12" />
                              </svg>
                              Tạm khóa
                            </button>
                          )}
                          {shop.status === 'suspended' && (
                            <button
                              type="button"
                              className="action-item action-approve"
                              role="menuitem"
                              onClick={() => openModal('unlock', shop)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                              </svg>
                              Mở khóa
                            </button>
                          )}
                          {shop.status !== 'rejected' && (
                            <button
                              type="button"
                              className="action-item action-reject"
                              role="menuitem"
                              onClick={() => openModal('reject', shop)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <circle cx="12" cy="12" r="10" />
                                <line x1="15" y1="9" x2="9" y2="15" />
                                <line x1="9" y1="9" x2="15" y2="15" />
                              </svg>
                              Từ chối
                            </button>
                          )}
                          <hr className="action-divider" />
                          <button
                            type="button"
                            className="action-item action-delete"
                            role="menuitem"
                            onClick={() => openModal('delete', shop)}
                          >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                            </svg>
                            Xóa shop
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="pagination">
          <span className="pagination-info">Hiển thị {((currentPage - 1) * itemsPerPage) + 1}–{Math.min(currentPage * itemsPerPage, sortedShops.length)} trên {sortedShops.length.toLocaleString('vi-VN')} shop</span>
          <div className="pagination-controls">
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => p - 1)}
              aria-label="Trang trước"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                type="button"
                className={`page-btn page-number ${currentPage === page ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
                aria-label={`Trang ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => p + 1)}
              aria-label="Trang sau"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Shop Detail Drawer */}
      {drawerShop && (
        <div
          className="drawer-overlay"
          onClick={closeDrawer}
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-shop-title"
        >
          <aside className="drawer" ref={drawerRef} onClick={e => e.stopPropagation()}>
            {/* Drawer Header */}
            <div className="drawer-header">
              <h1 id="drawer-shop-title" className="drawer-title">Chi tiết shop &amp; chủ shop</h1>
              <button
                type="button"
                className="drawer-close"
                onClick={closeDrawer}
                aria-label="Đóng ngăn chi tiết"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Drawer Body */}
            <div className="drawer-body">
              {/* Shop Identity */}
              <div className="shop-identity">
                <span className={`drawer-avatar ${getAvatarBgClass(drawerShop.status)}`} aria-hidden="true">{drawerShop.avatar}</span>
                <div className="shop-identity-info">
                  <span className="drawer-shop-name">{drawerShop.name}</span>
                  <div className="drawer-status-row">
                    <span className={`status-badge ${getStatusClass(drawerShop.status)}`}>
                      <span className={`status-dot ${getDotClass(drawerShop.status)}`} aria-hidden="true"></span>
                      {getStatusLabel(drawerShop.status)}
                    </span>
                    <span className="drawer-location">{drawerShop.location}</span>
                  </div>
                </div>
              </div>

              {/* Owner & Contact Boxes */}
              <div className="info-section">
                <div className="info-box full-width">
                  <span className="info-label">Chủ shop &amp; liên hệ</span>
                  <span className="info-value">{drawerShop.owner}</span>
                  <span className="info-detail">{drawerShop.ownerEmail} • <span className="tabular-nums">{drawerShop.ownerPhone}</span></span>
                </div>

                <div className="info-grid">
                  <div className="info-box">
                    <span className="info-label">Ngày đăng ký</span>
                    <span className="info-value tabular-nums">{drawerShop.createdAt}</span>
                  </div>
                  <div className="info-box">
                    <span className="info-label">Mã số thuế</span>
                    <span className="info-value tabular-nums">{drawerShop.taxId}</span>
                  </div>
                </div>

                <div className="info-box full-width">
                  <span className="info-label">Địa chỉ kho hàng</span>
                  <span className="info-address">{drawerShop.warehouseAddress}</span>
                </div>
              </div>

              {/* Summary Tiles */}
              <div className="summary-grid">
                <div className="summary-tile">
                  <span className="info-label">Sản phẩm dự kiến</span>
                  <span className="summary-value tabular-nums">{drawerShop.products}</span>
                </div>
                <div className="summary-tile">
                  <span className="info-label">Danh mục chính</span>
                  <span className="summary-category">{drawerShop.category}</span>
                </div>
              </div>

              {/* Attached Verification Document */}
              <div className="documents-section">
                <span className="section-title">Hồ sơ pháp lý đính kèm</span>
                {drawerShop.documents.map((doc, idx) => (
                  <div key={idx} className="document-item">
                    <div className="document-info">
                      <span className="document-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                          <polyline points="14 2 14 8 20 8" />
                        </svg>
                      </span>
                      <div className="document-details">
                        <span className="document-name">{doc.name}</span>
                        <span className="document-meta">{doc.size} • {doc.verified ? 'Đã xác minh' : 'Chưa xác minh'}</span>
                      </div>
                    </div>
                    <button type="button" className="btn-document-view">Xem</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="drawer-footer">
              <button
                type="button"
                className="btn-drawer-reject"
                onClick={() => confirmDrawerAction('reject')}
              >
                Từ chối
              </button>
              <button
                type="button"
                className="btn-drawer-approve"
                onClick={() => confirmDrawerAction('approve')}
              >
                Duyệt shop
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Centered Modals */}
      {modal && (
        <div className="modal-overlay" onClick={closeModal} role="dialog" aria-modal="true" aria-labelledby={modal.type === 'approve' ? 'approve-modal-title' : modal.type === 'reject' ? 'reject-modal-title' : modal.type === 'lock' ? 'lock-modal-title' : modal.type === 'unlock' ? 'unlock-modal-title' : 'delete-modal-title'}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            {/* Icon Badge */}
            <div className={`modal-icon-badge ${modal.type === 'approve' ? 'icon-success' : modal.type === 'reject' ? 'icon-danger' : modal.type === 'lock' ? 'icon-danger' : modal.type === 'unlock' ? 'icon-primary' : 'icon-danger'}`}>
              {modal.type === 'approve' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              )}
              {modal.type === 'reject' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              )}
              {modal.type === 'lock' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
              )}
              {modal.type === 'unlock' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                  <path d="M7 11V7a5 5 0 0 1 9.9-1" />
                </svg>
              )}
              {modal.type === 'delete' && (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
              )}
            </div>

            <div className="modal-content">
              <h2 id={modal.type === 'approve' ? 'approve-modal-title' : modal.type === 'reject' ? 'reject-modal-title' : modal.type === 'lock' ? 'lock-modal-title' : modal.type === 'unlock' ? 'unlock-modal-title' : 'delete-modal-title'} className="modal-title">
                {modal.type === 'approve' && 'Xác nhận duyệt shop?'}
                {modal.type === 'reject' && 'Xác nhận từ chối shop?'}
                {modal.type === 'lock' && 'Xác nhận khóa shop?'}
                {modal.type === 'unlock' && 'Xác nhận mở khóa shop?'}
                {modal.type === 'delete' && 'Xác nhận xóa shop?'}
              </h2>
              <p className="modal-message">
                {modal.type === 'approve' && `Bạn có chắc muốn phê duyệt gian hàng <strong>${modal.shop?.name}</strong> (Chủ shop: ${modal.shop?.owner})? Shop sẽ chuyển sang trạng thái <strong className="text-success">Đang hoạt động</strong> và có thể mở bán ngay lập tức.`}
                {modal.type === 'reject' && `Hồ sơ đăng ký của <strong>${modal.shop?.name}</strong> sẽ bị từ chối và hệ thống sẽ gửi email thông báo lý do đến <span className="text-dark">${modal.shop?.ownerEmail}</span>.`}
                {modal.type === 'lock' && `Gian hàng <strong>${modal.shop?.name}</strong> (Chủ shop: ${modal.shop?.owner}) sẽ bị tạm khóa và toàn bộ <strong className="text-error tabular-nums">${modal.shop?.products} sản phẩm</strong> sẽ bị ẩn khỏi sàn cho đến khi được mở khóa.`}
                {modal.type === 'unlock' && `Gian hàng <strong>${modal.shop?.name}</strong> (Chủ shop: ${modal.shop?.owner}) sẽ được khôi phục trạng thái <strong className="text-success">Đang hoạt động</strong> và hiển thị lại <strong className="tabular-nums">${modal.shop?.products} sản phẩm</strong> trên sàn.`}
                {modal.type === 'delete' && `Bạn có chắc chắn muốn xóa shop <strong>${modal.shop?.name}</strong>? Hành động này không thể hoàn tác. Tất cả dữ liệu liên quan (sản phẩm, đơn hàng, đánh giá) sẽ bị xóa vĩnh viễn.`}
              </p>

              {(modal.type === 'reject' || modal.type === 'lock') && (
                <div className="modal-reason">
                  <label htmlFor={modal.type === 'reject' ? 'reject-reason' : 'lock-reason'} className="modal-reason-label">
                    {modal.type === 'reject' ? 'Lý do từ chối' : 'Lý do khóa shop'} <span className="required">*</span>
                  </label>
                  <textarea
                    id={modal.type === 'reject' ? 'reject-reason' : 'lock-reason'}
                    className="modal-reason-input"
                    placeholder={modal.type === 'reject' ? 'Ví dụ: Thiếu giấy phép kinh doanh hoặc thông tin địa chỉ kho chưa hợp lệ…' : 'Nhập lý do vi phạm chính sách sàn hoặc ghi chú xử lý…'}
                    rows={3}
                    required
                  />
                </div>
              )}

              {modal.type === 'unlock' && (
                <div className="modal-reason">
                  <label htmlFor="unlock-note" className="modal-reason-label">
                    Ghi chú mở khóa (tùy chọn)
                  </label>
                  <textarea
                    id="unlock-note"
                    className="modal-reason-input"
                    placeholder="Ví dụ: Shop đã bổ sung đầy đủ chứng từ và khắc phục vi phạm…"
                    rows={2}
                  />
                </div>
              )}
            </div>

            <footer className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={closeModal}>
                Hủy
              </button>
              <button
                type="button"
                className={`btn ${modal.type === 'delete' ? 'btn-danger' : modal.type === 'reject' ? 'btn-danger' : modal.type === 'lock' ? 'btn-danger' : 'btn-primary'}`}
                onClick={confirmAction}
                disabled={modal.type === 'reject' || modal.type === 'lock'}
              >
                {modal.type === 'approve' && 'Duyệt shop'}
                {modal.type === 'reject' && 'Từ chối shop'}
                {modal.type === 'lock' && 'Khóa shop'}
                {modal.type === 'unlock' && 'Mở khóa shop'}
                {modal.type === 'delete' && 'Xóa vĩnh viễn'}
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}