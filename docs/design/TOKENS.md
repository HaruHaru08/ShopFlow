# ShopFlow Design Tokens — trích xuất từ Figma

- **File Figma**: `PXBUZjLnxGI33YpSV6Il5T` (ShopFlow)
- **Nguồn chính**: frame `1:2` "ShopFlow — Đăng nhập" (get_design_context, 2026-12-14)
- **Ghi chú**: `get_variable_defs` trả về rỗng (file không dùng Figma variables) → trích từ frame tiêu biểu theo đúng hướng dẫn.
- **File code**: `frontend/src/theme/tokens.css` (tiền tố `--sf-`)

## 1. Font
- **Family**: `Plus Jakarta Sans`
- **Weights**: Regular 400, Medium 500, SemiBold 600, Bold 700, ExtraBold 800

## 2. Màu (Colors)

| Token | Giá trị | Dùng cho |
|---|---|---|
| `--sf-primary-1` | `#4f46e5` | gradient brand đầu |
| `--sf-primary-2` | `#7c3aed` | gradient brand giữa |
| `--sf-primary-3` | `#ec4899` | gradient brand cuối |
| `--sf-gradient-brand` | `linear-gradient(125.112deg, #4f46e5 0%, #7c3aed 50%, #ec4899 100%)` | panel trái trang login |
| `--sf-bg-page` | `#fcf8ff` | nền trang |
| `--sf-bg-card` | `#ffffff` | nền card |
| `--sf-text-dark` | `#1b1b24` | heading, label, nút chính |
| `--sf-text-body` | `#464555` | body, input, divider |
| `--sf-text-placeholder` | `rgba(70,69,85,.6)` | placeholder input |
| `--sf-border` | `#c7c4d8` | viền input, divider, nút phụ |
| `--sf-border-card` | `rgba(199,196,216,.5)` | viền card |
| `--sf-accent` | `#4f46e5` | link, focus |
| `--sf-btn-primary-bg` | `#ea580c` | màu nền nút chính — **đơn sắc #EA580C** (theo xác nhận từ Figma, 2026-12-14) |
| `--sf-overlay-10/15/20/25` | `rgba(255,255,255,.1/.15/.2/.25)` | shape nổi trên gradient |
| `--sf-overlay-orange` | `rgba(249,115,22,.4)` | chấm cam |
| `--sf-scrim` | `rgba(27,27,36,.25)` | scrim dưới panel trái |

## 3. Typography scale

| Token | Giá trị Figma | Dùng cho |
|---|---|---|
| logo | 700 22px/30px, ls -0.55px | tên ShopFlow |
| H1 | 800 40px/48px, ls -0.75px | headline panel trái |
| subtitle | 400 16px/24px | mô tả dưới H1 |
| H2 | 700 28px/36px, ls -0.4px | tiêu đề card |
| card-sub | 400 14px/21px | phụ đề card |
| label | 500 14px/20px | nhãn input |
| input | 400 14px/21px | chữ trong input |
| button | 600 15px/20px | chữ nút |
| divider | 400 13px/18px | chữ "hoặc" |
| body-sm / link | 400 14px/21px / 500 14px/20px | footer card |

## 4. Spacing & Kích thước

| Thành phần | Giá trị Figma gốc | Ghi chú parity |
|---|---|---|
| Panel trái | width 720px, padding 40px, gap 190.4px | — |
| Panel phải | padding 226.5px 40px | — |
| Card | max-width 448px, **padding 33px**, **gap 23.5px**, radius 16px | parity đang dùng 12px 32px / 16px |
| Form | **gap 16px** | parity đang dùng 10px |
| Field | gap 4px (label→input) | khớp |
| Input | pt 10 / pb 11 / px 17; trái+icon: pl 45; phải+action: pr 49; radius 12; border #c7c4d8 | parity đang dùng height 40px |
| Icon trong input | 20px, left 16px, top 9.5px | — |
| Nút toggle mật khẩu | 36px, right 6px, radius 6 | — |
| Checkbox | 16px, radius 6, border #c7c4d8 | — |
| Nút chính | **py 16px px 24px**, radius 12, màu đơn `#ea580c` | parity đang dùng 15px 24px |
| Nút phụ (Google) | py 17px px 25px, gap 8px, icon 20px, radius 12 | — |
| Divider | py 4px, chữ px 16px | — |
| Illustration | max-width 384px, height 307.19px, drop-shadow 0 25px 25px rgba(0,0,0,.15) | — |
| Headline block | max-width 512px, gap 8px; subtitle max-width 448px | — |

## 5. Bo góc (Radius)
- xs: 6px (checkbox, nút icon)
- md: 12px (input, nút, logo)
- lg: 16px (card, overlay vuông)
- full: 9999px (hình tròn)

## 6. Đổ bóng (Shadow)
- Card: `0 20px 25px -5px rgba(79,70,229,.1), 0 8px 10px -6px rgba(79,70,229,.1)`
- Nút chính: `0 4px 6px -1px rgba(0,0,0,.1), 0 2px 4px -2px rgba(0,0,0,.1)`
- Logo: `0 1px 2px rgba(0,0,0,.05)`
- Illustration: `drop-shadow(0 25px 25px rgba(0,0,0,.15))`

## 7. Layout trang login (1440x1024)
- Trái: 720px cố định, gradient brand, nội dung: header (logo) → illustration → headline+subtitle
- Phải: flex-1, nền `#fcf8ff`, card trắng max-width 448px căn giữa

## ⚠️ Chênh lệch Figma gốc vs CSS đang dùng (do parity)
| Thuộc tính | Figma gốc | CSS hiện tại (parity) |
|---|---|---|
| Card padding | 33px | 12px 32px |
| Card gap | 23.5px | 16px |
| Form gap | 16px | 10px |
| Submit padding-y | 16px | 15px |
| Input height | ~41px | 40px |
