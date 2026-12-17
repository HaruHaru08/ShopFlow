import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import './AdminCategoriesPage.css';

type CategoryStatus = 'active' | 'inactive';
type IconName =
  | 'drag'
  | 'chevronDown'
  | 'chevronRight'
  | 'plus'
  | 'search'
  | 'tshirt'
  | 'pants'
  | 'shoes'
  | 'monitor'
  | 'smartphone'
  | 'laptop'
  | 'headphones'
  | 'home'
  | 'sparkle'
  | 'heart'
  | 'edit'
  | 'trash'
  | 'box';

type IconTone = 'lavender' | 'blue' | 'mint' | 'rose' | 'amber' | 'neutral';

interface Category {
  id: number;
  name: string;
  slug: string;
  parentId: number | null;
  productCount: number;
  status: CategoryStatus;
  sortOrder: number;
  description: string;
  icon: IconName;
  iconTone: IconTone;
  iconFile: string;
  createdAt: string;
}

interface CategoryNode extends Category {
  children: CategoryNode[];
}

interface CategoryDraft {
  name: string;
  parentId: number | null;
  description: string;
  sortOrder: string;
  status: CategoryStatus;
  icon: IconName;
  iconTone: IconTone;
  iconFile: string;
}

const DEFAULT_SELECTED_ID = 9;

