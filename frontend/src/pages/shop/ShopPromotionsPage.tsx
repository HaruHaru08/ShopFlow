import { useState, useEffect, type FormEvent } from 'react';
import './ShopPromotionsPage.css';

type Voucher = {
  id: number;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderValue: number;
  maxDiscount: number | null;
  usageLimit: number;
  usedCount: number;
  startDate: string;
  endDate: string;
  isActive: boolean;
};

export default function ShopPromotionsPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [editingVoucher, setEditingVoucher] = useState<Voucher | null>(null);
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create');

  // Form state
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountValue, setDiscountValue] = useState('');
  const [minOrderValue, setMinOrderValue] = useState('');
  const [maxDiscount, setMaxDiscount] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchVouchers = async () => {
      try {
        setLoading(true);
        // TODO F34: Replace with actual API calls:
        // GET /shop/vouchers, POST /shop/vouchers, PUT /shop/vouchers/:id, DELETE /shop/vouchers/:id
        // const res = await apiGet('/shop/vouchers');
        // Mock data:
        const mockVouchers: Voucher[] = [
          {
            id: 1,
            code: 'SAVE20',
            discountType: 'percent',
            discountValue: 20,
            minOrderValue: 200000,
            maxDiscount: 50000,
            usageLimit: 100,
            usedCount: 45,
            startDate: '2024-01-01',
            endDate: '2024-12-31',
            isActive: true,
          },
          {
            id: 2,
            code: 'WELCOME50',
            discountType: 'fixed',
            discountValue: 50000,
            minOrderValue: 150000,
            maxDiscount: null,
            usageLimit: 200,
            usedCount: 120,
            startDate: '2024-01-15',
            endDate: '2024-06-30',
            isActive: true,
          },
          {
            id: 3,
            code: 'FREESHIP',
            discountType: 'fixed',
            discountValue: 30000,
            minOrderValue: 100000,
            maxDiscount: null,
            usageLimit: 500,
            usedCount: 310,
            startDate: '2024-02-01',
            endDate: '2024-03-31',
            isActive: false,
          },
        ];
        setVouchers(mockVouchers);
        setError(null);
      } catch (err: unknown) {
        setError(
          err instanceof Error ? err.message : 'Lấy danh sách mã giảm giá thất bại'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchVouchers();
  }, []);

  const handleCreate = () => {
    setFormMode('create');
    setEditingVoucher(null);
    resetForm();
    setOpenModal(true);
  };

  const handleEdit = (voucher: Voucher) => {
    setFormMode('edit');
    setEditingVoucher(voucher);
    setCode(voucher.code);
    setDiscountType(voucher.discountType);
    setDiscountValue(String(voucher.discountValue));
    setMinOrderValue(String(voucher.minOrderValue));
    setMaxDiscount(voucher.maxDiscount ? String(voucher.maxDiscount) : '');
    setUsageLimit(String(voucher.usageLimit));
    setStartDate(voucher.startDate);
    setEndDate(voucher.endDate);
    setIsActive(voucher.isActive);
    setOpenModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Bạn có chắc muốn xóa mã giảm giá này?')) return;
    try {
      // TODO F34: await apiDelete(`/shop/vouchers/${id}`);
      setVouchers(vouchers.filter((v) => v.id !== id));
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Xóa mã giảm giá thất bại'
      );
    }
  };

  const toggleStatus = async (voucher: Voucher) => {
    try {
      // TODO F34: await apiPut(`/shop/vouchers/${voucher.id}`, { isActive: !voucher.isActive });
      setVouchers(
        vouchers.map((v) =>
          v.id === voucher.id ? { ...v, isActive: !v.isActive } : v
        )
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Cập nhật trạng thái thất bại'
      );
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const newVoucher: Voucher = {
      id: editingVoucher ? editingVoucher.id : Date.now(),
      code,
      discountType,
      discountValue: Number(discountValue) || 0,
      minOrderValue: Number(minOrderValue) || 0,
      maxDiscount: maxDiscount ? Number(maxDiscount) : null,
      usageLimit: Number(usageLimit) || 0,
      usedCount: editingVoucher?.usedCount ?? 0,
      startDate,
      endDate,
      isActive,
    };
    try {
      // TODO F34: await apiPost or apiPut
      if (formMode === 'create') {
        setVouchers([...vouchers, newVoucher]);
      } else {
        setVouchers(
          vouchers.map((v) => (v.id === newVoucher.id ? newVoucher : v))
        );
      }
      setOpenModal(false);
      resetForm();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : 'Lưu mã giảm giá thất bại'
      );
    }
  };

  const resetForm = () => {
    setCode('');
    setDiscountType('percent');
    setDiscountValue('');
    setMinOrderValue('');
    setMaxDiscount('');
    setUsageLimit('');
    setStartDate('');
    setEndDate('');
    setIsActive(true);
  };

  if (loading) {
    return <div className="shop-promotions-loading">Đang tải mã giảm giá...</div>;
  }

  if (error) {
    return <div className="shop-promotions-error">{error}</div>;
  }

  return (
    <section className="shop-promotions-page">
      <div className="shop-promotions-container">
        <div className="shop-promotions-header">
          <div className="shop-promotions-header-left">
            <h1>Khuyến mãi của shop (F34)</h1>
            <p className="shop-promotions-subtitle">
              Quản lý mã giảm giá: tạo, chỉnh sửa, xóa, bật/tắt trạng thái
            </p>
          </div>
          <button
            type="button"
            onClick={handleCreate}
            className="shop-promotions-add-btn"
          >
            + Thêm mã mới
          </button>
        </div>

        <div className="shop-promotions-toolbar">
          <input
            type="text"
            placeholder="Tìm kiếm mã giảm giá..."
            className="shop-promotions-search"
          />
        </div>

        <div className="shop-promotions-table-wrapper">
          <table className="shop-promotions-table">
            <thead>
              <tr>
                <th>Mã giảm giá</th>
                <th>Loại giảm</th>
                <th>Giá trị</th>
                <th>Đơn hàng tối thiểu</th>
                <th>Giảm tối đa</th>
                <th>Lượt sử dụng</th>
                <th>Hiệu lực</th>
                <th>Trạng thái</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.length === 0 && (
                <tr>
                  <td colSpan={9} className="shop-promotions-empty">
                    Chưa có mã giảm giá nào
                  </td>
                </tr>
              )}
              {vouchers.map((voucher) => (
                <tr key={voucher.id} className="shop-promotions-row">
                  <td className="shop-promotions-code">{voucher.code}</td>
                  <td className="shop-promotions-type">
                    {voucher.discountType === 'percent' ? 'Giảm %' : 'Giảm tiền'}
                  </td>
                  <td className="shop-promotions-value">
                    {voucher.discountType === 'percent'
                      ? `${voucher.discountValue}%`
                      : voucher.discountValue.toLocaleString('vi-VN') + ' ₫'}
                  </td>
                  <td className="shop-promotions-min">
                    {voucher.minOrderValue.toLocaleString('vi-VN')} ₫
                  </td>
                  <td className="shop-promotions-max">
                    {voucher.maxDiscount
                      ? voucher.maxDiscount.toLocaleString('vi-VN') + ' ₫'
                      : 'Không giới hạn'}
                  </td>
                  <td className="shop-promotions-used">
                    {voucher.usedCount} / {voucher.usageLimit}
                  </td>
                  <td className="shop-promotions-period">
                    {new Date(voucher.startDate).toLocaleDateString(
                      'vi-VN'
                    )} -{' '}
                    {new Date(voucher.endDate).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="shop-promotions-status">
                    <span
                      className={`shop-promotions-status-badge ${
                        voucher.isActive ? 'active' : 'inactive'
                      }`}
                    >
                      {voucher.isActive ? 'Hoạt động' : 'Ngừng hoạt động'}
                    </span>
                  </td>
                  <td className="shop-promotions-actions">
                    <button
                      type="button"
                      onClick={() => toggleStatus(voucher)}
                      className="shop-promotions-toggle-btn"
                    >
                      {voucher.isActive ? 'Tắt' : 'Bật'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(voucher)}
                      className="shop-promotions-edit-btn"
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(voucher.id)}
                      className="shop-promotions-delete-btn"
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {openModal && (
        <div className="shop-promotions-modal-overlay" onClick={() => setOpenModal(false)}>
          <div
            className="shop-promotions-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shop-promotions-modal-header">
              <h2>
                {formMode === 'create' ? 'Tạo mã giảm giá mới' : 'Chỉnh sửa mã giảm giá'}
              </h2>
              <button
                type="button"
                onClick={() => setOpenModal(false)}
                className="shop-promotions-modal-close"
              >
                ×
              </button>
            </div>
            <form onSubmit={onSubmit} className="shop-promotions-modal-form">
              <div className="shop-promotions-form-group">
                <label>Mã giảm giá</label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ví dụ: SAVE20"
                  required
                />
              </div>
              <div className="shop-promotions-form-group">
                <label>Loại giảm giá</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value as 'percent' | 'fixed')}
                >
                  <option value="percent">Giảm phần trăm (%)</option>
                  <option value="fixed">Giảm cố định (₫)</option>
                </select>
              </div>
              <div className="shop-promotions-form-group">
                <label>Giá trị giảm</label>
                <input
                  type="number"
                  value={discountValue}
                  onChange={(e) => setDiscountValue(e.target.value)}
                  placeholder="Nhập giá trị"
                  required
                />
              </div>
              <div className="shop-promotions-form-row">
                <div className="shop-promotions-form-group">
                  <label>Đơn hàng tối thiểu (₫)</label>
                  <input
                    type="number"
                    value={minOrderValue}
                    onChange={(e) => setMinOrderValue(e.target.value)}
                  />
                </div>
                <div className="shop-promotions-form-group">
                  <label>Giảm tối đa (₫, trống = không giới hạn)</label>
                  <input
                    type="number"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                  />
                </div>
              </div>
              <div className="shop-promotions-form-row">
                <div className="shop-promotions-form-group">
                  <label>Giới hạn sử dụng</label>
                  <input
                    type="number"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                  />
                </div>
                <div className="shop-promotions-form-group">
                  <label>Ngày bắt đầu</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </div>
                <div className="shop-promotions-form-group">
                  <label>Ngày kết thúc</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </div>
              </div>
              <div className="shop-promotions-form-group">
                <label className="shop-promotions-form-checkbox">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                  />
                  {' '}
                  Kích hoạt mã giảm giá
                </label>
              </div>
              <div className="shop-promotions-modal-actions">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="shop-promotions-modal-cancel"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="shop-promotions-modal-save"
                >
                  {formMode === 'create' ? 'Tạo mới' : 'Cập nhật'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
