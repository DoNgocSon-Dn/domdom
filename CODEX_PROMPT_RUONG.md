# Rương thưởng dọc đường (giao cho Codex)

Mục tiêu chơi thử: trên đường qua các đảo, người chơi thấy rương, bước vào là mở và nhận thưởng ngay, có cảm giác "nhặt được đồ".

Bối cảnh: phòng 0, 1, 2 là đảo (bản 3D ở js/three-view.js do Claude lo, KHÔNG sửa file đó), phòng 3 là hang trùm. Gameplay mô phỏng ở js/config.js, js/state.js, js/flow.js, js/main.js, js/render.js (bản 2D). Bệ nâng cấp hiện có (pickups) giữ nguyên.

Làm:
1. CONFIG mới `C.chests`: danh sách `[phòng, x, y]` cố định, mỗi đảo 2 rương (phòng 0, 1, 2), không có trong hang. Chọn vị trí không trùng cột (`roomData(n).pillars`, chừa 30px), không trùng bệ nâng cấp, chỗ xuất hiện/cửa (chừa 70px), nằm hơi lệch khỏi lối đi giữa để người chơi phải rẽ ra nhặt. Thêm `C.chest={radius:16,coins:10,heal:1}`.
2. Trạng thái: biến dùng chung `chests` (mảng các rương của phòng hiện tại: {x,y,opened:false,at:0}) và `coins` (tổng xu của lượt chơi). Vào phòng thì nạp rương của phòng đó; rương đã mở trong lượt chơi này thì không xuất hiện lại khi quay lại (thực tế không quay lại được, nhưng đừng tạo lại sau khi chết rồi chơi lại thì phải tạo lại). Chơi lại (R / nút Chơi lại / start lượt mới) thì coins=0 và mọi rương đóng lại.
3. Mở rương: trong bước mô phỏng, khi người chơi chạm (dist <= playerRadius+chest.radius) rương chưa mở: opened=true, at=time; nếu p.hp<C.hearts thì +1 tim, đồng thời luôn +C.chest.coins xu; phát một tiếng "ting" bằng hàm âm thanh có sẵn; đặt `reward={name:"+1 tim, +10 xu" hoặc "+10 xu",at:time}` để chữ bay lên hiện có tận dụng được (kiểm tra code đang dùng reward.other — đảm bảo không lỗi khi other không có).
4. HUD: trong `<header>` của index.html thêm `<span>Xu <b id="coins"></b></span>` sau phần Đóm, cập nhật số mỗi khung ở chỗ HUD 2D đang cập nhật hp/stock (render.js) — Claude sẽ tự cập nhật ở bản 3D.
5. Bản 2D (js/render.js): vẽ rương đơn giản (hộp nâu, nắp mở khi opened).
6. Kiểm tra: thêm vào kiem-tra-m2.cjs: chạm rương thì mở đúng một lần, xu tăng đúng, hồi tim không vượt C.hearts, chơi lại thì coins=0 và rương đóng. `node kiem-tra-m2.cjs` qua, `node --check` mọi file.

KHÔNG đổi các số CONFIG đã có. Bàn giao: mục "Rương thưởng" ngắn trong BAO_CAO.md: biến mới, vị trí rương, kết quả kiểm tra.