// TODO: Replace mock categories with API data when backend category endpoints are available.
const MOCK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: 'Thời trang',
    slug: 'thoi-trang',
    parentId: null,
    productCount: 1240,
    status: 'active',
    sortOrder: 1,
    description: 'Thời trang nam, nữ, giày dép và phụ kiện thời trang chính hãng trên toàn sàn.',
    icon: 'tshirt',
    iconTone: 'lavender',
    iconFile: 'icon-thoi-trang.svg',
    createdAt: '2023-01-15',
  },
  {
    id: 6,
    name: 'Áo',
    slug: 'ao',
    parentId: 1,
    productCount: 520,
    status: 'active',
    sortOrder: 1,
    description: 'Áo thun, áo sơ mi, áo khoác và các loại áo thời trang cho nam và nữ.',
    icon: 'tshirt',
    iconTone: 'neutral',
    iconFile: 'icon-ao.svg',
    createdAt: '2023-01-20',
  },
  {
    id: 7,
    name: 'Quần',
    slug: 'quan',
    parentId: 1,
    productCount: 410,
    status: 'active',
    sortOrder: 2,
    description: 'Quần jean, quần tây, quần short và quần thời trang cho nam và nữ.',
    icon: 'pants',
    iconTone: 'neutral',
    iconFile: 'icon-quan.svg',
    createdAt: '2023-01-20',
  },
  {
    id: 8,
    name: 'Giày dép',
    slug: 'giay-dep',
    parentId: 1,
    productCount: 310,
    status: 'active',
    sortOrder: 3,
    description: 'Giày thể thao, giày tây, dép và phụ kiện giày dép thời trang.',
    icon: 'shoes',
    iconTone: 'neutral',
    iconFile: 'icon-giay-dep.svg',
    createdAt: '2023-02-01',
  },
  {
    id: 2,
    name: 'Điện tử',
    slug: 'dien-tu',
    parentId: null,
    productCount: 860,
    status: 'active',
    sortOrder: 2,
    description: 'Điện thoại, laptop, máy tính bảng và thiết bị điện tử chính hãng.',
    icon: 'monitor',
    iconTone: 'blue',
    iconFile: 'icon-dien-tu.svg',
    createdAt: '2023-01-16',
  },
  {
    id: 9,
    name: 'Điện thoại',
    slug: 'dien-thoai',
    parentId: 2,
    productCount: 380,
    status: 'active',
    sortOrder: 1,
    description:
      'Điện thoại thông minh, máy tính bảng và thiết bị di động chính hãng trên toàn sàn.',
    icon: 'smartphone',
    iconTone: 'neutral',
    iconFile: 'icon-dien-thoai.svg',
    createdAt: '2023-01-25',
  },
  {
    id: 10,
    name: 'Laptop',
    slug: 'laptop',
    parentId: 2,
    productCount: 290,
    status: 'active',
    sortOrder: 2,
    description: 'Laptop văn phòng, laptop gaming và máy tính xách tay chính hãng.',
    icon: 'laptop',
    iconTone: 'neutral',
    iconFile: 'icon-laptop.svg',
    createdAt: '2023-02-05',
  },
  {
    id: 11,
    name: 'Phụ kiện',
    slug: 'phu-kien',
    parentId: 2,
    productCount: 190,
    status: 'active',
    sortOrder: 3,
    description: 'Tai nghe, sạc, cáp và phụ kiện công nghệ chính hãng.',
    icon: 'headphones',
    iconTone: 'neutral',
    iconFile: 'icon-phu-kien.svg',
    createdAt: '2023-02-10',
  },
  {
    id: 3,
    name: 'Nhà cửa & Đời sống',
    slug: 'nha-cua-doi-song',
    parentId: null,
    productCount: 645,
    status: 'active',
    sortOrder: 3,
    description: 'Đồ gia dụng, nội thất và đồ trang trí cho không gian sống tiện nghi.',
    icon: 'home',
    iconTone: 'mint',
    iconFile: 'icon-nha-cua.svg',
    createdAt: '2023-01-17',
  },
  {
    id: 4,
    name: 'Làm đẹp',
    slug: 'lam-dep',
    parentId: null,
    productCount: 530,
    status: 'active',
    sortOrder: 4,
    description: 'Mỹ phẩm, chăm sóc da và sản phẩm làm đẹp chính hãng.',
    icon: 'sparkle',
    iconTone: 'rose',
    iconFile: 'icon-lam-dep.svg',
    createdAt: '2023-01-18',
  },
  {
    id: 5,
    name: 'Mẹ & Bé',
    slug: 'me-be',
    parentId: null,
    productCount: 415,
    status: 'active',
    sortOrder: 5,
    description: 'Đồ dùng cho mẹ và bé, thực phẩm dinh dưỡng và sản phẩm chăm sóc em bé.',
    icon: 'heart',
    iconTone: 'amber',
    iconFile: 'icon-me-be.svg',
    createdAt: '2023-01-19',
  },
];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  if (name === 'drag') {
    return (
      <svg width="8" height="12" viewBox="0 0 12 16" fill="currentColor" aria-hidden="true">
        <circle cx="3" cy="3" r="1.35" />
        <circle cx="9" cy="3" r="1.35" />
        <circle cx="3" cy="8" r="1.35" />
        <circle cx="9" cy="8" r="1.35" />
        <circle cx="3" cy="13" r="1.35" />
        <circle cx="9" cy="13" r="1.35" />
      </svg>
    );
  }

  const paths: Record<Exclude<IconName, 'drag'>, string> = {
    chevronDown: 'M6 9l6 6 6-6',
    chevronRight: 'M9 6l6 6-6 6',
    plus: 'M12 5v14M5 12h14',
    search: 'M16.5 16.5L21 21',
    tshirt:
      'M9 4l-4.5 2 1.8 3.6L8.5 8.4V20h7V8.4l2.2 1.2L19.5 6 15 4a3.2 3.2 0 0 1-6 0z',
    pants: 'M7.5 4h9L18.4 20h-3.8L12 10l-2.6 10H5.6zM8.5 8h7',
    shoes:
      'M3.5 16.5h8.2l3.1-2.6c1.2-1 2.7-1.3 3.8-.4 1 .8 1.4 2 1.2 3.4H3.5zM3.5 16.5v-4h4l1.8 2M6 19.5h12',
    monitor: 'M8 20h8M12 16v4M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z',
    smartphone: 'M11 18.5h2M9.2 2.5h5.6a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H9.2a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2z',
    laptop: 'M2.5 19h19M5 15V5.6A1.6 1.6 0 0 1 6.6 4h10.8A1.6 1.6 0 0 1 19 5.6V15z',
    headphones:
      'M4 14v-2a8 8 0 0 1 16 0v2M3 13.5h2.6a1 1 0 0 1 1 1v4a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM21 13.5h-2.6a1 1 0 0 0-1 1v4a1 1 0 0 0 1 1H20a1 1 0 0 0 1-1z',
    home: 'M3 11l9-7.5L21 11M5.5 9.8V20h13V9.8M10 20v-5h4v5',
    sparkle: 'M12 2.8l2.1 6.9 6.9 2.1-6.9 2.1L12 21.2l-2.1-6.9L3 12.2l6.9-2.1z',
    heart:
      'M12 20.5S4 15.7 4 9.7A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 8 2.3c0 6-8 10.8-8 10.8z',
    edit: 'M4.5 19.5l1-4 10.8-10.8 3 3L8.5 18.5zM14.8 6.2l3 3M13 20h7',
    trash: 'M4 7h16M9 7V4.5h6V7M6.5 7l.8 13h9.4l.8-13M10 11v5.5M14 11v5.5',
    box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === 'search' && <circle cx="11" cy="11" r="7" />}
      <path d={paths[name]} />
    </svg>
  );
}

