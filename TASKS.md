# Danh sách việc

Mỗi việc ghi: người làm, mức ưu tiên, việc phải xong trước, file được sửa, điều kiện nghiệm thu.

## T1 · Bản đồ hub, di chuyển, va chạm, tương tác, chọn anh hùng, cổng dungeon, NPC
- **Người làm:** Codex.
- **Ưu tiên:** P0. **Phụ thuộc:** không.
- **File được sửa:** `js/hub.js` (mới), `flow.js`, `main.js`, `input.js`, `config.js`, `floor.js`, `render.js`, `index.html`, `js/three-view.js` (phần hub), `kiem-tra-m2.cjs`.
- **Điều kiện nghiệm thu:**
  - Đi liền mạch từ vườn vào lâu đài, không qua menu.
  - Đi được 8 hướng, không xuyên tường hay vật cản.
  - Tới gần vật tương tác thì hiện nhãn "E: …".
  - Chọn được anh hùng.
  - Cổng đưa vào dungeon. Thắng hoặc thua đều quay về trước cổng.
  - NPC có hội thoại.
  - Có hình nộm trong khu luyện tập.
  - Bài kiểm tra qua.

## T2 · Túi đồ, trang bị, nâng cấp, thú cưng, trồng thảo dược, hồ cá, ngày đêm, lưu/tải
- **Người làm:** Codex.
- **Ưu tiên:** P1. **Phụ thuộc:** T1.
- **File được sửa:** `js/systems.js` (mới), `hub.js`, `flow.js`, `main.js`, `input.js`, `index.html`, `three-view.js` (ánh sáng ngày đêm, thú cưng, cây thảo dược, cá), `kiem-tra-m2.cjs`.
- **Điều kiện nghiệm thu:**
  - Thảo dược trồng, lớn dần và thu hoạch được.
  - Thú cưng đi theo người chơi.
  - Vũ khí thay đổi chỉ số.
  - Nâng cấp tốn xu.
  - Dữ liệu lưu lại khi tải lại trang.
  - Ánh sáng đổi theo chu kỳ ngày đêm.
  - Bài kiểm tra qua.

### Cơ chế T2: vòng lặp chơi
Đi dungeon kiếm tài nguyên, về hub tiêu, rồi mạnh hơn ở lượt sau.

**Nguồn thu**
- Mỗi phòng dọn xong: +5 xu.
- Rương: +xu như hiện tại.
- Diệt trùm: +40 xu, kèm 1 "quặng tinh" (`ore`).
- Thua vẫn giữ 50% số xu kiếm được trong lượt.

**Thảo dược**
- Gieo miễn phí ở luống trong vườn. Lớn qua 3 giai đoạn, tổng 90 giây thời gian thật (vẫn tính khi đang ở dungeon).
- Thu hoạch được 1 thảo dược.
- Trong dungeon, nhấn phím H để dùng 1 thảo dược: hồi 1 tim. Mang tối đa 3 mỗi lượt.

**Hồ cá**
- Câu cá kiểu bấm E đúng nhịp khi phao rung, cửa sổ 0,5 giây, tối đa 1 con mỗi 20 giây.
- Bán cá cho NPC người làm vườn được 8 xu.

**Thợ rèn (vũ khí)**
Chọn 1 trong 3 kiểu đàn đóm. Kiểu đã chọn đổi cách bắn, mở khóa bằng xu và quặng:
- **Đàn Chuẩn:** miễn phí.
- **Đàn Giáo:** đóm bay xa hơn 25% và nhanh hơn, nhưng đàn bớt 1 con. Giá 60 xu.
- **Đàn Khiên:** đóm ở cạnh người chơi đỡ 1 viên đạn rồi tan, hồi lại sau 6 giây. Giá 80 xu + 1 quặng.

**Phòng nâng cấp (cầu pha lê)**
Nâng cấp vĩnh viễn, mỗi loại 3 cấp, giá 50 / 100 / 160 xu:
- +1 tim tối đa.
- +20 mana tối đa.
- +1 đom đóm.

**Thú cưng (khu thú cưng)**
Chọn 1 con, nó đi theo người chơi cả trong dungeon:
- **Mèo:** tự nhặt hạt mana và xu trong bán kính 120.
- **Cáo tinh linh:** cứ 5 giây bắn 1 tia làm chậm quái gần nhất.
- **Cú:** báo trước đòn bằng dấu "!" trên đầu quái sắp ra đòn, sớm hơn 0,3 giây.

Mèo miễn phí. Cáo và cú mở khóa bằng nhiệm vụ.

**Nhiệm vụ (hiệp sĩ cạnh ngai)**
Chuỗi 3 nhiệm vụ:
1. Diệt 1 trùm: mở khóa cáo.
2. Thắng tầng không mất tim nào ở phòng trùm: mở khóa cú.
3. Thắng cả 4 hệ: nhận danh hiệu và 200 xu.

