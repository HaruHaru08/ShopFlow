# Component dùng lại nhiều — liệt kê từ Figma

Nguồn: frame `1:2` (Đăng nhập) + cấu trúc lặp lại trong các frame khác của file `PXBUZjLnxGI33YpSV6Il5T`.
Sẽ được dựng ở `frontend/src/components/` ở BƯỚC 2.

## 1. Nút (Button)
| Component | Node | Mô tả |
|---|---|---|
| `ButtonPrimary` | 1:95 | Nút chính gradient cam `#f97316 → #ea580c`, radius 12, py 16 px 24, text 600 15px/20px `#1b1b24`, shadow `0 4px 6px -1px rgba(0,0,0,.1)` |
| `ButtonSecondary` | 1:104 | Nút phụ trắng, border `#c7c4d8`, radius 12, py 17 px 25, có icon trái 20px + text 600 15px |
| `IconButton` | 1:85 | Nút icon 36px, radius 6, dùng cho hiện/ẩn mật khẩu |

## 2. Input
| Component | Node | Mô tả |
|---|---|---|
| `Input` (cơ bản) | 1:69, 1:82 | Trắng, border `#c7c4d8`, radius 12, pt 10 pb 11 px 17, text 14px, placeholder `rgba(70,69,85,.6)` |
| `InputWithIcon` | 1:69 + 1:72/1:73 | Input có icon trái 20px tại left 16 top 9.5, padding-left 45px |
| `InputWithAction` | 1:82 + 1:85 | Input có nút phải (toggle), padding-right 49px |

## 3. Form
| Component | Node | Mô tả |
|---|---|---|
| `Field` (label + input) | 1:65, 1:78 | gap 4px, label 500 14px/20px `#1b1b24` |
| `Checkbox` + label | 1:90, 1:92 | 16px, radius 6, border `#c7c4d8`; text 400 14px/21px `#464555`; row gap 8px |
| `Link` | 1:94 | 500 14px/20px `#4f46e5` |
| `Divider` | 1:99 | đường kẻ `#c7c4d8` + chữ giữa 400 13px/18px `#464555`, py 4, chữ px 16 |

## 4. Thẻ / Card
| Component | Node | Mô tả |
|---|---|---|
| `Card` | 1:57 | Trắng, border `rgba(199,196,216,.5)`, radius 16, padding 33px, gap 23.5px, shadow `0 20px 25px -5px rgba(79,70,229,.1), 0 8px 10px -6px rgba(79,70,229,.1)`, max-width 448px |

## 5. Phần trang login (có thể tái dùng ở các trang auth khác)
| Component | Node | Mô tả |
|---|---|---|
| `Logo` | 1:12–1:19 | khung 40px radius 12 bg `rgba(255,255,255,.2)` border `rgba(255,255,255,.25)` + icon 24px + chữ 700 22px/30px trắng ls -0.55px |
| `FloatingShapes` | 1:5–1:10 | 5 hình tròn/vuông overlay trên gradient (10–25% trắng, 40% cam) |
| `BottomScrim` | 1:11 | gradient từ `rgba(27,27,36,.25)` lên trong suốt, cao 224px |
| `Illustration` | 1:22–1:23 | max-width 384px, cao 307.19px, drop-shadow `0 25px 25px rgba(0,0,0,.15)` |
| `Headline` | 1:51–1:55 | H1 800 40px/48px ls -0.75px + subtitle 400 16px/24px, max-width 512/448px |

## 6. Bảng / thẻ sản phẩm / modal
- Chưa xuất hiện trong frame 1:2 → sẽ liệt kê bổ sung khi đọc các frame tương ứng ở BƯỚC 3 (theo FIGMA-MAP.md).