function formatNumber(value: number) {
  return value.toLocaleString('vi-VN');
}

function formatProducts(value: number) {
  return `${formatNumber(value)} sản phẩm`;
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function buildTree(categories: Category[]): CategoryNode[] {
  const nodes = new Map<number, CategoryNode>();
  categories.forEach((cat) => nodes.set(cat.id, { ...cat, children: [] }));

  const sorted = [...categories].sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
  const roots: CategoryNode[] = [];
  sorted.forEach((cat) => {
    const node = nodes.get(cat.id);
    if (!node) return;
    if (cat.parentId !== null && nodes.has(cat.parentId)) {
      nodes.get(cat.parentId)?.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

function filterTree(nodes: CategoryNode[], query: string): CategoryNode[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return nodes;

  const result: CategoryNode[] = [];
  nodes.forEach((node) => {
    const selfMatch =
      node.name.toLowerCase().includes(keyword) || node.slug.toLowerCase().includes(keyword);
    if (selfMatch) {
      result.push(node);
      return;
    }
    const matchedChildren = filterTree(node.children, query);
    if (matchedChildren.length > 0) {
      result.push({ ...node, children: matchedChildren });
    }
  });
  return result;
}

function collectDescendantIds(categories: Category[], rootId: number) {
  const ids = new Set<number>();
  const walk = (parentId: number) => {
    categories.forEach((cat) => {
      if (cat.parentId === parentId) {
        ids.add(cat.id);
        walk(cat.id);
      }
    });
  };
  walk(rootId);
  return ids;
}

function pickFirstCategory(categories: Category[]) {
  const roots = buildTree(categories);
  return roots[0] ?? null;
}

function draftFromCategory(cat: Category): CategoryDraft {
  return {
    name: cat.name,
    parentId: cat.parentId,
    description: cat.description,
    sortOrder: String(cat.sortOrder),
    status: cat.status,
    icon: cat.icon,
    iconTone: cat.iconTone,
    iconFile: cat.iconFile,
  };
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>(MOCK_CATEGORIES);
  const [selectedId, setSelectedId] = useState<number | null>(DEFAULT_SELECTED_ID);
  const [isCreating, setIsCreating] = useState(false);
  const [draft, setDraft] = useState<CategoryDraft>(() =>
    draftFromCategory(MOCK_CATEGORIES.find((cat) => cat.id === DEFAULT_SELECTED_ID) ?? MOCK_CATEGORIES[0]),
  );
  const [expandedIds, setExpandedIds] = useState<Set<number>>(() => new Set([1, 2]));
  const [search, setSearch] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const [nameError, setNameError] = useState('');
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tree = useMemo(() => buildTree(categories), [categories]);
  const filteredTree = useMemo(() => filterTree(tree, search), [tree, search]);
  const selectedCategory =
    selectedId !== null ? (categories.find((cat) => cat.id === selectedId) ?? null) : null;
  const deleteTarget =
    deleteTargetId !== null ? (categories.find((cat) => cat.id === deleteTargetId) ?? null) : null;

  const rootParentOptions = useMemo(
    () =>
      categories
        .filter((cat) => cat.parentId === null && cat.id !== selectedId)
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id),
    [categories, selectedId],
  );

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 2600);
    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (deleteTargetId === null) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setDeleteTargetId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [deleteTargetId]);

  const handleSelectCategory = (cat: Category) => {
    setIsCreating(false);
    setSelectedId(cat.id);
    setDraft(draftFromCategory(cat));
    setNameError('');
  };

  const handleStartCreate = () => {
    const rootCount = categories.filter((cat) => cat.parentId === null).length;
    setIsCreating(true);
    setNameError('');
    setDraft({
      name: '',
      parentId: null,
      description: '',
      sortOrder: String(rootCount + 1),
      status: 'active',
      icon: 'box',
      iconTone: 'lavender',
      iconFile: 'icon-danh-muc.svg',
    });
  };

  const handleToggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleTreeStatus = (cat: Category) => {
    const nextStatus: CategoryStatus = cat.status === 'active' ? 'inactive' : 'active';
    setCategories((prev) =>
      prev.map((item) => (item.id === cat.id ? { ...item, status: nextStatus } : item)),
    );
    if (!isCreating && selectedId === cat.id) {
      setDraft((prev) => ({ ...prev, status: nextStatus }));
    }
  };

  const handleCancelEdit = () => {
    setNameError('');
    if (isCreating) {
      setIsCreating(false);
      const fallback = selectedCategory ?? pickFirstCategory(categories);
      if (fallback) {
        setSelectedId(fallback.id);
        setDraft(draftFromCategory(fallback));
      }
      return;
    }
    if (selectedCategory) {
      setDraft(draftFromCategory(selectedCategory));
    }
  };

  const handleIconFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setDraft((prev) => ({ ...prev, iconFile: file.name }));
    event.target.value = '';
  };

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = draft.name.trim();
    if (!trimmedName) {
      setNameError('Vui lòng nhập tên danh mục');
      return;
    }

    const parsedSort = Number.parseInt(draft.sortOrder, 10);
    const sortOrder = Number.isFinite(parsedSort) ? Math.max(0, parsedSort) : 0;
    const parentId = draft.parentId !== null && categories.some((cat) => cat.id === draft.parentId)
      ? draft.parentId
      : null;

    if (isCreating) {
      const nextId = categories.reduce((max, cat) => Math.max(max, cat.id), 0) + 1;
      const newCategory: Category = {
        id: nextId,
        name: trimmedName,
        slug: slugify(trimmedName) || `danh-muc-${nextId}`,
        parentId,
        productCount: 0,
        status: draft.status,
        sortOrder,
        description: draft.description.trim(),
        icon: draft.icon,
        iconTone: parentId === null ? 'lavender' : 'neutral',
        iconFile: draft.iconFile || 'icon-danh-muc.svg',
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setCategories((prev) => [...prev, newCategory]);
      setIsCreating(false);
      setSelectedId(nextId);
      setDraft(draftFromCategory(newCategory));
      setNameError('');
      setNotice('Đã thêm danh mục mới');
      if (parentId !== null) {
        setExpandedIds((prev) => new Set(prev).add(parentId));
      }
      // TODO: Call API to create category
      return;
    }

    if (selectedId === null) return;
    const current = categories.find((cat) => cat.id === selectedId);
    if (!current) return;
    const updated: Category = {
      ...current,
      name: trimmedName,
      slug: slugify(trimmedName) || current.slug,
      parentId,
      status: draft.status,
      sortOrder,
      description: draft.description.trim(),
      icon: draft.icon,
      iconFile: draft.iconFile || current.iconFile,
    };
    setCategories((prev) =>
      prev.map((item) => (item.id === selectedId ? updated : item)),
    );
    setDraft(draftFromCategory(updated));
    setNameError('');
    setNotice('Đã lưu thay đổi');
    // TODO: Call API to update category
  };

  const handleConfirmDelete = (id: number) => {
    const descendantIds = collectDescendantIds(categories, id);
    const removedIds = new Set<number>([id, ...descendantIds]);
    const remaining = categories.filter((cat) => !removedIds.has(cat.id));

    setCategories(remaining);
    setDeleteTargetId(null);
    // TODO: Call API to delete category

    if (!isCreating && selectedId !== null && removedIds.has(selectedId)) {
      const fallback = pickFirstCategory(remaining);
      if (fallback) {
        setSelectedId(fallback.id);
        setDraft(draftFromCategory(fallback));
      } else {
        setSelectedId(null);
      }
      setNameError('');
    }
  };

  const renderCategoryNode = (node: CategoryNode, depth: number) => {
    const hasChildren = node.children.length > 0;
    const isRoot = depth === 0;
    const isExpanded = hasChildren && (expandedIds.has(node.id) || search.trim() !== '');
    const isSelected = !isCreating && selectedId === node.id;
    const canToggle = hasChildren || isRoot;

    return (
      <li key={node.id} className={`category-node${isRoot ? ' is-root' : ''}`}>
        <div
          className={`tree-row${isRoot ? '' : ' is-child'}${isSelected ? ' is-selected' : ''}`}
          onClick={() => handleSelectCategory(node)}
        >
          <span className="drag-handle" aria-hidden="true">
            <Icon name="drag" />
          </span>
          {canToggle ? (
            <button
              type="button"
              className="expand-button"
              aria-label={
                hasChildren && isExpanded ? `Thu gọn ${node.name}` : `Mở rộng ${node.name}`
              }
              aria-expanded={hasChildren ? isExpanded : false}
              onClick={(event) => {
                event.stopPropagation();
                if (hasChildren) handleToggleExpand(node.id);
              }}
            >
              <Icon name={isExpanded ? 'chevronDown' : 'chevronRight'} />
            </button>
          ) : null}
          <span className={`category-tile tone-${isRoot ? node.iconTone : 'neutral'}`} aria-hidden="true">
            <Icon name={node.icon} size={isRoot ? 19 : 16} />
          </span>
          <div className={`category-info${isRoot ? '' : ' is-inline'}`}>
            <span className="category-name">{node.name}</span>
            <span className="category-count">{formatProducts(node.productCount)}</span>
          </div>
          <div className="category-actions">
            <button
              type="button"
              role="switch"
              className="status-switch"
              aria-checked={node.status === 'active'}
              aria-label={`Hiển thị ${node.name}`}
              onClick={(event) => {
                event.stopPropagation();
                handleToggleTreeStatus(node);
              }}
            >
              <span className="switch-knob" />
            </button>
            <button
              type="button"
              className="icon-button edit-button"
              aria-label={`Sửa ${node.name}`}
              title="Sửa danh mục"
              onClick={(event) => {
                event.stopPropagation();
                handleSelectCategory(node);
              }}
            >
              <Icon name="edit" />
            </button>
            <button
              type="button"
              className="icon-button delete-button"
              aria-label={`Xóa ${node.name}`}
              title="Xóa danh mục"
              onClick={(event) => {
                event.stopPropagation();
                setDeleteTargetId(node.id);
              }}
            >
              <Icon name="trash" />
            </button>
          </div>
        </div>
        {hasChildren && isExpanded && (
          <ul className="category-children">
            {node.children.map((child) => renderCategoryNode(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  };

  const editTitle = isCreating ? 'Thêm danh mục mới' : 'Sửa danh mục';
  const deleteDescendantCount = deleteTarget
    ? collectDescendantIds(categories, deleteTarget.id).size
    : 0;

  return (
    <section className="admin-categories-page">
      <header className="categories-header">
        <div className="categories-header-text">
          <h1 className="categories-title">Quản lý danh mục</h1>
          <p className="categories-subtitle">Thêm, sửa, xóa danh mục dùng chung cho toàn sàn.</p>
        </div>
        <button type="button" className="add-category-button" onClick={handleStartCreate}>
          <Icon name="plus" size={18} />
          Thêm danh mục
        </button>
      </header>

      <div className="categories-grid">
        <section className="tree-card" role="region" aria-labelledby="category-tree-title">
          <header className="tree-card-header">
            <h2 id="category-tree-title" className="card-heading">
              Cây danh mục
            </h2>
            <span className="category-count-badge">{`${categories.length} danh mục`}</span>
          </header>

          <div className="tree-search">
            <span className="tree-search-icon" aria-hidden="true">
              <Icon name="search" size={18} />
            </span>
            <input
              type="text"
              className="tree-search-input"
              placeholder="Tìm danh mục..."
              aria-label="Tìm danh mục"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          {filteredTree.length > 0 ? (
            <ul className="category-tree">
              {filteredTree.map((node) => renderCategoryNode(node, 0))}
            </ul>
          ) : (
            <div className="tree-empty">
              <Icon name="search" size={28} />
              <p>Không tìm thấy danh mục nào</p>
            </div>
          )}
        </section>

        <section className="edit-card" role="region" aria-labelledby="category-edit-title">
          <header className="edit-card-header">
            <h2 id="category-edit-title" className="card-heading">
              {editTitle}
            </h2>
            {!isCreating && selectedCategory && (
              <span className="edit-chip">{selectedCategory.name}</span>
            )}
          </header>

          <form className="category-form" onSubmit={handleSave} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="category-name">
                Tên danh mục
              </label>
              <input
                id="category-name"
                type="text"
                className={`form-input${nameError ? ' has-error' : ''}`}
                value={draft.name}
                onChange={(event) => {
                  setDraft((prev) => ({ ...prev, name: event.target.value }));
                  if (nameError) setNameError('');
                }}
              />
              {nameError && (
                <p className="form-error" role="alert">
                  {nameError}
                </p>
              )}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-parent">
                Danh mục cha
              </label>
              <div className="select-wrap">
                <select
                  id="category-parent"
                  className="form-input form-select"
                  value={draft.parentId === null ? '' : String(draft.parentId)}
                  onChange={(event) =>
                    setDraft((prev) => ({
                      ...prev,
                      parentId: event.target.value === '' ? null : Number(event.target.value),
                    }))
                  }
                >
                  <option value="">Danh mục gốc</option>
                  {rootParentOptions.map((option) => (
                    <option key={option.id} value={String(option.id)}>
                      {option.name}
                    </option>
                  ))}
                </select>
                <span className="select-chevron" aria-hidden="true">
                  <Icon name="chevronDown" size={18} />
                </span>
              </div>
            </div>

            <div className="form-field">
              <span className="form-label" id="category-icon-label">
                Biểu tượng / ảnh
              </span>
              <div className="icon-upload-box" role="group" aria-labelledby="category-icon-label">
                <span className="upload-tile" aria-hidden="true">
                  <Icon name={draft.icon} size={24} />
                </span>
                <div className="upload-meta">
                  <span className="upload-filename">{draft.iconFile}</span>
                  <span className="upload-hint">PNG, SVG tối đa 2MB</span>
                </div>
                <button
                  type="button"
                  className="btn-change-image"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Đổi ảnh
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="visually-hidden"
                  aria-label="Chọn ảnh đại diện danh mục"
                  accept=".png,.svg,.jpg,.jpeg,image/png,image/svg+xml,image/jpeg"
                  onChange={handleIconFileChange}
                />
              </div>
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-description">
                Mô tả
              </label>
              <textarea
                id="category-description"
                className="form-input form-textarea"
                value={draft.description}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, description: event.target.value }))
                }
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="category-sort">
                Thứ tự hiển thị
              </label>
              <div className="sort-status-row">
                <input
                  id="category-sort"
                  type="number"
                  min="0"
                  className="form-input sort-order-input"
                  value={draft.sortOrder}
                  onChange={(event) =>
                    setDraft((prev) => ({ ...prev, sortOrder: event.target.value }))
                  }
                />
                <div className={`visibility-box${draft.status === 'active' ? '' : ' is-off'}`}>
                  <span className="visibility-label">
                    {draft.status === 'active' ? 'Đang hiển thị' : 'Đang ẩn'}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    className="status-switch"
                    aria-checked={draft.status === 'active'}
                    aria-label={draft.status === 'active' ? 'Đang hiển thị' : 'Đang ẩn'}
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        status: prev.status === 'active' ? 'inactive' : 'active',
                      }))
                    }
                  >
                    <span className="switch-knob" />
                  </button>
                </div>
              </div>
            </div>

            <footer className="edit-card-footer">
              <button type="button" className="btn btn-secondary" onClick={handleCancelEdit}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary">
                {isCreating ? 'Lưu danh mục' : 'Lưu thay đổi'}
              </button>
            </footer>
          </form>
        </section>
      </div>

      {notice && (
        <div className="categories-toast" role="status">
          {notice}
        </div>
      )}

      {deleteTarget && (
        <div
          className="delete-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) setDeleteTargetId(null);
          }}
        >
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            aria-describedby="delete-modal-desc"
          >
            <div className="delete-icon" aria-hidden="true">
              <Icon name="trash" size={22} />
            </div>
            <h2 id="delete-modal-title" className="delete-title">
              Xóa danh mục?
            </h2>
            <p id="delete-modal-desc" className="delete-message">
              Bạn có chắc muốn xóa danh mục <strong>{deleteTarget.name}</strong>? Hành động này
              không thể hoàn tác.{' '}
              <strong className="delete-emphasis">{deleteDescendantCount} danh mục con</strong> và{' '}
              <strong className="delete-emphasis">
                {formatNumber(deleteTarget.productCount)} sản phẩm
              </strong>{' '}
              sẽ bị ảnh hưởng và chuyển về trạng thái chưa phân loại.
            </p>
            <footer className="delete-footer">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setDeleteTargetId(null)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => handleConfirmDelete(deleteTarget.id)}
              >
                Xóa danh mục
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}