**Ngày đêm**
- Một chu kỳ 6 phút thật.
- Ban đêm cổng dungeon sáng hơn. Vào dungeon lúc đêm thì quái có thêm 10% máu và rơi thêm 50% xu (có rủi ro, có phần thưởng).

**Lưu tải**
- Mọi thứ trên lưu vào `localStorage["hdd_save"]`.
- Nút "Xóa dữ liệu" đặt trong Thư viện, có hỏi xác nhận.

**HUD hub**
- Hiện xu, quặng, thảo dược đang mang, giờ trong ngày.
- Phím I mở túi đồ / trang bị (DOM), Esc để đóng.

## T2b · Anh hùng thứ 4 (nam): Hiệp Sĩ Ánh Lửa
- **Người làm:** Codex, làm cùng đợt T2.
- **Cấu hình:**
  - `id "lua"`, tim 5, tốc 140, 6 đóm, lướt 100, hồi lướt 1.1 giây.
  - Chiêu Q `kind "shield"`, tên "Khiên Đom Đóm".
  - Trong 3 giây, mọi đóm đang ở cạnh người xoay thành vòng bán kính 40.
  - Đạn chạm vòng thì biến mất.
  - Quái chạm vòng nhận 1 sát thương mỗi 0.5 giây.
  - Tốn 35 mana, hồi 10 giây.
- **Dữ liệu cho phần hình:** đẩy `skillFx` với `kind "shield"`, và `p.shieldT` (số giây còn lại).
- **Sảnh:** `HUB.heroSpots` có đủ 4 chỗ trên thảm đỏ.
- **Kiểm tra:** test chiêu chặn đạn, gây sát thương, tốn mana đúng.

## T3 · Sprite pixel 4 anh hùng (3 nữ + 1 nam)
- **Người làm:** AGY.
- **Ưu tiên:** P0.
- **File:** `assets/pixel/v3/nguon_hero7_*.txt`.
- **Điều kiện nghiệm thu:** mỗi anh hùng có 6 khung 32×40, đúng kích thước, có viền đen.

## T4 · Sprite NPC, thú cưng và đồ vật lâu đài, vườn
- **Người làm:** AGY.
- **Ưu tiên:** P1.
- **File:** `assets/pixel/v3/nguon_hub_*.txt`.
- **Điều kiện nghiệm thu:** đủ danh sách đồ vật, đúng kích thước khai báo.

## T5 · Ghép sprite và VFX vào three-view, vòng phép rune, chơi thử
- **Người làm:** Claude.
- **Phụ thuộc:** T1, T3, T4.
- **Điều kiện nghiệm thu:**
  - Chơi thật trên trình duyệt, chụp ảnh.
  - Khoảng 60 khung hình mỗi giây, không có lỗi trong console.

## T6 · Sprite 6 anh hùng mới và robot
- **Người làm:** AGY. **Ưu tiên:** P0.
- **File:** `assets/pixel/v3/nguon_hero7_{kysu,ninja,cung,hon,kim,nguyet,mech}.txt`. Cung Thủ và Pháp Sư vẽ lại bản nam ở `*_nam.txt`.
- **Điều kiện nghiệm thu:** 6 khung mỗi người, khung 32×40 (robot 40×44). Nhân vật nam nhìn rõ là nam.

## T7 · 6 chiêu Q mới
- **Người làm:** Claude, thay Codex vì Codex đã hết credit.
- **Phụ thuộc:** T2.
- **File:** `js/hero-skills.js` (mới), `config.js`, `input.js`, `main.js`, `flow.js`, `enemies.js`, `kiem-tra-m2.cjs`.
- **Điều kiện nghiệm thu:** mỗi chiêu có tác dụng thật trên hình nộm và trên quái. Bot thắng 10 anh hùng × 4 hệ.

## T8 · Anh hùng sống và bản đồ 10 phòng
- **Người làm:** Claude.
- **Phụ thuộc:** T7.
- **File:** `js/hero-life.js` (mới), `hub.js`, `three-view.js` (`lifeFigure`), `kiem-tra-m2.cjs`.
- **Điều kiện nghiệm thu:** xem HERO_BEHAVIORS.md.

## T9 · Vẽ lại sảnh theo ảnh mẫu
- **Người làm:** AGY vẽ gạch sàn và đồ vật, Claude ghép.
- **File:**
  - `assets/pixel/v3/nguon_h{1_tiles,2_castle,3_shop,4_garden}.txt`;
  - `three-view.js` (`buildHub`).
- **Điều kiện nghiệm thu:**
  - Mỗi khu có sàn và đồ vật riêng.
  - Có thảm đỏ viền vàng, cờ tím.
  - Có cây anh đào lớn trên hồ.
  - Khoảng 60 khung hình mỗi giây, không có lỗi trong console.
