# Câu hỏi mở cần chốt (SRS §9.2)

Nguyên văn 4 câu hỏi mở trong SRS §9.2:

1. Checkout khi một shop hết hàng: hủy cả giỏ hay vẫn tạo đơn cho các shop còn lại.
2. Quy tắc cộng dồn giữa mã giảm giá shop và voucher sàn.
3. Các thời hạn cấu hình: tự hủy đơn chờ thanh toán/chờ xác nhận, số ngày được trả hàng, thời hạn sửa đánh giá.
4. Chủ shop có được mua hàng như khách không, và có bị chặn mua sản phẩm của chính shop mình không (liên quan cột role đơn trị trong users).

## Trạng thái trong khung v1 (khung chưa cần trả lời, chỉ ghi nhận)

Các câu hỏi này ảnh hưởng logic nghiệp vụ ở `order` (checkout), `promotion`, `system` (cấu hình thời hạn) và `account`/`shop` (quyền mua hàng). Khung hiện để TODO tương ứng; khi implement sẽ chốt theo câu trả lời của khách hàng.
