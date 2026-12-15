import './ShopInventoryPage.css';

export default function ShopInventoryPage() {
  // TODO F13/F14/F15: phieu nhap, so cai kho, gia von; TODO F16: kiem ke; TODO F17: canh bao ton toi thieu; TODO F52: nhap Excel
  return (
    <section className="shop-inventory-page">
      <div className="shop-inventory-container">
        <h1>Kho hàng (F13-F17, F52)</h1>
        <p className="shop-inventory-subtitle">
          Quản lý phiếu nhập, số lượng tồn, giá vốn, kiểm kê và cảnh báo tồn tối thiểu
        </p>
        <div className="empty-state">
          Chức năng đang phát triển, vui lòng quay lại sau.
        </div>
      </div>
    </section>
  );
}
