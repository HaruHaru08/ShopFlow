# AGENTS.md — Bộ quy tắc dự án ShopFlow

Đọc file này ở đầu mỗi phiên làm việc và tuân thủ toàn bộ quy tắc bên dưới.
**Quy tắc mới chỉ được ghi vào file này sau khi chủ dự án đồng ý trong chat.**

## A. Quy tắc bắt buộc (chủ dự án đã ban hành)

1. **Xóa file không còn dùng**: dùng xong file nào mà không cần dùng nữa thì phải xóa khỏi project ngay (không để lại file thừa, file tạm, asset không được tham chiếu).
2. **Viết test trước (TDD)**: trước mỗi nghiệp vụ / chức năng mới phải viết test trước, rồi mới viết code cho test pass.
   - Riêng với thay đổi giao diện (UI/CSS): trước khi sửa phải chụp màn hình hoặc chạy `scripts/capture-parity.py` để lưu baseline; sửa xong phải kiểm tra lại và đối chiếu với Figma / ảnh chuẩn.
3. **Làm từng phần**: mỗi lượt chỉ làm một phần nhỏ; xong một phần thì dừng và báo ngắn kết quả.
4. **Hết token / hết request**: nếu sắp hết context thì phải cập nhật `docs/handoff.md` (đã làm gì, còn gì, bước tiếp theo) trước khi dừng.
5. **Tiếng Việt**: mọi thông báo lỗi, câu hỏi và các lựa chọn hỏi chủ dự án đều viết bằng tiếng Việt.

## B. Quy tắc làm việc theo brief dự án

6. Chỉ làm trong `frontend/`, **không đụng vào `backend/`** — ngoại lệ được chủ dự án duyệt trong chat ngày 2026-12-16: cho phép sửa `backend/` để hỗ trợ đăng ký/đăng nhập bằng số điện thoại (F01/F02).
7. Bám Figma: không tự bịa trang / nút / chữ; giữ nguyên văn bản tiếng Việt trong Figma.
8. Mỗi lần đọc dữ liệu từ Figma đều tốn hạn mức: **không đọc lại cùng một node**; kết quả cần dùng lại thì lưu vào `docs/design/`.
9. Chưa nối API: dùng dữ liệu mẫu (mock) trong `frontend/src/mocks`, để lại `TODO` tại chỗ cần nối API sau này.
10. Styling: plain CSS theo từng trang + design token tiền tố `--sf-` trong `frontend/src/theme/tokens.css` (không dùng Tailwind).
11. Thiết kế Figma chỉ có giao diện sáng → **toàn bộ ứng dụng luôn render ở giao diện sáng, không dark mode**. Riêng trang Đăng nhập: nền sáng, form trắng chữ đen, nút chính màu đơn `#EA580C`, link "Quên mật khẩu?" màu `#4F46E5`.

## C. Quy tắc bổ sung

- (Chưa có. Mỗi quy tắc mới phải được chủ dự án duyệt trong chat trước khi thêm vào đây.)
