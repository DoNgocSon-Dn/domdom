# Vòng 7 Mốc 2: đồ họa pixel + môi trường hang thật + sửa lỗi review (giao cho Codex)

Mục tiêu chơi thử: **game trông như một hang đá ẩm thật bằng pixel art, mà vẫn đọc rõ nguy hiểm như bản hiện tại.** Cơ chế chơi, số trong CONFIG hiện có và cách nạp nhiều `<script>` (không module, mở file:// vẫn chơi) đều giữ nguyên. Số mới đặt trong CONFIG.

## A. Sửa lỗi từ code review
1. `js/audio.js` `begin()`: không được kẹt ở mode "starting". Vào chơi ngay, `audio.resume()` chạy nền không chờ (vẫn phát oscillator câm sau khi resume xong). Khi bấm Escape hoặc một phím không được tính là cử chỉ người dùng, game vẫn phải vào được hoặc vẫn ở "intro" chờ phím khác, tuyệt đối không kẹt.
2. `js/input.js`: phím di chuyển đang giữ sẵn lúc vào chơi, sau blur/đổi tab, sau R hay Chơi lại vẫn phải có tác dụng. Phím di chuyển thì luôn `keys.add` kể cả keydown lặp. Chỉ Space mới bỏ qua lặp. Phím bấm để vào game (begin) nếu là phím di chuyển thì cũng thêm vào `keys`.
3. `js/swarm.js` `flyStep`: đóm bay ra không được vượt tường ngoài (dừng ở mép trong tường, trừ bán kính đóm), giống `advance()` đang làm với đạn.
4. `js/input.js`: thả chuột trái thì gọi đàn về kể cả khi đang giữ thêm nút khác. Dùng `(e.buttons&1)===0` trên pointerup/pointermove khi đang có trigger "mouse".
5. `js/render.js`: tường ngoài và cửa có viền sáng mờ vẽ trên lớp tối, giống viền cột.

## B. Đồ họa pixel
Ảnh PNG có sẵn trong `assets/pixel/`, nguồn chữ ở `assets/pixel/nguon_gemini.txt`:
- 16x16: player, chaser, shooter, floor_a, floor_b, floor_c, wall, rock, puddle, root.
- 32x32: boss_moth.
- 8x8: mushroom, pebbles.

1. Nạp ảnh bằng `new Image()` (đường dẫn tương đối) trong một file mới `js/sprites.js`, nạp sau config.js. Đặt `g.imageSmoothingEnabled=false` (đặt lại sau mỗi lần đổi kích thước canvas nếu có). Ảnh chưa nạp xong thì vẽ hình cũ, để file:// và lần tải đầu không bao giờ lỗi.
2. **Sàn**: lát ô 16px phóng x3 (48px). Chủ yếu floor_a, khoảng 15% floor_b và 10% floor_c, chọn theo hàm băm cố định của (phòng, ô) để mỗi phòng có hoa văn riêng nhưng không nhấp nháy.
3. **Tường ngoài**: lát ô wall x3, cắt vừa dải tường hiện có. Cửa giữ nguyên cơ chế và hình mở/đóng, chỉ đổi màu cho hợp đá.
4. **Cột**: tô mỗi hình chữ nhật cột bằng ô rock x3 (createPattern hoặc lát + clip). Viền tối 2px, mặt dưới cột có dải bóng đậm 4–6px tạo cảm giác khối. Kích thước và vị trí cột giữ nguyên.
5. **Môi trường hang thật** (chỉ trang trí, không va chạm): mỗi phòng rải cố định theo hàm băm
   - 2–3 vũng nước (puddle x3)
   - 4–6 cụm nấm (mushroom x3)
   - 2–3 rễ cây (root x3) sát tường
   - 8–12 đá vụn (pebbles x3)
   
   Không đặt trên cột, cửa, bệ nâng cấp hay điểm xuất hiện người chơi. Mỗi cụm nấm khoét một lỗ sáng nhỏ xanh nhạt trong lớp tối (bán kính khoảng 34px, yếu hơn đóm), để hang có ánh sáng tự nhiên lác đác. Lỗ sáng của nấm không làm lộ quái ở xa: quy tắc hiện quái giữ như cũ. Thêm vài giọt nước rơi lấp lánh (hạt 1–2px rơi chậm rồi tắt) gần vũng nước, rất nhẹ.
6. **Nhân vật và quái**: vẽ sprite thay cho hình khối.
   - player, chaser, shooter: x2 (32px).
   - boss_moth: x2.5 (80px).
   - Căn giữa tâm va chạm hiện tại. Người chơi lật ngang theo hướng `p.dx`. Quái lật theo hướng di chuyển.
   - Giữ mọi tín hiệu hiện có: nhấp nháy bất tử, thanh máu quái, quái bắn sáng lên báo trước, trùm rung, dải báo lao, trạng thái choáng, vòng khóa mục tiêu, viền quái ở gần trong 180px (giờ vẽ bằng sprite tối/mờ hoặc viền sáng quanh sprite).
   - Bị trúng đòn thì sprite chớp trắng 1 khung.
7. Đom đóm, đạn và chữ combo giữ nguyên kiểu phát sáng hiện tại: chúng là điểm sáng, nổi trên nền pixel.
8. Không đổi font HUD/HTML.

## Kiểm tra
- `node kiem-tra-m2.cjs` vẫn qua, cùng kết quả mô phỏng (thắng khoảng 103 giây). Phần ảnh trong Node có thể giả lập.
- `node --check` mọi file.
- Thêm kiểm tra cho 4 lỗi ở mục A nếu mô phỏng được.

## Bàn giao
Mục "Mốc 2 — vòng 7" ngắn trong BAO_CAO.md: đã làm gì, CONFIG mới, chưa kiểm được gì.
