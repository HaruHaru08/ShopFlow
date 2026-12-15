import './RegisterShopPage.css';

export default function RegisterShopPage() {
  // TODO F05: POST /shop/register { name, description, phone, pickupAddress } (UC03), hien thi trang thai duyet (F06)
  return (
    <section className="register-shop-page">
      <div className="register-shop-container">
        <h1>Đăng ký mở shop (F05)</h1>
        <p className="register-shop-subtitle">
          Đăng ký mở shop mới trên sàn ShopFlow, theo dõi trạng thái duyệt
        </p>
        <div className="empty-state">
          Chức năng đang phát triển, vui lòng quay lại sau.
        </div>
      </div>
    </section>
  );
}
