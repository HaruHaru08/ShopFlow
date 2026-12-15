import './ShopSettingsPage.css';

export default function ShopSettingsPage() {
  // TODO F07: ho so shop, thong tin nhan tien (bank), giay to; TODO F29: cau hinh phi van chuyen
  return (
    <section className="shop-settings-page">
      <div className="shop-settings-container">
        <h1>Cài đặt shop (F07/F29)</h1>
        <p className="shop-settings-subtitle">
          Quản lý hồ sơ shop, thông tin nhận tiền (bank), giấy tờ và cấu hình phí vận chuyển
        </p>
        <div className="empty-state">
          Chức năng đang phát triển, vui lòng quay lại sau.
        </div>
      </div>
    </section>
  );
}
