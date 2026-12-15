# Ánh xạ Module → Feature → Use case

Nguồn: SRS §3 (TABLE 3 – module/tính năng), §4 (TABLE 4 – use case), backlog F01–F65.
Ưu tiên: B = Bắt buộc, N = Nên có, C = Có thể có, S = Để sau (ngoài v1 theo §9.1).

| Module (SRS) | Mã feature (ưu tiên) | Use case | Backend package | Khu vực frontend |
|---|---|---|---|---|
| Tài khoản & phân quyền | F01 (B), F02 (B), F03 (B), F04 (B), F21 (B), F48 (N), F49 (C – ngoài v1) | UC01, UC02 | `account`, `security` | storefront: Login/Register/Profile |
| Shop | F05 (B), F07 (B), F08 (N) | UC03, UC04 | `shop` | shop: RegisterShop/Settings; storefront: ShopPage |
| Danh mục & sản phẩm | F09 (B), F10 (B), F11 (N) | UC05 | `catalog` | shop: ShopProducts; admin: AdminCategories/AdminProducts; storefront: ProductList/Detail |
| Kho | F13 (B), F14 (B), F16 (B), F15 (N), F17 (N), F52 (C), F61 (S – ngoài v1) | UC06 | `inventory` | shop: ShopInventory |
| Storefront | F18 (B), F19 (B), F20 (B), F62 (B) | UC07 | `catalog` (public) | storefront: Home/ProductList/ProductDetail |
| Giỏ hàng & đơn hàng | F22 (B), F23 (B), F24 (B), F25 (B), F26 (B), F27 (B), F28 (B), F30 (B) | UC08, UC09, UC10, UC11 | `cart`, `order`, `scheduler` | storefront: Cart/Checkout/MyOrders; shop: ShopOrders |
| Thanh toán, vận chuyển, hậu mãi | F31 (B), F32 (N), F29 (N), F36 (N), F37 (N), F33 (C), F38 (C), F60 (S – ngoài v1) | UC09, UC10, UC12 | `order` (payment, shipment) | storefront: Checkout; shop: ShopOrders |
| Khuyến mãi | F34 (N), F35 (N), F58 (N), F59 (N) | UC09 | `promotion` | shop: ShopPromotions; admin: AdminVouchers |
| Hoa hồng & báo cáo | F39 (N), F40 (N), F41 (N), F42 (N) | UC14 | `commission`, `report` | shop: ShopReports; admin: AdminDashboard |
| Đánh giá, chat, thông báo | F53 (N), F54 (N), F55 (C), F56 (N), F57 (C), F50 (C), F51 (C) | UC13 | `review`, `chat`, `notification` | storefront: ProductDetail/MyOrders; shop: ShopChat; admin: AdminReviews |
| Quản trị & hệ thống | F06 (B), F12 (N), F43 (N), F44 (N), F45 (N), F46 (N), F47 (N) | UC04 | `admin`, `audit`, `ratelimit`, `system` | admin: Dashboard/Shops/Users/Orders/Audit |
| Giao diện & triển khai | F62 (B), F63 (B), F64 (B), F65 (B) | — | toàn bộ | 3 khu: storefront / shop / admin; Docker Compose |

## Use case chính (TABLE 4)

| Mã | Use case | Tác nhân | Tính năng |
|---|---|---|---|
| UC01 | Đăng ký tài khoản | Khách vãng lai | F01 |
| UC02 | Đăng nhập, đăng xuất | Khách, Chủ shop, Admin | F02 |
| UC03 | Đăng ký mở shop | Khách | F05 |
| UC04 | Duyệt, từ chối, khóa shop | Admin | F06 |
| UC05 | Quản lý sản phẩm và SKU | Chủ shop | F10, F11 |
| UC06 | Lập phiếu nhập kho | Chủ shop | F13–F15 |
| UC07 | Tìm kiếm, xem sản phẩm | Khách vãng lai, Khách | F18–F20 |
| UC08 | Quản lý giỏ hàng | Khách | F22 |
| UC09 | Checkout giỏ nhiều shop | Khách | F23, F24, F31, F32, F35, F59 |
| UC10 | Xử lý đơn của shop | Chủ shop | F25, F26, F36 |
| UC11 | Hủy đơn, nhả hàng | Khách, Chủ shop, Hệ thống | F28, F30 |
| UC12 | Yêu cầu trả hàng | Khách, Chủ shop | F37 |
| UC13 | Đánh giá sản phẩm | Khách | F53 |
| UC14 | Cấu hình hoa hồng | Admin | F39 |

## Ngoài phạm vi v1 (SRS §9.1)

- **F49** Đăng nhập Google (nhật ký ngày đầu chốt bỏ khỏi v1) — vẫn có `// TODO F49` ghi chú ở `account`.
- **F60** Chia tiền/rút tiền cho shop (payout) — để sau.
- **F61** Trích phiếu nhập từ ảnh bằng AI — để sau.
- Tích hợp hãng vận chuyển, hoàn tiền tự động, chuyển hoa hồng tự động.
