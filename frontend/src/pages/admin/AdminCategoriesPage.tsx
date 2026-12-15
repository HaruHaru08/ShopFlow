import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import './AdminCategoriesPage.css';

interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  parentName: string | null;
  level: number;
  productCount: number;
  shopCount: number;
  status: 'active' | 'inactive';
  sortOrder: number;
  createdAt: string;
  children?: Category[];
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set([1, 2]));
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // TODO: Replace with actual API call
        const mockCategories: Category[] = [
          { id: 1, name: 'Điện tử', slug: 'dien-tu', parentId: null, parentName: null, level: 0, productCount: 1250, shopCount: 45, status: 'active', sortOrder: 1, createdAt: '2023-01-15', children: [
            { id: 4, name: 'Điện thoại & Phụ kiện', slug: 'dien-thoai-phu-kien', parentId: 1, parentName: 'Điện tử', level: 1, productCount: 450, shopCount: 20, status: 'active', sortOrder: 1, createdAt: '2023-01-20' },
            { id: 5, name: 'Laptop & Máy tính bảng', slug: 'laptop-may-tinh-bang', parentId: 1, parentName: 'Điện tử', level: 1, productCount: 320, shopCount: 15, status: 'active', sortOrder: 2, createdAt: '2023-01-20' },
            { id: 6, name: 'Thiết bị âm thanh', slug: 'thiet-bi-am-thanh', parentId: 1, parentName: 'Điện tử', level: 1, productCount: 180, shopCount: 10, status: 'active', sortOrder: 3, createdAt: '2023-02-01' },
            { id: 7, name: 'Máy ảnh & Quay phim', slug: 'may-anh-quay-phim', parentId: 1, parentName: 'Điện tử', level: 1, productCount: 150, shopCount: 8, status: 'inactive', sortOrder: 4, createdAt: '2023-02-10' },
            { id: 8, name: 'Thiết bị thông minh', slug: 'thiet-bi-thong-minh', parentId: 1, parentName: 'Điện tử', level: 1, productCount: 150, shopCount: 12, status: 'active', sortOrder: 5, createdAt: '2023-03-01' },
          ]},
          { id: 2, name: 'Thời trang', slug: 'thoi-trang', parentId: null, parentName: null, level: 0, productCount: 2100, shopCount: 78, status: 'active', sortOrder: 2, createdAt: '2023-01-16', children: [
            { id: 9, name: 'Thời trang nam', slug: 'thoi-trang-nam', parentId: 2, parentName: 'Thời trang', level: 1, productCount: 850, shopCount: 35, status: 'active', sortOrder: 1, createdAt: '2023-01-25' },
            { id: 10, name: 'Thời trang nữ', slug: 'thoi-trang-nu', parentId: 2, parentName: 'Thời trang', level: 1, productCount: 920, shopCount: 40, status: 'active', sortOrder: 2, createdAt: '2023-01-25' },
            { id: 11, name: 'Giày dép', slug: 'giay-dep', parentId: 2, parentName: 'Thời trang', level: 1, productCount: 330, shopCount: 18, status: 'active', sortOrder: 3, createdAt: '2023-02-05' },
          ]},
          { id: 3, name: 'Nhà cửa & Đời sống', slug: 'nha-cua-doi-song', parentId: null, parentName: null, level: 0, productCount: 890, shopCount: 32, status: 'active', sortOrder: 3, createdAt: '2023-01-17', children: [
            { id: 12, name: 'Đồ gia dụng', slug: 'do-gia-dung', parentId: 3, parentName: 'Nhà cửa & Đời sống', level: 1, productCount: 340, shopCount: 15, status: 'active', sortOrder: 1, createdAt: '2023-02-15' },
            { id: 13, name: 'Nội thất', slug: 'noi-that', parentId: 3, parentName: 'Nhà cửa & Đời sống', level: 1, productCount: 280, shopCount: 12, status: 'active', sortOrder: 2, createdAt: '2023-02-20' },
            { id: 14, name: 'Đồ trang trí', slug: 'do-trang-tri', parentId: 3, parentName: 'Nhà cửa & Đời sống', level: 1, productCount: 150, shopCount: 8, status: 'inactive', sortOrder: 3, createdAt: '2023-03-05' },
          ]},
          { id: 15, name: 'Sức khỏe & Sắc đẹp', slug: 'suc-khoe-sac-dep', parentId: null, parentName: null, level: 0, productCount: 560, shopCount: 25, status: 'active', sortOrder: 4, createdAt: '2023-01-18' },
          { id: 16, name: 'Thể thao & Du lịch', slug: 'the-thao-du-lich', parentId: null, parentName: null, level: 0, productCount: 430, shopCount: 18, status: 'inactive', sortOrder: 5, createdAt: '2023-01-19' },
          { id: 17, name: 'Ô tô & Xe máy', slug: 'o-to-xe-may', parentId: null, parentName: null, level: 0, productCount: 210, shopCount: 12, status: 'active', sortOrder: 6, createdAt: '2023-01-20' },
        ];
        setCategories(mockCategories);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Lấy danh mục thất bại');
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const filteredCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(search.toLowerCase()) &&
    (statusFilter === 'all' || cat.status === statusFilter)
  );

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setEditName(cat.name);
  };

  const handleSaveEdit = (id: number) => {
    setCategories(prev => prev.map(cat =>
      cat.id === id ? { ...cat, name: editName } : cat
    ));
    setEditingId(null);
    // TODO: Call API to update category
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Xóa danh mục này? Sản phẩm con sẽ bị chuyển về danh mục gốc.')) {
      setCategories(prev => prev.filter(cat => cat.id !== id));
      // TODO: Call API to delete category
    }
  };

  const renderCategoryRow = (cat: Category, depth: number = 0) => {
    const hasChildren = cat.children && cat.children.length > 0;
    const isExpanded = expandedIds.has(cat.id);
    const indent = depth * 24;

    return (
      <tbody key={cat.id}>
        <tr className={`category-row ${depth > 0 ? 'child-row' : ''} ${editingId === cat.id ? 'editing' : ''}`} data-depth={depth} style={{ '--indent': `${indent}px` } as React.CSSProperties}>
          <td className="name-col">
            {hasChildren && (
              <button
                type="button"
                className="expand-toggle"
                onClick={() => toggleExpand(cat.id)}
                aria-expanded={isExpanded}
                aria-label={isExpanded ? 'Thu gọn' : 'Mở rộng'}
              >
                <span className="material-symbols-outlined">{isExpanded ? 'expand_less' : 'chevron_right'}</span>
              </button>
            )}
            {!hasChildren && <span className="expand-placeholder"></span>}
            {editingId === cat.id ? (
              <input
                type="text"
                className="edit-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(cat.id)}
                onBlur={() => handleSaveEdit(cat.id)}
                autoFocus
              />
            ) : (
              <span className="category-name">{cat.name}</span>
            )}
            {depth > 0 && <span className="level-badge">Cấp {depth + 1}</span>}
          </td>
          <td className="slug-col">{cat.slug}</td>
          <td className="stats-col">
            <span className="stat-item">{cat.productCount} SP</span>
            <span className="stat-item">{cat.shopCount} Shop</span>
          </td>
          <td className="text-center sort-col">
            {editingId !== cat.id && (
              <input
                type="number"
                className="sort-input"
                value={cat.sortOrder}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  setCategories(prev => prev.map(c => c.id === cat.id ? { ...c, sortOrder: val } : c));
                }}
                min="0"
              />
            )}
          </td>
          <td className="status-col">
            <select
              value={cat.status}
              onChange={(e) => setCategories(prev => prev.map(c => c.id === cat.id ? { ...c, status: e.target.value as 'active' | 'inactive' } : c))}
              className="status-select"
              disabled={editingId === cat.id}
            >
              <option value="active">Hoạt động</option>
              <option value="inactive">Ẩn</option>
            </select>
          </td>
          <td className="date-col">{cat.createdAt}</td>
          <td className="actions-col">
            {editingId === cat.id ? (
              <div className="action-buttons">
                <button type="button" className="btn-icon btn-save" onClick={() => handleSaveEdit(cat.id)} title="Lưu">
                  <span className="material-symbols-outlined">check</span>
                </button>
                <button type="button" className="btn-icon btn-cancel" onClick={() => setEditingId(null)} title="Hủy">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
            ) : (
              <div className="action-buttons">
                {hasChildren && (
                  <button type="button" className="btn-icon btn-add-child" onClick={() => alert('TODO: Thêm danh mục con')} title="Thêm danh mục con">
                    <span className="material-symbols-outlined">add</span>
                  </button>
                )}
                <button type="button" className="btn-icon btn-edit" onClick={() => handleEdit(cat)} title="Chỉnh sửa">
                  <span className="material-symbols-outlined">edit</span>
                </button>
                <button type="button" className="btn-icon btn-delete" onClick={() => handleDelete(cat.id)} title="Xóa">
                  <span className="material-symbols-outlined">delete</span>
                </button>
              </div>
            )}
          </td>
        </tr>
        {hasChildren && isExpanded && cat.children && cat.children.map(child => renderCategoryRow(child, depth + 1))}
      </tbody>
    );
  };

  if (loading) {
    return (
      <div className="admin-categories-page">
        <div className="loading-state"><div className="spinner"></div><p>Đang tải danh mục...</p></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-categories-page">
        <div className="error-state"><span className="material-symbols-outlined">error</span><p>{error}</p></div>
      </div>
    );
  }

  return (
    <section className="admin-categories-page">
      <header className="page-header">
        <div className="header-left">
          <h1 className="page-title">Quản lý danh mục</h1>
          <p className="page-subtitle">Cấu trúc danh mục sản phẩm đa cấp</p>
        </div>
        <div className="header-right">
          <Link to="/admin/categories/new" className="btn btn-primary">
            <span className="material-symbols-outlined">add</span>
            Thêm danh mục gốc
          </Link>
        </div>
      </header>

      <div className="toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="material-symbols-outlined">search</span>
            <input type="text" placeholder="Tìm kiếm danh mục..." value={search} onChange={(e) => setSearch(e.target.value)} className="search-input" />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Ẩn</option>
          </select>
        </div>
        <div className="toolbar-right">
          <span className="results-count">{filteredCategories.length} danh mục</span>
        </div>
      </div>

      <div className="table-card">
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th className="name-col" style={{ minWidth: '300px' }}>Tên danh mục</th>
                <th className="slug-col">Slug</th>
                <th className="stats-col">Thống kê</th>
                <th className="text-center sort-col" style={{ width: '80px' }}>Thứ tự</th>
                <th className="status-col" style={{ width: '130px' }}>Trạng thái</th>
                <th className="date-col" style={{ width: '120px' }}>Ngày tạo</th>
                <th className="actions-col" style={{ width: '120px' }}>Thao tác</th>
              </tr>
            </thead>
            {filteredCategories.map(cat => renderCategoryRow(cat))}
          </table>
        </div>
        {filteredCategories.length === 0 && (
          <div className="empty-state">
            <span className="material-symbols-outlined">category</span>
            <p>Không tìm thấy danh mục nào</p>
          </div>
        )}
      </div>
    </section>
  );
}