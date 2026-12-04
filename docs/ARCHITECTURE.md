# Kiến trúc: Lâu Đài Anh Hùng và Vườn Hoàng Gia

## Engine và công cụ
- Giữ nguyên engine hiện có: JavaScript thuần (classic script, không bundler).
- Phần mô phỏng nằm ở `js/*.js`.
- Phần hiển thị 3D dùng Three.js, trong `js/three-view.js`.
- Không dùng git, nên không có branch hay worktree. Để tránh xung đột, mỗi tác vụ chỉ sửa đúng các file được giao (xem TASKS.md).

## Các vùng chơi
| `room` | Vùng | Ghi chú |
|---|---|---|
| 0 | HUB | Lâu đài và vườn nằm trên **một bản đồ liền mạch**, camera đi theo người chơi. |
| 1..8 | Tầng dungeon | Lấy từ `floor` trong `js/floor.js`. Mỗi phòng cố định 960×640. |

## Bản đồ hub
Kích thước 1920×2240, đơn vị px của mô phỏng, trục y hướng xuống.

```
y 0..1100     LÂU ĐÀI (tường đá, sàn đá)
  Ngai vàng (giữa trên)
  Phòng vũ khí (trái trên)     Nâng cấp (phải trên)
  Thư viện (trái dưới)  [thảm đỏ + 3 anh hùng]  Cổng dungeon (phải dưới)
  Cửa chính lớn (giữa dưới)
y 1100..2240  VƯỜN HOÀNG GIA
  Vườn thảo dược (trái trên)    Khu thú cưng (phải trên)
  lối đá ngang ── Đài phun nước (tâm) ── lối đá ngang
  Khu luyện tập (trái dưới)     Hồ cá (phải dưới)
  Lối vào (giữa dưới) = điểm xuất phát
```

## Luồng chơi
1. Menu → Chơi đơn.
2. Người chơi xuất hiện ở Lối vào của vườn.
3. Đi lên qua đài phun nước, vào cửa chính lâu đài.
4. Chọn anh hùng trên thảm đỏ.
5. Tới Cổng dungeon để vào một tầng ngẫu nhiên.
6. Thắng hoặc thua đều quay về đứng trước Cổng.

## Phân lớp
- **Mô phỏng (Codex):**
  - `js/hub.js`: dữ liệu bản đồ hub, va chạm, vật tương tác.
  - `js/systems.js`: túi đồ, trang bị, thú cưng, trồng trọt, ngày đêm, lưu trữ.
  - Cập nhật `flow.js`, `main.js`, `input.js` để gọi vào hai file trên.
- **Hiển thị:**
  - Codex dựng khung phần hub trong `js/three-view.js`, đọc dữ liệu từ `HUB` và `hubState`.
  - Claude ghép sprite và VFX.
- **Asset (AGY):**
  - Sprite pixel dạng lưới chữ trong `assets/pixel/v3/nguon_*.txt`.
  - Claude đổi lưới chữ sang PNG, rồi đưa vào `js/vendor/pixdata.js`.
